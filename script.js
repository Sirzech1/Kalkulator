const displayEl = document.getElementById("display");
const expressionEl = document.getElementById("expression");
const historyPanel = document.getElementById("historyPanel");
const historyToggle = document.getElementById("historyToggle");
const historyList = document.getElementById("historyList");
const historyEmpty = document.getElementById("historyEmpty");
const clearHistoryBtn = document.getElementById("clearHistory");
const buttonsWrap = document.querySelector(".buttons");

// untuk membatasi panjang input
const MAX_DIGITS = 12;
// untuk membatasi jumlah history
const MAX_HISTORY = 50;

let currentInput = "0";
let previousInput = "";
let operator = null;
let waitingForNext = false;
let justCalculated = false;
let history = [];

function updateDisplay(value) {
  // Format angka dengan pemisah ribuan jika bisa
  const formatted = formatNumber(value);
  displayEl.textContent = formatted;

  // Kecilkan font otomatis kalau angka panjang
  displayEl.classList.remove("shrink", "shrink2");
  const len = formatted.length;
  if (len > 12) displayEl.classList.add("shrink2");
  else if (len > 9) displayEl.classList.add("shrink");
}

// Format angka: tambah titik ribuan, pertahankan desimal
function formatNumber(val) {
  if (val === "Error") return val;
  const str = String(val);
  // Kalau ada titik desimal, pisah bagian integer & desimalnya
  const [intPart, decPart] = str.split(".");
  const intFormatted = parseInt(intPart, 10).toLocaleString("id-ID");
  return decPart !== undefined ? `${intFormatted},${decPart}` : intFormatted;
}

// Ubah format tampilan (koma) kembali ke angka murni untuk kalkulasi
function parseDisplay(val) {
  return parseFloat(String(val).replace(/\./g, "").replace(",", "."));
}

// Update teks ekspresi kecil di atas display
function updateExpression(text) {
  expressionEl.textContent = text || "\u00a0"; // \u00a0 = &nbsp;
}

// Animasi pop saat hasil muncul
function popDisplay() {
  displayEl.classList.remove("pop");
  void displayEl.offsetWidth; // reflow trick untuk restart animasi
  displayEl.classList.add("pop");
  setTimeout(() => displayEl.classList.remove("pop"), 150);
}

// LOGIKA KALKULASI
function calculate(a, op, b) {
  switch (op) {
    case "+":
      return a + b;
    case "−":
      return a - b;
    case "×":
      return a * b;
    case "÷":
      if (b === 0) return "Error";
      return a / b;
    default:
      return b;
  }
}

// Bulatkan hasil untuk hindari floating point noise (0.1+0.2=0.30000...4)
function round(val) {
  return Math.round(val * 1e10) / 1e10;
}

// HANDLER TIAP TOMBOL

// Tombol angka 0–9
function handleDigit(digit) {
  // Kalau baru selesai kalkulasi, mulai input baru
  if (justCalculated) {
    currentInput = digit;
    justCalculated = false;
    updateExpression("");
  } else if (waitingForNext) {
    currentInput = digit;
    waitingForNext = false;
  } else {
    // Batasi panjang input
    if (currentInput.replace("-", "").replace(".", "").length >= MAX_DIGITS)
      return;
    currentInput = currentInput === "0" ? digit : currentInput + digit;
  }
  updateDisplay(currentInput);
}

// Tombol titik desimal
function handleDecimal() {
  if (justCalculated || waitingForNext) {
    currentInput = "0.";
    waitingForNext = false;
    justCalculated = false;
  } else if (!currentInput.includes(".")) {
    currentInput += ".";
  }
  displayEl.textContent = currentInput; // tampilkan tanpa format saat nulis desimal
}

// Tombol AC
function handleClear() {
  currentInput = "0";
  previousInput = "";
  operator = null;
  waitingForNext = false;
  justCalculated = false;
  updateDisplay("0");
  updateExpression("");
  clearActiveOperator();
}

// Tombol +/−
function handleSign() {
  if (currentInput === "0" || currentInput === "Error") return;
  currentInput = String(parseFloat(currentInput) * -1);
  updateDisplay(currentInput);
}

// Tombol %
function handlePercent() {
  if (currentInput === "Error") return;
  const val = parseFloat(currentInput);
  // Kalau ada operasi sebelumnya, hitung persen relatif
  if (previousInput !== "" && operator) {
    currentInput = String((parseFloat(previousInput) * val) / 100);
  } else {
    currentInput = String(val / 100);
  }
  updateDisplay(currentInput);
}

// Tombol backspace
function handleBackspace() {
  if (justCalculated || currentInput === "Error") {
    handleClear();
    return;
  }
  if (
    currentInput.length <= 1 ||
    (currentInput.length === 2 && currentInput[0] === "-")
  ) {
    currentInput = "0";
  } else {
    currentInput = currentInput.slice(0, -1);
  }
  updateDisplay(currentInput);
}

// Tombol operator (+ − × ÷)
function handleOperator(op) {
  justCalculated = false;

  // Kalau ada operasi pending dan user belum tekan next, kalkulasi dulu
  if (operator && !waitingForNext) {
    const a = parseFloat(previousInput);
    const b = parseFloat(currentInput);
    const res = calculate(a, operator, b);
    if (res === "Error") {
      currentInput = "Error";
      updateDisplay("Error");
      updateExpression("Tidak bisa dibagi 0");
      operator = null;
      return;
    }
    currentInput = String(round(res));
    updateDisplay(currentInput);
  }

  previousInput = currentInput;
  operator = op;
  waitingForNext = true;

  updateExpression(`${formatNumber(previousInput)} ${op}`);
  setActiveOperator(op);
}

// Tombol =
function handleEquals() {
  if (!operator || waitingForNext) return;

  const a = parseFloat(previousInput);
  const b = parseFloat(currentInput);
  const res = calculate(a, operator, b);

  const exprText = `${formatNumber(previousInput)} ${operator} ${formatNumber(currentInput)}`;

  if (res === "Error") {
    updateDisplay("Error");
    updateExpression("Tidak bisa dibagi 0");
    currentInput = "Error";
  } else {
    const rounded = round(res);
    // Simpan ke history
    addHistory(exprText, rounded);
    currentInput = String(rounded);
    updateDisplay(currentInput);
    updateExpression(`${exprText} =`);
    popDisplay();
  }

  operator = null;
  waitingForNext = false;
  justCalculated = true;
  clearActiveOperator();
}

// HIGHLIGHT OPERATOR AKTIF
function setActiveOperator(op) {
  clearActiveOperator();
  document.querySelectorAll(".btn-op").forEach((btn) => {
    if (btn.dataset.value === op) btn.classList.add("active");
  });
}
function clearActiveOperator() {
  document
    .querySelectorAll(".btn-op")
    .forEach((btn) => btn.classList.remove("active"));
}

// HISTORY
function addHistory(expr, result) {
  history.unshift({ expr, result }); // tambah di awal
  if (history.length > MAX_HISTORY) history.pop(); // buang yang paling lama
  renderHistory();
}

function renderHistory() {
  // Hapus semua item (kecuali empty placeholder)
  const items = historyList.querySelectorAll(".history-item");
  items.forEach((el) => el.remove());

  if (history.length === 0) {
    historyEmpty.style.display = "block";
    return;
  }
  historyEmpty.style.display = "none";

  history.forEach((entry, index) => {
    const li = document.createElement("li");
    li.className = "history-item" + (index === 0 ? " new" : "");

    const exprSpan = document.createElement("span");
    exprSpan.className = "h-expr";
    exprSpan.textContent = entry.expr;

    const resultSpan = document.createElement("span");
    resultSpan.className = "h-result";
    resultSpan.textContent = `= ${entry.result.toLocaleString("id-ID")}`;

    li.appendChild(exprSpan);
    li.appendChild(resultSpan);

    // ✏️ Klik item history → isi display dengan hasilnya
    li.addEventListener("click", () => {
      currentInput = String(entry.result);
      operator = null;
      previousInput = "";
      waitingForNext = false;
      justCalculated = true;
      updateDisplay(currentInput);
      updateExpression(entry.expr + " =");
    });

    historyList.insertBefore(li, historyEmpty);
  });
}

// Tombol "Hapus semua" history
clearHistoryBtn.addEventListener("click", () => {
  history = [];
  renderHistory();
});

// TOGGLE PANEL HISTORY
historyToggle.addEventListener("click", () => {
  historyPanel.classList.toggle("open");
  historyToggle.classList.toggle("active");
});

// EVENT LISTENER TOMBOL
// Delegasi ke satu listener di parent .buttons
buttonsWrap.addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;

  const action = btn.dataset.action;
  const value = btn.dataset.value;

  switch (action) {
    case "digit":
      handleDigit(value);
      break;
    case "decimal":
      handleDecimal();
      break;
    case "clear":
      handleClear();
      break;
    case "sign":
      handleSign();
      break;
    case "percent":
      handlePercent();
      break;
    case "backspace":
      handleBackspace();
      break;
    case "operator":
      handleOperator(value);
      break;
    case "equals":
      handleEquals();
      break;
  }
});

// KEYBOARD SUPPORT
document.addEventListener("keydown", (e) => {
  const key = e.key;

  if (key >= "0" && key <= "9") {
    handleDigit(key);
    return;
  }
  if (key === ".") {
    handleDecimal();
    return;
  }
  if (key === "Enter" || key === "=") {
    handleEquals();
    return;
  }
  if (key === "Backspace") {
    handleBackspace();
    return;
  }
  if (key === "Escape") {
    handleClear();
    return;
  }
  if (key === "+") {
    handleOperator("+");
    return;
  }
  if (key === "-") {
    handleOperator("−");
    return;
  }
  if (key === "*") {
    handleOperator("×");
    return;
  }
  if (key === "/") {
    e.preventDefault(); // cegah browser search
    handleOperator("÷");
    return;
  }
  if (key === "%") {
    handlePercent();
    return;
  }
  //  Shortcut H untuk toggle history
  if (key === "h" || key === "H") {
    historyPanel.classList.toggle("open");
    historyToggle.classList.toggle("active");
  }
});

// INIT
updateDisplay("0");
renderHistory();
