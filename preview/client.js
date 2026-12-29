/* Preview offline do CyberEscape. Os arquivos em src/ continuam sendo o jogo original. */
const { scenes: SCENES, forms: GOOGLE_FORMS_URL, art: ART } = window.CYBER;
const LOG_KEY = "cyberescape_session_log";
const root = document.getElementById("root");

let phase = "title";
let nickname = "";
let sceneIdx = 0;
let integrity = 100;
let hints = 3;
let hintOpen = false;
let feedbackChoice = null;
let bigFont = false;
let muted = false;
let logOpen = false;
let logRows = [];
let stage = "cutscene";
let startTime = { date: "", time: "" };
let lineIdx = 0;
let shown = "";
let lineDone = false;
let timer = null;
let copied = false;

let ctx = null;
function audio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  return ctx;
}
function tone(freq, dur, vol, type, delay) {
  if (muted) return;
  const c = audio();
  if (!c) return;
  const t = c.currentTime + (delay || 0);
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type || "sine";
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(vol, t + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain);
  gain.connect(c.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}
const sfxClick = () => tone(520, 0.08, 0.06, "triangle");
const sfxType = () => tone(880 + Math.random() * 120, 0.03, 0.015, "square");
const sfxSuccess = () => {
  tone(523, 0.14, 0.07, "sine", 0);
  tone(659, 0.14, 0.07, "sine", 0.12);
  tone(784, 0.25, 0.07, "sine", 0.24);
};
const sfxFail = () => {
  tone(196, 0.3, 0.09, "sawtooth", 0);
  tone(147, 0.4, 0.09, "sawtooth", 0.18);
};
const sfxHint = () => {
  tone(660, 0.1, 0.05, "sine", 0);
  tone(880, 0.18, 0.05, "sine", 0.1);
};
const sfxVictory = () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.3, 0.07, "sine", i * 0.16));

function nowParts() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, "0");
  return {
    date: `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()}`,
    time: `${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`,
  };
}
function loadLog() {
  try {
    return JSON.parse(localStorage.getItem(LOG_KEY) || "[]");
  } catch {
    return [];
  }
}
function saveLogEntry(entry) {
  const log = loadLog();
  log.push(entry);
  localStorage.setItem(LOG_KEY, JSON.stringify(log));
  logRows = log;
}
function esc(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
function bubble(who, side, html, danger) {
  return `<div class="speech-bubble ${side === "left" ? "sb-left" : "sb-right"} ${danger ? "sb-danger" : ""}" role="dialog">
    <span class="sb-who">${esc(who)}</span>
    <span class="sb-text">${html}</span>
    <span class="sb-tail ${side === "left" ? "sb-tail-left" : "sb-tail-right"}" aria-hidden="true"></span>
  </div>`;
}

function stopType() {
  if (timer) {
    clearInterval(timer);
    timer = null;
  }
}
function startLine() {
  stopType();
  const scene = SCENES[sceneIdx];
  const text = scene.intro[lineIdx].text;
  shown = "";
  lineDone = false;
  let i = 0;
  timer = setInterval(() => {
    i += 1;
    shown = text.slice(0, i);
    if (i % 2 === 0) sfxType();
    if (i >= text.length) {
      stopType();
      lineDone = true;
    }
    paint();
  }, 26);
  paint();
}
function skipLine() {
  const scene = SCENES[sceneIdx];
  stopType();
  shown = scene.intro[lineIdx].text;
  lineDone = true;
  paint();
}
function nextLine() {
  sfxClick();
  const scene = SCENES[sceneIdx];
  if (lineIdx + 1 < scene.intro.length) {
    lineIdx += 1;
    startLine();
  } else {
    stage = "choices";
    stopType();
    paint();
  }
}

function scoreSoFar() {
  return Math.max(0, sceneIdx * 100 - (3 - hints) * 10);
}
function startGame() {
  sfxClick();
  nickname = (document.getElementById("nickname")?.value || nickname).trim();
  startTime = nowParts();
  sceneIdx = 0;
  integrity = 100;
  hints = 3;
  hintOpen = false;
  feedbackChoice = null;
  stage = "cutscene";
  lineIdx = 0;
  phase = "play";
  startLine();
}
function finishSession(result, score) {
  const n = nowParts();
  saveLogEntry({
    nickname: nickname.trim() || "Anônimo",
    date: n.date,
    time: n.time,
    result,
    score,
  });
}
function pick(index) {
  const scene = SCENES[sceneIdx];
  const choice = scene.choices[index];
  sfxClick();
  feedbackChoice = choice;
  stage = "feedback";
  stopType();
  if (choice.correct) sfxSuccess();
  else {
    sfxFail();
    integrity = Math.max(0, integrity - choice.damage);
    if (integrity <= 0) {
      finishSession("DERROTADO — caiu em um golpe fatal", Math.max(0, sceneIdx * 100 - (3 - hints) * 10));
      phase = "gameover";
    }
  }
  paint();
}
function advance() {
  sfxClick();
  if (sceneIdx + 1 < SCENES.length) {
    sceneIdx += 1;
    feedbackChoice = null;
    hintOpen = false;
    stage = "cutscene";
    lineIdx = 0;
    startLine();
  } else {
    sfxVictory();
    finishSession("SOBREVIVEU às 8 armadilhas", 800 + hints * 25);
    phase = "victory";
    paint();
  }
}
function useHint() {
  if (hints <= 0 || hintOpen) return;
  sfxHint();
  hints -= 1;
  hintOpen = true;
  paint();
}
function restart() {
  sfxClick();
  stopType();
  phase = "title";
  feedbackChoice = null;
  sceneIdx = 0;
  integrity = 100;
  hints = 3;
  hintOpen = false;
  stage = "cutscene";
  lineIdx = 0;
  logOpen = false;
  paint();
}

function hearts() {
  return [100, 60, 20]
    .map((threshold) => `<span class="${integrity >= threshold ? "heart-full" : "heart-empty"}" aria-hidden="true">♥</span>`)
    .join("");
}

function paint() {
  document.documentElement.classList.toggle("big-font", bigFont);
  const name = nickname.trim() || "Anônimo";
  if (phase === "title") {
    root.innerHTML = `<div class="frame title-screen">
      <div class="title-frame">
        <div class="corner tl"></div><div class="corner tr"></div><div class="corner bl"></div><div class="corner br"></div>
        <div class="title-shield" aria-hidden="true">🛡</div>
        <h1 class="game-title">CyberEscape</h1>
        <p class="game-subtitle">Um escape room contra os golpes virtuais<br>
          <span class="game-ods">Atividade Extensionista II · ADS · UNINTER · ODS 4</span></p>
        <label class="nickname-label" for="nickname">Como podemos te chamar? (apelido ou primeiro nome)</label>
        <input id="nickname" class="nickname-input" value="${esc(nickname)}" placeholder="Digite seu apelido aqui..." maxlength="24" autocomplete="off" />
        <button class="btn btn-primary btn-big" data-act="start">▶ INICIAR SOBREVIVÊNCIA</button>
        <div class="warning-strip"><span>Você tem <strong>3 dicas</strong> para sobreviver às <strong>8 armadilhas</strong>. Sua Segurança Digital começa em 100% — cada golpe custa caro.</span></div>
      </div>
    </div>`;
    return;
  }
  if (phase === "gameover") {
    root.innerHTML = `<div class="frame noir">
      <div class="gameover">
        <h1 class="gameover-title">FIM DE JOGO</h1>
        <p class="gameover-sub">Você foi de F.</p>
        <div class="gameover-report">
          <p><strong>${esc(name)}</strong>, o golpe venceu desta vez.</p>
          <p>Você caiu em: <strong>${esc(feedbackChoice?.feedbackTitle || "um golpe fatal")}</strong></p>
          <p class="gameover-lesson">${esc(feedbackChoice?.lesson || "")}</p>
        </div>
        <button class="btn btn-primary btn-big" data-act="restart">↺ RECOMEÇAR DO ZERO</button>
      </div>
    </div>`;
    return;
  }
  if (phase === "victory") {
    const n = nowParts();
    const finalScore = 800 + hints * 25;
    const rows = logRows
      .map(
        (r) => `<tr><td>${esc(r.nickname)}</td><td>${esc(r.date)}</td><td>${esc(r.time)}</td><td>${esc(r.result)}</td><td>${esc(r.score)}</td></tr>`
      )
      .join("");
    root.innerHTML = `<div class="frame dossier-frame">
      <div class="dossier">
        <div class="dossier-head"><h1>Dossiê de Sobrevivência Concluído</h1></div>
        <div class="dossier-grid">
          <div class="dossier-card"><h2>Sobrevivente</h2><p class="dossier-name">${esc(name)}</p>
            <p>Início: ${esc(startTime.date)} às ${esc(startTime.time)}</p>
            <p>Término: ${esc(n.date)} às ${esc(n.time)}</p></div>
          <div class="dossier-card"><h2>Desempenho</h2><p class="dossier-score">${finalScore} pontos</p>
            <p>Dicas restantes: ${hints}/3 (cada dica sobrando vale +25)</p>
            <p>Segurança digital final: <strong>100%</strong></p></div>
        </div>
        <div class="dossier-card"><h2>Os 8 golpes evitados</h2>
          <ul class="dossier-list">${SCENES.map((s, i) => `<li>CENA ${i + 1} — ${esc(s.golpeEvitado)}</li>`).join("")}</ul>
        </div>
        <div class="antivirus-card"><div>
          <h2>Proteção contínua</h2>
          <p>Mantenha sempre um <strong>antivírus confiável</strong> instalado e atualizado no celular e no computador — exemplos reconhecidos incluem <strong>AVG</strong> e equivalentes, baixados <strong>apenas das lojas oficiais</strong> (Google Play / App Store / site oficial). Mantenha o sistema operacional atualizado e a <strong>verificação em duas etapas (2FA) ativa</strong> em todas as contas importantes.</p>
        </div></div>
        <div class="dossier-actions">
          <a class="btn btn-primary" data-act="forms" href="${esc(GOOGLE_FORMS_URL)}" target="_blank" rel="noopener noreferrer">AVALIAR O JOGO (GOOGLE FORMS)</a>
          <button class="btn btn-ghost" data-act="log">Histórico de Sessão (Log)</button>
          <button class="btn btn-primary" data-act="restart">↺ JOGAR NOVAMENTE</button>
        </div>
        ${
          logOpen
            ? `<div class="log-panel"><h2>Histórico de Sessão (Log)</h2>
              ${
                logRows.length
                  ? `<table class="log-table"><thead><tr><th>Apelido</th><th>Data</th><th>Hora</th><th>Resultado</th><th>Pontos</th></tr></thead><tbody>${rows}</tbody></table>`
                  : `<p>Nenhuma sessão registrada ainda. As tentativas concluídas ou encerradas aparecem aqui.</p>`
              }
              <button class="btn btn-ghost" data-act="copy">${copied ? "Copiado!" : "Copiar / Exportar Log"}</button>
            </div>`
            : ""
        }
      </div>
    </div>`;
    return;
  }

  const scene = SCENES[sceneIdx];
  let overlay = "";
  if (stage === "cutscene") {
    const past = scene.intro
      .slice(0, lineIdx)
      .map((l) => bubble(l.who, l.side, esc(l.text)))
      .join("");
    const current = scene.intro[lineIdx];
    const caret = lineDone ? "" : `<span class="caret" aria-hidden="true"></span>`;
    overlay = `<div class="overlay"><div class="cutscene" data-act="cut">
      <div class="cutscene-lines">${past}${bubble(current.who, current.side, esc(shown) + caret)}</div>
      <div class="cutscene-actions">
        <button class="btn btn-ghost" data-act="skipall">Pular animação / Mostrar tudo</button>
        ${lineDone ? `<button class="btn btn-primary" data-act="next">${lineIdx + 1 < scene.intro.length ? "Continuar" : "Ver as escolhas"}</button>` : ""}
      </div>
    </div></div>`;
  } else if (stage === "choices") {
    const choices = scene.choices
      .map(
        (c, index) =>
          `<button class="choice" data-act="pick" data-i="${index}"><span class="choice-key">${esc(c.key)}</span>${esc(c.text)}</button>`
      )
      .join("");
    const hint = hintOpen
      ? bubble("Narrador (Dica)", "right", esc(scene.hint))
      : `<button class="btn btn-hint" data-act="hint" ${hints === 0 ? "disabled" : ""}>${hints === 0 ? "Sem dicas restantes" : "Pedir Dica"}</button>`;
    overlay = `<div class="overlay">
      <h2 class="choices-title">${esc(scene.title)}</h2>
      <div class="choices">${choices}</div>
      <div class="hint-zone">${hint}</div>
    </div>`;
  } else if (feedbackChoice) {
    const survived = !feedbackChoice.correct && integrity > 0;
    const body = `<strong class="${feedbackChoice.correct ? "fb-title-ok" : "fb-title-bad"}">${esc(feedbackChoice.feedbackTitle)}</strong><br>${esc(feedbackChoice.feedbackText)}${
      survived ? `<br><span class="fb-damage">Sua Segurança Digital caiu, mas você ainda escapou desta sala...</span>` : ""
    }`;
    const action = feedbackChoice.correct
      ? `<button class="btn btn-primary btn-big" data-act="advance">${scene.id < 8 ? "AVANÇAR PARA A PRÓXIMA CENA" : "VER SEU DOSSIÊ FINAL"}</button>`
      : `<button class="btn btn-danger btn-big" data-act="restart">↺ RECOMEÇAR DO ZERO</button>`;
    overlay = `<div class="overlay"><div class="feedback">
      ${bubble(feedbackChoice.correct ? "Narrador" : "Relatório do Golpe", feedbackChoice.correct ? "left" : "right", body, !feedbackChoice.correct)}
      <div class="lesson-card"><p><strong>Para levar para a vida real:</strong> ${esc(feedbackChoice.lesson)}</p></div>
      ${action}
    </div></div>`;
  }

  root.innerHTML = `<div class="frame game-frame">
    <header class="hud">
      <div class="hud-left"><span class="hud-scene">CENA ${scene.id} / ${SCENES.length}</span><span class="hud-place">${esc(scene.place)}</span></div>
      <div class="hud-center">
        <div class="integrity-bar" role="status" aria-label="Segurança digital: ${integrity}%"><div class="integrity-fill" style="width: ${integrity}%"></div></div>
        <div class="hearts">${hearts()}</div>
      </div>
      <div class="hud-right">
        <span class="hint-counter ${hints === 0 ? "hint-zero" : ""}">Dicas: ${hints}/3</span>
        <button class="icon-btn" data-act="font">${bigFont ? "A-" : "A+"}</button>
        <button class="icon-btn" data-act="mute">${muted ? "Som off" : "Som on"}</button>
      </div>
    </header>
    <div class="stage ${stage === "cutscene" ? "stage-zoom" : ""}">${ART[scene.id] || ""}</div>
    ${overlay}
  </div>`;
}

root.addEventListener("click", (event) => {
  const el = event.target.closest("[data-act]");
  if (!el || el.disabled) {
    return;
  }
  const act = el.dataset.act;
  if (act === "cut") {
    if (lineDone) nextLine();
    else skipLine();
    return;
  }
  event.stopPropagation();
  if (act === "start") startGame();
  else if (act === "skipall") {
    sfxClick();
    stopType();
    stage = "choices";
    paint();
  } else if (act === "next") nextLine();
  else if (act === "pick") pick(Number(el.dataset.i));
  else if (act === "hint") useHint();
  else if (act === "advance") advance();
  else if (act === "restart") restart();
  else if (act === "font") {
    bigFont = !bigFont;
    sfxClick();
    paint();
  } else if (act === "mute") {
    muted = !muted;
    sfxClick();
    paint();
  } else if (act === "log") {
    logRows = loadLog();
    logOpen = !logOpen;
    sfxClick();
    paint();
  } else if (act === "forms") {
    if (GOOGLE_FORMS_URL === "COLE_SEU_LINK_AQUI") {
      event.preventDefault();
      window.alert("Configure o link do Google Forms na constante GOOGLE_FORMS_URL no início do código.");
    }
  } else if (act === "copy") {
    navigator.clipboard?.writeText(JSON.stringify(logRows, null, 2)).then(() => {
      copied = true;
      paint();
      setTimeout(() => {
        copied = false;
        paint();
      }, 2500);
    });
  }
});

root.addEventListener("input", (event) => {
  if (event.target.id === "nickname") nickname = event.target.value;
});

paint();
