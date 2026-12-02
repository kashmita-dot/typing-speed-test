const $ = (id) => document.getElementById(id);
const WORDS = ("the be to of and a in that have it for not on with he as you do at this but his by from they we say her she or an will my one all would there their what so up out if about who get which go me when make can like time no just him know take people into year your good some could them see other than then now look only come its over think also back after use two how our work first well way even new want because any these give day most us").split(" ");

let duration = 30, text = "", typed = "", started = false, done = false;
let startTime = 0, timer = null, totalKeys = 0, correctKeys = 0;

function makeText() {
  const out = [];
  for (let i = 0; i < 160; i++) out.push(WORDS[Math.floor(Math.random() * WORDS.length)]);
  return out.join(" ");
}

function build() {
  const box = $("words");
  box.innerHTML = "";
  [...text].forEach(ch => {
    const s = document.createElement("span");
    s.textContent = ch;
    box.appendChild(s);
  });
  paint();
}

function paint() {
  const spans = $("words").children;
  for (let i = 0; i < spans.length; i++) {
    let c = "";
    if (i < typed.length) c = typed[i] === text[i] ? "ok" : "bad";
    else if (i === typed.length) c = "cur";
    if (spans[i].className !== c) spans[i].className = c;
  }
  // keep the current line visible
  const cur = spans[typed.length];
  if (cur) {
    const lineH = 33.6;
    const line = Math.floor(cur.offsetTop / lineH);
    $("words").scrollTop = Math.max(0, line - 1) * lineH;
  }
}

function counts() {
  let ok = 0;
  for (let i = 0; i < typed.length; i++) if (typed[i] === text[i]) ok++;
  return { ok, bad: typed.length - ok };
}

function liveStats() {
  const { ok } = counts();
  const mins = Math.max((performance.now() - startTime) / 60000, 1 / 600);
  $("wpm").textContent = started ? Math.round(ok / 5 / mins) : 0;
  $("acc").textContent = totalKeys ? Math.round(correctKeys / totalKeys * 100) + "%" : "100%";
}

function tick() {
  const left = duration - (performance.now() - startTime) / 1000;
  $("time").textContent = Math.max(0, Math.ceil(left));
  liveStats();
  if (left <= 0) finish();
}

function begin() {
  started = true;
  startTime = performance.now();
  timer = setInterval(tick, 100);
  $("hintText").textContent = "Keep going! Backspace fixes mistakes.";
}

function finish() {
  if (done) return;
  done = true;
  clearInterval(timer);
  const { ok, bad } = counts();
  const secs = Math.min((performance.now() - startTime) / 1000, duration);
  const wpm = Math.round(ok / 5 / (secs / 60));
  const acc = totalKeys ? Math.round(correctKeys / totalKeys * 100) : 0;
  let best = 0;
  const key = "typing-best-" + duration;
  try { best = parseInt(localStorage.getItem(key) || "0", 10) || 0; } catch (e) {}
  const isBest = wpm > best;
  if (isBest) { best = wpm; try { localStorage.setItem(key, String(wpm)); } catch (e) {} }
  $("rWpm").textContent = wpm;
  $("rAcc").textContent = acc + "%";
  $("rOk").textContent = ok;
  $("rBad").textContent = bad;
  $("rBest").textContent = best;
  $("newBest").classList.toggle("hidden", !(isBest && wpm > 0));
  $("game").classList.add("hidden");
  $("result").classList.add("show");
  $("hidden").blur();
}

function reset() {
  clearInterval(timer);
  text = makeText(); typed = ""; started = false; done = false;
  totalKeys = 0; correctKeys = 0;
  $("hidden").value = "";
  $("time").textContent = duration;
  $("wpm").textContent = "0";
  $("acc").textContent = "100%";
  $("hintText").textContent = "Click the text and start typing. The timer begins on your first key.";
  $("result").classList.remove("show");
  $("game").classList.remove("hidden");
  $("words").scrollTop = 0;
  build();
  $("hidden").focus();
}

$("hidden").addEventListener("input", (e) => {
  if (done) { e.target.value = typed; return; }
  const v = e.target.value;
  if (!started && v.length) begin();
  for (let i = typed.length; i < v.length; i++) {
    totalKeys++;
    if (v[i] === text[i]) correctKeys++;
  }
  typed = v;
  paint();
  liveStats();
  if (typed.length >= text.length) finish();
});
$("hidden").addEventListener("paste", (e) => e.preventDefault());
$("words").addEventListener("click", () => $("hidden").focus());
$("restart").onclick = reset;
$("again").onclick = reset;

$("modes").addEventListener("click", (e) => {
  const t = e.target.dataset.t;
  if (!t) return;
  duration = parseInt(t, 10);
  document.querySelectorAll("#modes button").forEach(b => b.classList.toggle("active", b === e.target));
  reset();
});

document.addEventListener("keydown", (e) => {
  if (e.key === "Tab") { e.preventDefault(); reset(); }
  else if (e.key === "Enter" && done) reset();
  else if (!done && !e.ctrlKey && !e.metaKey) $("hidden").focus();
});

$("theme").onclick = () => {
  const r = document.documentElement;
  const dark = r.dataset.theme === "dark" ||
    (!r.dataset.theme && matchMedia("(prefers-color-scheme: dark)").matches);
  r.dataset.theme = dark ? "light" : "dark";
};

reset();