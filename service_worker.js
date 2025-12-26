// Service Worker用のwasm_exec.jsをインポート
importScripts("wasm_exec.js");

let wasmInstance = null;

// WebAssemblyモジュールの初期化
async function initWasm() {
  try {
    const go = new Go();

    // Service WorkerでWebAssembly.instantiateStreamingを使用
    const wasmUrl = chrome.runtime.getURL("main.wasm");
    const response = await fetch(wasmUrl);
    const buffer = await response.arrayBuffer();

    const result = await WebAssembly.instantiate(buffer, go.importObject);
    wasmInstance = result.instance;

    // Goランタイムを起動
    go.run(wasmInstance);

    console.log("WASM module loaded successfully in Service Worker");
    return wasmInstance;
  } catch (error) {
    console.error("Failed to load WASM:", error);
    throw error;
  }
}

// Service Workerのインストール時にWASMを初期化
chrome.runtime.onInstalled.addListener(async () => {
  console.log("Extension installed");
  await initWasm();
});

// Service Workerの起動時にWASMを初期化
chrome.runtime.onStartup.addListener(async () => {
  console.log("Extension started");
  await initWasm();
});

// メッセージリスナー：popupやcontent scriptからのメッセージを処理
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  (async () => {
    try {
      if (!wasmInstance) {
        await initWasm();
      }

      if (request.action === "add") {
        const result = wasmInstance.exports.add(request.a, request.b);
        sendResponse({ success: true, result: result });
      } else {
        sendResponse({ success: false, error: "Unknown action" });
      }
    } catch (error) {
      console.error("Error in message handler:", error);
      sendResponse({ success: false, error: error.message });
    }
  })();

  // 非同期レスポンスのためtrueを返す
  return true;
});

console.log("Service Worker loaded");
