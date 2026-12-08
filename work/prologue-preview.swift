import AppKit
import WebKit

final class Preview: NSObject, WKNavigationDelegate {
    let view: WKWebView
    let target: URL

    init(target: URL, width: Int, height: Int) {
        self.target = target
        let config = WKWebViewConfiguration()
        config.websiteDataStore = .nonPersistent()
        view = WKWebView(frame: CGRect(x: 0, y: 0, width: width, height: height), configuration: config)
        super.init()
        view.navigationDelegate = self
        view.loadHTMLString(try! String(contentsOf: target, encoding: .utf8), baseURL: nil)
    }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        print("WebKit page loaded")
        snap(0)
    }

    func snap(_ index: Int) {
        let sections = ["prologue", "first-beat", "sammy-beat", "drawing-beat"]
        guard sections.indices.contains(index) else { exit(0) }
        let js = "document.getElementById('\(sections[index])').scrollIntoView({behavior:'instant'}); document.querySelectorAll('img').forEach(img => img.loading = 'eager');"
        view.evaluateJavaScript(js) { _, error in
            if let error = error { print(error); exit(3) }
            DispatchQueue.main.asyncAfter(deadline: .now() + 0.25) {
                self.view.takeSnapshot(with: WKSnapshotConfiguration()) { image, error in
                    guard let tiff = image?.tiffRepresentation, let pixels = NSBitmapImageRep(data:tiff),
                          let png = pixels.representation(using:.png, properties:[:]) else {
                        print(error as Any); exit(4)
                    }
                    let file = URL(fileURLWithPath: "work/film-check-\(Int(self.view.frame.width))-\(index+1).png")
                    do { try png.write(to: file) }
                    catch { print(error); exit(5) }
                    self.snap(index+1)
                }
            }
        }
    }
}
_ = NSApplication.shared
let preview = Preview(target:URL(fileURLWithPath:CommandLine.arguments[1]), width:Int(CommandLine.arguments[2])!, height:Int(CommandLine.arguments[3])!)
DispatchQueue.main.asyncAfter(deadline:.now()+10) { print("WebKit snapshot timed out"); exit(6) }
RunLoop.main.run()
