import UIKit
import WebKit

/// Native iOS shell for Frike Mid.
///
/// The Android original is a WebView game: all gameplay lives in the
/// bundled HTML/CSS/JS (Web/), and the Android activity only provided a
/// small native bridge named `FKNative` (save / load / copy / http) plus
/// a file picker for custom phone photos. This controller reproduces
/// that exact contract on iOS:
///
/// - Game files are served from the app bundle through the `frikemid://`
///   scheme, so relative paths (`js/...`, `ph/...webp`, fonts) resolve
///   exactly like they did in the APK. Nothing is loaded from the network.
/// - `window.FKNative` is injected before any game script runs:
///   `save`/`load` persist the game save to a native file (atomic write),
///   `copy` writes to the iOS pasteboard, and `http` performs the
///   optional "live answers" API calls natively and answers through the
///   game's own `FKcb(id, status, body)` callback.
/// - `localStorage` is backed by a native file too, so the AI key
///   (`fk.ai`) and custom phone photos (`fkimg:*`) survive relaunches
///   regardless of WebKit storage rules for custom schemes.
/// - `navigator.vibrate` (missing in WKWebView) is mapped to the Taptic
///   Engine, and `<input type="file">` uses the system photo picker.
final class GameViewController: UIViewController {

    private var webView: WKWebView!
    private let store = NativeStore()
    private var reloadButton: UIButton?

    override var preferredStatusBarStyle: UIStatusBarStyle { .lightContent }

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = .black

        let contentController = WKUserContentController()
        contentController.add(self, name: "fk")
        contentController.addUserScript(
            WKUserScript(
                source: BridgeScript.make(save: store.loadSave(), storageJSON: store.loadStorageJSON()),
                injectionTime: .atDocumentStart,
                forMainFrameOnly: true
            )
        )

        let configuration = WKWebViewConfiguration()
        configuration.userContentController = contentController
        configuration.setURLSchemeHandler(BundleSchemeHandler(), forURLScheme: "frikemid")
        configuration.allowsInlineMediaPlayback = true
        configuration.mediaTypesRequiringUserActionForPlayback = []
        configuration.defaultWebpagePreferences.allowsContentJavaScript = true
        configuration.preferences.javaScriptCanOpenWindowsAutomatically = false

        webView = WKWebView(frame: view.bounds, configuration: configuration)
        webView.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        webView.backgroundColor = .black
        webView.isOpaque = true
        webView.navigationDelegate = self
        webView.uiDelegate = self
        webView.allowsBackForwardNavigationGestures = false
        webView.scrollView.bounces = false
        webView.scrollView.contentInsetAdjustmentBehavior = .never
        webView.scrollView.showsVerticalScrollIndicator = false
        webView.scrollView.showsHorizontalScrollIndicator = false
        if let agent = webView.value(forKey: "userAgent") as? String {
            webView.customUserAgent = agent + " FrikeMid-iOS/1.2"
        }
        view.addSubview(webView)

        loadGame()
    }

    private func loadGame() {
        if let url = URL(string: "frikemid://app/index.html") {
            webView.load(URLRequest(url: url))
        }
    }

    private func showReloadButton() {
        guard reloadButton == nil else { return }
        let button = UIButton(type: .system)
        button.setTitle("Игра не загрузилась. Нажми, чтобы ещё раз", for: .normal)
        button.setTitleColor(.white, for: .normal)
        button.titleLabel?.font = .systemFont(ofSize: 17, weight: .semibold)
        button.backgroundColor = UIColor(white: 0.15, alpha: 1)
        button.layer.cornerRadius = 14
        button.contentEdgeInsets = UIEdgeInsets(top: 14, left: 20, bottom: 14, right: 20)
        button.translatesAutoresizingMaskIntoConstraints = false
        button.addTarget(self, action: #selector(reloadTapped), for: .touchUpInside)
        view.addSubview(button)
        NSLayoutConstraint.activate([
            button.centerXAnchor.constraint(equalTo: view.centerXAnchor),
            button.centerYAnchor.constraint(equalTo: view.centerYAnchor),
            button.leadingAnchor.constraint(greaterThanOrEqualTo: view.leadingAnchor, constant: 24),
            button.trailingAnchor.constraint(lessThanOrEqualTo: view.trailingAnchor, constant: -24),
        ])
        reloadButton = button
    }

    @objc private func reloadTapped() {
        reloadButton?.removeFromSuperview()
        reloadButton = nil
        loadGame()
    }
}

// MARK: - Bridge messages from JavaScript

extension GameViewController: WKScriptMessageHandler {
    func userContentController(
        _ userContentController: WKUserContentController,
        didReceive message: WKScriptMessage
    ) {
        guard message.name == "fk",
              let body = message.body as? [String: Any],
              let type = body["t"] as? String else { return }

        switch type {
        case "save":
            if let value = body["v"] as? String {
                store.saveGame(value)
            }
        case "storage":
            if let value = body["v"] as? String {
                store.saveStorageJSON(value)
            }
        case "copy":
            if let value = body["v"] as? String {
                UIPasteboard.general.string = value
            }
        case "buzz":
            let ms = (body["v"] as? NSNumber)?.doubleValue ?? 0
            let style: UIImpactFeedbackGenerator.FeedbackStyle =
                ms < 40 ? .light : (ms < 90 ? .medium : .heavy)
            let generator = UIImpactFeedbackGenerator(style: style)
            generator.prepare()
            generator.impactOccurred()
        case "http":
            let id = body["id"] as? String ?? ""
            let method = body["method"] as? String ?? "GET"
            let urlString = body["url"] as? String ?? ""
            let headersJSON = body["headers"] as? String ?? "{}"
            let payload = body["body"] as? String ?? ""
            performHTTP(id: id, method: method, urlString: urlString,
                        headersJSON: headersJSON, payload: payload)
        default:
            break
        }
    }

    /// Native HTTP for the optional live-answers feature. The game sends
    /// the user's own API key in the headers; we only forward the request
    /// to the provider the game picked (HTTPS only) and hand the raw
    /// response back through `FKcb`, exactly like the Android bridge.
    private func performHTTP(id: String, method: String, urlString: String,
                             headersJSON: String, payload: String) {
        func reply(status: Int, text: String) {
            DispatchQueue.main.async { [weak self] in
                guard let self else { return }
                let js = "window.FKcb&&FKcb(\(BridgeScript.jsonLiteral(id)),\(status),\(BridgeScript.jsonLiteral(text)))"
                self.webView.evaluateJavaScript(js, completionHandler: nil)
            }
        }

        guard let url = URL(string: urlString), url.scheme?.lowercased() == "https" else {
            reply(status: 0, text: "")
            return
        }

        var request = URLRequest(url: url, timeoutInterval: 25)
        request.httpMethod = method.uppercased()
        if let data = headersJSON.data(using: .utf8),
           let headers = try? JSONSerialization.jsonObject(with: data) as? [String: String] {
            for (key, value) in headers {
                request.setValue(value, forHTTPHeaderField: key)
            }
        }
        if !payload.isEmpty {
            request.httpBody = payload.data(using: .utf8)
        }

        URLSession.shared.dataTask(with: request) { data, response, _ in
            let status = (response as? HTTPURLResponse)?.statusCode ?? 0
            let text = data.flatMap { String(data: $0, encoding: .utf8) } ?? ""
            reply(status: status, text: text)
        }.resume()
    }
}

// MARK: - Navigation

extension GameViewController: WKNavigationDelegate, WKUIDelegate {
    func webView(
        _ webView: WKWebView,
        decidePolicyFor navigationAction: WKNavigationAction,
        decisionHandler: @escaping (WKNavigationActionPolicy) -> Void
    ) {
        guard let url = navigationAction.request.url else {
            decisionHandler(.cancel)
            return
        }
        switch url.scheme?.lowercased() {
        case "frikemid", "about", "blob", "data":
            decisionHandler(.allow)
        case "http", "https":
            // The game itself never navigates to the web; anything that
            // tries is an external link and belongs in Safari.
            UIApplication.shared.open(url)
            decisionHandler(.cancel)
        default:
            decisionHandler(.cancel)
        }
    }

    func webView(
        _ webView: WKWebView,
        createWebViewWith configuration: WKWebViewConfiguration,
        for navigationAction: WKNavigationAction,
        windowFeatures: WKWindowFeatures
    ) -> WKWebView? {
        if let url = navigationAction.request.url,
           ["http", "https"].contains(url.scheme?.lowercased() ?? "") {
            UIApplication.shared.open(url)
        }
        return nil
    }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
        reloadButton?.removeFromSuperview()
        reloadButton = nil
    }

    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!,
                 withError error: Error) {
        showReloadButton()
    }

    func webView(_ webView: WKWebView, didFail navigation: WKNavigation!, withError error: Error) {
        showReloadButton()
    }

    func webView(
        _ webView: WKWebView,
        runJavaScriptAlertPanelWithMessage message: String,
        initiatedByFrame frame: WKFrameInfo,
        completionHandler: @escaping () -> Void
    ) {
        let alert = UIAlertController(title: nil, message: message, preferredStyle: .alert)
        alert.addAction(UIAlertAction(title: "OK", style: .default) { _ in completionHandler() })
        present(alert, animated: true)
    }

    func webView(
        _ webView: WKWebView,
        runJavaScriptConfirmPanelWithMessage message: String,
        initiatedByFrame frame: WKFrameInfo,
        completionHandler: @escaping (Bool) -> Void
    ) {
        let alert = UIAlertController(title: nil, message: message, preferredStyle: .alert)
        alert.addAction(UIAlertAction(title: "Отмена", style: .cancel) { _ in completionHandler(false) })
        alert.addAction(UIAlertAction(title: "OK", style: .default) { _ in completionHandler(true) })
        present(alert, animated: true)
    }
}

// MARK: - Serving the bundled game files

final class BundleSchemeHandler: NSObject, WKURLSchemeHandler {
    private let webRoot: URL? = Bundle.main.resourceURL?.appendingPathComponent("Web", isDirectory: true)

    func webView(_ webView: WKWebView, start urlSchemeTask: WKURLSchemeTask) {
        guard let url = urlSchemeTask.request.url, let webRoot else {
            urlSchemeTask.didFailWithError(URLError(.badURL))
            return
        }

        var path = url.path.removingPercentEncoding ?? url.path
        if path.isEmpty || path == "/" {
            path = "/index.html"
        }

        let fileURL = webRoot.appendingPathComponent(String(path.dropFirst())).standardizedFileURL
        guard fileURL.path.hasPrefix(webRoot.standardizedFileURL.path),
              let data = try? Data(contentsOf: fileURL) else {
            urlSchemeTask.didFailWithError(URLError(.fileDoesNotExist))
            return
        }

        let mime = Self.mimeType(for: fileURL.pathExtension.lowercased())
        let response = HTTPURLResponse(
            url: url,
            statusCode: 200,
            httpVersion: "HTTP/1.1",
            headerFields: [
                "Content-Type": mime,
                "Content-Length": String(data.count),
                "Cache-Control": "no-store",
            ]
        )!
        urlSchemeTask.didReceive(response)
        urlSchemeTask.didReceive(data)
        urlSchemeTask.didFinish()
    }

    func webView(_ webView: WKWebView, stop urlSchemeTask: WKURLSchemeTask) {
        // Responses are delivered synchronously in start(); nothing to stop.
    }

    private static func mimeType(for ext: String) -> String {
        switch ext {
        case "html", "htm": return "text/html; charset=utf-8"
        case "css": return "text/css; charset=utf-8"
        case "js": return "application/javascript; charset=utf-8"
        case "json": return "application/json; charset=utf-8"
        case "webp": return "image/webp"
        case "png": return "image/png"
        case "jpg", "jpeg": return "image/jpeg"
        case "gif": return "image/gif"
        case "svg": return "image/svg+xml"
        case "woff2": return "font/woff2"
        case "woff": return "font/woff"
        case "ico": return "image/x-icon"
        default: return "application/octet-stream"
        }
    }
}

// MARK: - Native persistence

final class NativeStore {
    private let queue = DispatchQueue(label: "com.frikemid.game.store")
    private let directory: URL
    private var saveURL: URL { directory.appendingPathComponent("save.json") }
    private var storageURL: URL { directory.appendingPathComponent("storage.json") }

    init() {
        let base = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask).first
            ?? FileManager.default.temporaryDirectory
        directory = base.appendingPathComponent("FrikeMid", isDirectory: true)
        try? FileManager.default.createDirectory(at: directory, withIntermediateDirectories: true)
    }

    func loadSave() -> String {
        (try? String(contentsOf: saveURL, encoding: .utf8)) ?? ""
    }

    func loadStorageJSON() -> String {
        (try? String(contentsOf: storageURL, encoding: .utf8)) ?? "{}"
    }

    func saveGame(_ value: String) {
        write(value, to: saveURL)
    }

    func saveStorageJSON(_ value: String) {
        write(value, to: storageURL)
    }

    private func write(_ value: String, to url: URL) {
        queue.async {
            try? Data(value.utf8).write(to: url, options: [.atomic])
        }
    }
}

// MARK: - Injected bridge script

enum BridgeScript {
    /// JSON string literal safe to embed in evaluated JavaScript.
    static func jsonLiteral(_ value: String) -> String {
        guard let data = try? JSONSerialization.data(withJSONObject: [value]),
              let text = String(data: data, encoding: .utf8),
              text.count >= 2 else { return "\"\"" }
        return String(text.dropFirst().dropLast())
    }

    static func make(save: String, storageJSON: String) -> String {
        let saveB64 = Data(save.utf8).base64EncodedString()
        let storageB64 = Data(storageJSON.utf8).base64EncodedString()
        return """
        (function(){
          if (window.__FK_IOS__) return;
          window.__FK_IOS__ = 1;
          var dec = function(b){
            try {
              var bin = atob(b), bytes = new Uint8Array(bin.length);
              for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
              return new TextDecoder().decode(bytes);
            } catch (e) { return ''; }
          };
          var saveData = dec('\(saveB64)');
          var store = {};
          try { store = JSON.parse(dec('\(storageB64)') || '{}') || {}; } catch (e) { store = {}; }
          var post = function(m){
            try { window.webkit.messageHandlers.fk.postMessage(m); } catch (e) {}
          };
          var persist = function(){ post({t:'storage', v: JSON.stringify(store)}); };
          var ls = {
            getItem: function(k){
              k = String(k);
              return Object.prototype.hasOwnProperty.call(store, k) ? store[k] : null;
            },
            setItem: function(k, v){ store[String(k)] = String(v); persist(); },
            removeItem: function(k){ delete store[String(k)]; persist(); },
            clear: function(){ store = {}; persist(); },
            key: function(i){
              var ks = Object.keys(store);
              return (i >= 0 && i < ks.length) ? ks[i] : null;
            }
          };
          Object.defineProperty(ls, 'length', {
            get: function(){ return Object.keys(store).length; }
          });
          var replaced = false;
          try {
            Object.defineProperty(window, 'localStorage', {value: ls, configurable: true});
            replaced = (window.localStorage === ls);
          } catch (e) {}
          if (!replaced) {
            try {
              Storage.prototype.getItem = ls.getItem;
              Storage.prototype.setItem = ls.setItem;
              Storage.prototype.removeItem = ls.removeItem;
              Storage.prototype.clear = ls.clear;
              Storage.prototype.key = ls.key;
              Object.defineProperty(Storage.prototype, 'length', {
                get: function(){ return Object.keys(store).length; },
                configurable: true
              });
            } catch (e) {}
          }
          window.FKNative = {
            save: function(s){ saveData = String(s); post({t:'save', v: saveData}); },
            load: function(){ return saveData || ''; },
            copy: function(s){ post({t:'copy', v: String(s)}); },
            http: function(id, method, url, headers, body){
              post({t:'http', id: String(id), method: String(method),
                    url: String(url), headers: String(headers || '{}'),
                    body: String(body || '')});
            },
            buzz: function(ms){ post({t:'buzz', v: Number(ms) || 0}); }
          };
          try {
            Object.defineProperty(navigator, 'vibrate', {
              value: function(ms){
                post({t:'buzz', v: Array.isArray(ms) ? (Number(ms[0]) || 0) : (Number(ms) || 0)});
                return true;
              },
              configurable: true
            });
          } catch (e) {}
        })();
        """
    }
}
