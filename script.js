const historyEl = document.getElementById("history");
const resultEl = document.getElementById("result");
const keys = document.querySelector(".keys");

let expression = "";
let justEvaluated = false;

const operatorSet = new Set(["+", "-", "*", "/", "%"]);

function formatDisplay(value) {
  if (value === "") return "0";
  return value.replace(/\*/g, "×").replace(/\//g, "÷").replace(/-/g, "−");
}

function sanitizeExpression(value) {
  if (!value) return "";
  return value
    .replace(/×/g, "*")
    .replace(/÷/g, "/")
    .replace(/−/g, "-")
    .replace(/[^0-9+\-*/%.]/g, "");
}

function isSafeExpression(value) {
  return /^[0-9+\-*/%.() ]+$/.test(value);
}

function calculatePreview(value) {
  const exp = sanitizeExpression(value);
  if (!exp || !isSafeExpression(exp)) return "";
  if (/[+\-*/%.]$/.test(exp)) return "";

  try {
    const result = Function(`"use strict"; return (${exp})`)();
    if (!Number.isFinite(result)) return "Error";
    return Number.isInteger(result) ? String(result) : String(Number(result.toFixed(10)));
  } catch {
    return "";
  }
}

function updateDisplay() {
  historyEl.textContent = formatDisplay(expression);
  const preview = calculatePreview(expression);
  resultEl.textContent = preview || (expression ? "..." : "0");
}

function clearAll() {
  expression = "";
  justEvaluated = false;
  updateDisplay();
}

function deleteLast() {
  if (justEvaluated) {
    clearAll();
    return;
  }
  expression = expression.slice(0, -1);
  updateDisplay();
}

function appendValue(value) {
  if (justEvaluated && !operatorSet.has(value)) {
    expression = "";
  }
  justEvaluated = false;

  const last = expression.slice(-1);

  if (operatorSet.has(value)) {
    if (!expression && value !== "-") return;
    if (operatorSet.has(last)) {
      expression = expression.slice(0, -1) + value;
      updateDisplay();
      return;
    }
  }

  if (value === ".") {
    const parts = expression.split(/[+\-*/%]/);
    const currentNumber = parts[parts.length - 1];
    if (currentNumber.includes(".")) return;
    if (!currentNumber) expression += "0";
  }

  expression += value;
  updateDisplay();
}

function evaluateExpression() {
  const preview = calculatePreview(expression);
  if (!preview || preview === "Error") {
    resultEl.textContent = "Error";
    return;
  }

  historyEl.textContent = `${formatDisplay(expression)} =`;
  resultEl.textContent = preview;
  expression = preview;
  justEvaluated = true;
}

function findButtonByKey(key) {
  if (/^[0-9]$/.test(key) || ["+", "-", "*", "/", "%", "."].includes(key)) {
    return document.querySelector(`[data-value="${CSS.escape(key)}"]`);
  }
  if (key === "Enter" || key === "=") return document.querySelector('[data-action="equals"]');
  if (key === "Backspace") return document.querySelector('[data-action="delete"]');
  if (key === "Delete" || key.toLowerCase() === "c") return document.querySelector('[data-action="clear"]');
  return null;
}

function pressFeedback(button) {
  if (!button) return;
  button.classList.add("is-active");
  setTimeout(() => button.classList.remove("is-active"), 100);
}

keys.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;

  if (button.dataset.action === "clear") return clearAll();
  if (button.dataset.action === "delete") return deleteLast();
  if (button.dataset.action === "equals") return evaluateExpression();
  if (button.dataset.value) appendValue(button.dataset.value);
});

document.addEventListener("keydown", (event) => {
  const { key } = event;
  const button = findButtonByKey(key);

  if (!button) return;
  event.preventDefault();
  pressFeedback(button);

  if (key === "Enter" || key === "=") return evaluateExpression();
  if (key === "Backspace") return deleteLast();
  if (key === "Delete" || key.toLowerCase() === "c") return clearAll();
  appendValue(key);
});

updateDisplay();
