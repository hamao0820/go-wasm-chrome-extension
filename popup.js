document.getElementById("calculate").addEventListener("click", async () => {
  const number1 = parseInt(document.getElementById("number1").value) || 0;
  const number2 = parseInt(document.getElementById("number2").value) || 0;
  const resultDiv = document.getElementById("result");

  resultDiv.textContent = "計算中...";

  try {
    // Service Workerにメッセージを送信
    const response = await chrome.runtime.sendMessage({
      action: "add",
      a: number1,
      b: number2,
    });

    if (response.success) {
      resultDiv.textContent = `結果: ${response.result}`;
    } else {
      resultDiv.textContent = `エラー: ${response.error}`;
    }
  } catch (error) {
    console.error("Error:", error);
    resultDiv.textContent = `エラー: ${error.message}`;
  }
});
