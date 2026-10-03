// Captura de pantalla real con WebKit (no hay Chrome ni Safari pilotable).
//
// Compilar:  swiftc -O pruebas/captura.swift -o pruebas/captura
// Usar:      pruebas/captura URL salida.png ancho alto espera [scrollY] [js] [anim]
//
//   espera   segundos tras cargar antes de hacer nada
//   scrollY  desplazamiento vertical antes de la foto
//   js       cuerpo de una función asíncrona que se ejecuta antes de la foto
//            (puede usar await y `return`); lo que devuelva se imprime como
//            «js: …». Ej.: "__duna.avanzar(3000); return __duna.estado()"
//   anim     si vale «anim», NO se anulan transiciones ni animaciones CSS.
//
// Por defecto se anulan: una ventana fuera de pantalla no las avanza y la
// captura se quedaría en su primer fotograma (así pasó con la pantalla de
// carga de la versión clásica). La versión Duna prefiere «anim» y poner ella
// misma los estados finales (clase `calma` en <html>) y adelantar su reloj
// con `__duna.avanzar`, porque sus hitos y rutas son animaciones con estado
// final, y anularlas los dejaría invisibles.
import Cocoa
import WebKit

let args = CommandLine.arguments
let url = URL(string: args[1])!
let salida = args[2]
let ancho = Double(args[3]) ?? 1280
let alto = Double(args[4]) ?? 900
let espera = Double(args[5]) ?? 4
let scrollY = args.count > 6 ? Double(args[6]) ?? 0 : 0
let codigo = args.count > 7 ? args[7] : ""
let animar = args.count > 8 && args[8] == "anim"

class Delegado: NSObject, WKNavigationDelegate {
  func webView(_ w: WKWebView, didFinish n: WKNavigation!) {
    DispatchQueue.main.asyncAfter(deadline: .now() + espera) {
      let cuerpo = "window.scrollTo(0, \(scrollY));\n" + (codigo.isEmpty ? "return null;" : codigo)
      w.callAsyncJavaScript(cuerpo, arguments: [:], in: nil, in: .page) { resultado in
        switch resultado {
        case .success(let v):
          if let d = try? JSONSerialization.data(withJSONObject: v, options: [.fragmentsAllowed]),
             let s = String(data: d, encoding: .utf8) { print("js:", s) } else { print("js:", v) }
        case .failure(let e): print("js-error:", e.localizedDescription)
        }
        w.evaluateJavaScript("(window.__errores||[]).join(' | ')") { r, _ in
          if let s = r as? String, !s.isEmpty { print("errores:", s) }
          DispatchQueue.main.asyncAfter(deadline: .now() + 0.6) {
            w.takeSnapshot(with: WKSnapshotConfiguration()) { img, err in
              if let img = img, let tiff = img.tiffRepresentation,
                 let rep = NSBitmapImageRep(data: tiff),
                 let png = rep.representation(using: .png, properties: [:]) {
                try? png.write(to: URL(fileURLWithPath: salida))
                print("ok \(salida)")
              } else { print("error \(String(describing: err))") }
              exit(0)
            }
          }
        }
      }
    }
  }
}

let app = NSApplication.shared
app.setActivationPolicy(.prohibited)
let ventana = NSWindow(contentRect: NSRect(x: 0, y: 0, width: ancho, height: alto),
                       styleMask: [.borderless], backing: .buffered, defer: false)
let web = WKWebView(frame: NSRect(x: 0, y: 0, width: ancho, height: alto))
let d = Delegado()
web.navigationDelegate = d
let recoger = WKUserScript(source: "window.__errores=[]; window.addEventListener('error', function(e){ window.__errores.push((e.message||'') + ' @ ' + (e.filename||'') + ':' + (e.lineno||'')); }, true); window.addEventListener('unhandledrejection', function(e){ window.__errores.push('rechazo: ' + e.reason); });", injectionTime: .atDocumentStart, forMainFrameOnly: true)
web.configuration.userContentController.addUserScript(recoger)
if !animar {
  let quieto = WKUserScript(source: "var st=document.createElement('style'); st.textContent='*,*::before,*::after{transition:none!important;animation:none!important}'; document.head.appendChild(st);", injectionTime: .atDocumentEnd, forMainFrameOnly: true)
  web.configuration.userContentController.addUserScript(quieto)
}
ventana.contentView = web
web.load(URLRequest(url: url))
DispatchQueue.main.asyncAfter(deadline: .now() + 90) { print("timeout"); exit(1) }
app.run()
