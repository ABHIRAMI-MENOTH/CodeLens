const input = document.getElementById("codeInput");
const count = document.getElementById("charCount");
const gutter = document.getElementById("lineGutter");
const errorBox = document.getElementById("inputError");
const explainBtn = document.getElementById("explainBtn");
const resultContent = document.getElementById("resultContent");
const resultTag = document.getElementById("resultTag");
const copyBtn = document.getElementById("copyBtn");
let latestExplanation = "";

function updateEditor() {
  const value = input.value;
  const lines = value.split("\n").length;
  gutter.textContent = Array.from({length: lines}, (_, i) => i + 1).join("\n");
  count.textContent = `${value.length.toLocaleString()} / ${window.MAX_CODE_CHARS.toLocaleString()} characters`;
  count.style.color = value.length > window.MAX_CODE_CHARS ? "#ff8c98" : "";
  clearError();
}
function showError(message) {
  errorBox.textContent = message;
  errorBox.classList.add("show");
}
function clearError() {
  errorBox.textContent = "";
  errorBox.classList.remove("show");
}
input.addEventListener("input", updateEditor);
input.addEventListener("scroll", () => { gutter.scrollTop = input.scrollTop; });
document.getElementById("clearBtn").addEventListener("click", () => {
  input.value = ""; updateEditor(); input.focus();
});
input.addEventListener("keydown", (event) => {
  if (event.key === "Tab") {
    event.preventDefault();
    const start = input.selectionStart, end = input.selectionEnd;
    input.setRangeText("    ", start, end, "end");
    updateEditor();
  }
});

function renderPlainExplanation(text) {
  const wrapper = document.createElement("div");
  wrapper.className = "explanation";
  // Render as text, not HTML, so model output cannot inject markup.
  const lines = text.split("\n");
  for (const line of lines) {
    const trimmed = line.trim();
    if (/^(PURPOSE|HOW IT WORKS|POTENTIAL ERRORS\s*&?\s*RISKS|POTENTIAL ERRORS AND RISKS)$/i.test(trimmed.replace(/:$/, ""))) {
      const heading = document.createElement("h3");
      heading.textContent = trimmed.replace(/:$/, "");
      wrapper.appendChild(heading);
    } else if (trimmed) {
      const p = document.createElement("p");
      p.textContent = line;
      wrapper.appendChild(p);
    } else {
      wrapper.appendChild(document.createElement("br"));
    }
  }
  return wrapper;
}

explainBtn.addEventListener("click", async () => {
  const code = input.value;
  if (!code.trim()) { showError("Your code box is empty. Paste some code first, then try again."); input.focus(); return; }
  if (code.length > window.MAX_CODE_CHARS) { showError(`Your code is too long. Please keep it under ${window.MAX_CODE_CHARS.toLocaleString()} characters.`); return; }

  clearError();
  explainBtn.disabled = true;
  explainBtn.querySelector(".button-label").textContent = "Analysing your code…";
  resultTag.textContent = "WORKING ON IT";
  resultContent.innerHTML = '<div class="loading-state"><div class="spinner"></div><span>Reading through your code and preparing the breakdown…</span></div>';
  copyBtn.disabled = true;
  try {
    const response = await fetch("/api/explain", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({code, language: document.getElementById("language").value})
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Something went wrong. Please try again.");
    latestExplanation = data.explanation || "";
    resultContent.replaceChildren(renderPlainExplanation(latestExplanation));
    resultTag.textContent = "EXPLANATION READY";
    copyBtn.disabled = !latestExplanation;
  } catch (error) {
    resultContent.innerHTML = "";
    const box = document.createElement("div");
    box.className = "empty-state";
    const title = document.createElement("h2");
    title.textContent = "Couldn't explain this code.";
    const message = document.createElement("p");
    message.textContent = error.message;
    box.append(title, message);
    resultContent.appendChild(box);
    resultTag.textContent = "REQUEST FAILED";
  } finally {
    explainBtn.disabled = false;
    explainBtn.querySelector(".button-label").textContent = "✦  Explain my code";
  }
});

copyBtn.addEventListener("click", async () => {
  if (!latestExplanation) return;
  try {
    await navigator.clipboard.writeText(latestExplanation);
    copyBtn.textContent = "Copied ✓";
    setTimeout(() => copyBtn.textContent = "Copy explanation ↗", 1600);
  } catch {
    copyBtn.textContent = "Copy unavailable";
  }
});
updateEditor();
