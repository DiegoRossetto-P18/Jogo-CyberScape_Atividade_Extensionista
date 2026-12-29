import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { GOOGLE_FORMS_URL, SCENES, type Choice, type SceneData } from "./game/scenesData";
import { SceneArt } from "./game/SceneArt";
import { SpeechBubble } from "./game/SpeechBubble";
import { useTypewriter } from "./game/useTypewriter";
import {
  isMuted,
  setMuted,
  sfxClick,
  sfxFail,
  sfxHint,
  sfxSuccess,
  sfxVictory,
} from "./game/audio";
import {
  AlertTriangle,
  BookOpenCheck,
  Check,
  ChevronDown,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Heart,
  Lightbulb,
  Play,
  RotateCcw,
  Shield,
  ShieldAlert,
  SkipForward,
  Type,
  Volume2,
  VolumeX,
} from "lucide-react";

interface SessionRecord {
  nickname: string;
  date: string;
  time: string;
  result: string;
  score: number;
}

const LOG_KEY = "cyberescape_session_log";

function loadLog(): SessionRecord[] {
  try {
    return JSON.parse(localStorage.getItem(LOG_KEY) || "[]");
  } catch {
    return [];
  }
}

function saveLogEntry(entry: SessionRecord) {
  const current = loadLog();
  current.push(entry);
  localStorage.setItem(LOG_KEY, JSON.stringify(current));
}

function MenuBg() {
  return (
    <div className="menu-bg-layer" aria-hidden="true">
      <img
        src="/cenas/fundo_menu1.jpg"
        alt=""
        className="menu-bg-img"
        onError={(e) => {
          const layer = e.currentTarget.parentElement;
          if (layer) layer.style.display = "none";
        }}
      />
      <div className="menu-bg-vignette" />
    </div>
  );
}

function Cutscene({
  scene,
  onLineChange,
  onDone,
}: {
  scene: SceneData;
  onLineChange: (idx: number, who: string, text: string) => void;
  onDone: () => void;
}) {
  const [lineIdx, setLineIdx] = useState(0);
  const [showAll, setShowAll] = useState(false);
  const line = scene.intro[lineIdx];
  const { shown, done } = useTypewriter(showAll ? "" : line.text, 22);

  useEffect(() => {
    onLineChange(lineIdx, line.who, line.text);
  }, [lineIdx, line.who, line.text, onLineChange]);

  useEffect(() => {
    if (showAll) onDone();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showAll]);

  const next = () => {
    sfxClick();
    if (lineIdx + 1 < scene.intro.length) setLineIdx(lineIdx + 1);
    else onDone();
  };

  const skipAll = () => {
    sfxClick();
    setShowAll(true);
  };

  const visibleLines = showAll ? scene.intro : scene.intro.slice(0, lineIdx);

  return (
    <div className="cutscene">
      <div className="cutscene-lines">
        {visibleLines.map((l, i) => (
          <SpeechBubble key={i} who={l.who} side={l.side}>
            {l.text}
          </SpeechBubble>
        ))}
        {!showAll && (
          <SpeechBubble key={lineIdx} who={line.who} side={line.side}>
            {shown}
            {!done && <span className="caret" aria-hidden="true" />}
          </SpeechBubble>
        )}
      </div>
      <div className="cutscene-actions">
        <button type="button" className="btn btn-ghost" onClick={skipAll}>
          <SkipForward size={18} /> Pular animação
        </button>
        {done && !showAll && (
          <button type="button" className="btn btn-primary" onClick={next}>
            {lineIdx + 1 < scene.intro.length ? "Continuar" : "Ver escolhas"} <ChevronDown size={18} />
          </button>
        )}
      </div>
    </div>
  );
}

function Feedback({
  choice,
  scene,
  survived,
  onContinue,
  onRetry,
  onRestart,
}: {
  choice: Choice;
  scene: SceneData;
  survived: boolean;
  onContinue: () => void;
  onRetry: () => void;
  onRestart: () => void;
}) {
  return (
    <div className="feedback">
      <SpeechBubble
        who={choice.correct ? "Narrador" : "Relatório do Golpe"}
        side={choice.correct ? "left" : "right"}
        danger={!choice.correct}
      >
        <strong className={choice.correct ? "fb-title-ok" : "fb-title-bad"}>{choice.feedbackTitle}</strong> —{" "}
        {choice.feedbackText}
        {survived && (
          <>
            <br />
            <span className="fb-damage">A Segurança Digital caiu, mas ainda tens margem nesta cena.</span>
          </>
        )}
      </SpeechBubble>
      <div className="lesson-card">
        <BookOpenCheck size={20} />
        <p>
          <strong>Vida real:</strong> {choice.lesson}
        </p>
      </div>
      {choice.correct ? (
        <button type="button" className="btn btn-primary btn-big" onClick={onContinue}>
          {scene.id < SCENES.length ? "PRÓXIMA CENA" : "VER DOSSIÊ FINAL"} <ChevronDown size={20} />
        </button>
      ) : survived ? (
        <button type="button" className="btn btn-primary btn-big" onClick={onRetry}>
          <RotateCcw size={20} /> TENTAR NOVAMENTE
        </button>
      ) : (
        <button type="button" className="btn btn-danger btn-big" onClick={onRestart}>
          <RotateCcw size={20} /> RECOMEÇAR DO ZERO
        </button>
      )}
    </div>
  );
}

export default function App() {
  const [phase, setPhase] = useState<"title" | "play" | "gameover" | "victory">("title");
  const [nickname, setNickname] = useState("");
  const [sceneIdx, setSceneIdx] = useState(0);
  const [integrity, setIntegrity] = useState(100);
  const [hints, setHints] = useState(3);
  const [hintOpen, setHintOpen] = useState(false);
  const [feedbackChoice, setFeedbackChoice] = useState<Choice | null>(null);
  const [bigFont, setBigFont] = useState(false);
  const [muted, setMutedState] = useState(isMuted());
  const [logOpen, setLogOpen] = useState(false);
  const [log, setLog] = useState<SessionRecord[]>(() => loadLog());
  const [stage, setStage] = useState<"cutscene" | "choices" | "feedback">("cutscene");
  const [advancing, setAdvancing] = useState(false);
  const advanceTimerRef = useRef<number | null>(null);
  const [lineMeta, setLineMeta] = useState<{ index: number; who: string; text: string }>({
    index: 0,
    who: "",
    text: "",
  });
  const [startTime, setStartTime] = useState<{ date: string; time: string }>({ date: "", time: "" });
  const [copied, setCopied] = useState(false);

  const scene = SCENES[sceneIdx];

  const handleLineChange = useCallback((index: number, who: string, text: string) => {
    setLineMeta({ index, who, text });
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("big-font", bigFont);
  }, [bigFont]);

  useEffect(() => {
    return () => {
      if (advanceTimerRef.current !== null) {
        window.clearTimeout(advanceTimerRef.current);
      }
    };
  }, []);

  const nowParts = () => {
    const d = new Date();
    const p = (n: number) => String(n).padStart(2, "0");
    return {
      date: `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()}`,
      time: `${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`,
    };
  };

  const startGame = () => {
    sfxClick();
    setStartTime(nowParts());
    setSceneIdx(0);
    setIntegrity(100);
    setHints(3);
    setFeedbackChoice(null);
    setHintOpen(false);
    setAdvancing(false);
    setLineMeta({ index: 0, who: SCENES[0].intro[0]?.who ?? "", text: SCENES[0].intro[0]?.text ?? "" });
    setStage("cutscene");
    setPhase("play");
  };

  const finishSession = useCallback(
    (result: string, score: number) => {
      const n = nowParts();
      saveLogEntry({
        nickname: nickname.trim() || "Anônimo",
        date: n.date,
        time: n.time,
        result,
        score,
      });
      setLog(loadLog());
    },
    [nickname]
  );

  const pick = (choice: Choice) => {
    sfxClick();
    setFeedbackChoice(choice);
    setStage("feedback");
    if (choice.correct) {
      sfxSuccess();
    } else {
      sfxFail();
      const next = Math.max(0, integrity - choice.damage);
      setIntegrity(next);
      if (next <= 0) {
        finishSession("DERROTADO — golpe fatal", Math.max(0, sceneIdx * 100 - (3 - hints) * 10));
        setPhase("gameover");
      }
    }
  };

  const retryScene = () => {
    sfxClick();
    setFeedbackChoice(null);
    setHintOpen(false);
    setStage("choices");
  };

  const scoreSoFar = () => Math.max(0, sceneIdx * 100 - (3 - hints) * 10);

  const advance = () => {
    if (advancing) return;
    sfxClick();
    if (sceneIdx + 1 < SCENES.length) {
      setAdvancing(true);
      const nextScene = SCENES[sceneIdx + 1];
      advanceTimerRef.current = window.setTimeout(() => {
        setSceneIdx(sceneIdx + 1);
        setFeedbackChoice(null);
        setHintOpen(false);
        setLineMeta({ index: 0, who: nextScene.intro[0]?.who ?? "", text: nextScene.intro[0]?.text ?? "" });
        setStage("cutscene");
        setAdvancing(false);
        advanceTimerRef.current = null;
      }, 350);
    } else {
      sfxVictory();
      finishSession(`SOBREVIVEU às ${SCENES.length} armadilhas`, SCENES.length * 100 + hints * 25);
      setPhase("victory");
    }
  };

  const useHint = () => {
    if (hints <= 0) return;
    sfxHint();
    setHints(hints - 1);
    setHintOpen(true);
  };

  const restart = () => {
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
    sfxClick();
    setAdvancing(false);
    setPhase("title");
    setFeedbackChoice(null);
    setSceneIdx(0);
    setIntegrity(100);
    setHints(3);
    setHintOpen(false);
    setLineMeta({ index: 0, who: "", text: "" });
    setStage("cutscene");
  };

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    setMutedState(next);
  };

  const copyLog = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(log, null, 2));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      /* clipboard indisponível */
    }
  };

  const finalScore = useMemo(
    () => (phase === "victory" ? SCENES.length * 100 + hints * 25 : scoreSoFar()),
    [phase, hints, sceneIdx]
  );

  if (phase === "title") {
    return (
      <div className="frame title-screen">
        <MenuBg />
        <div className="title-frame">
          <div className="corner tl" />
          <div className="corner tr" />
          <div className="corner bl" />
          <div className="corner br" />
          <Shield size={46} className="title-shield" />
          <h1 className="game-title">CyberEscape</h1>
          <p className="game-subtitle">
            Escape room contra golpes virtuais
            <br />
            <span className="game-ods">Atividade Extensionista II · ADS · UNINTER</span>
          </p>
          <label className="nickname-label" htmlFor="nickname">
            Como devemos te chamar? (apelido ou primeiro nome)
          </label>
          <input
            id="nickname"
            className="nickname-input"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            placeholder="Digite seu apelido..."
            maxLength={24}
            autoComplete="off"
          />
          <button type="button" className="btn btn-primary btn-big" onClick={startGame}>
            <Play size={20} /> INICIAR SOBREVIVÊNCIA
          </button>
          <div className="warning-strip">
            <AlertTriangle size={18} />
            <span>
              Você tem <strong>3 dicas</strong> para as <strong>{SCENES.length} armadilhas</strong>. Segurança Digital
              começa em 100%.
            </span>
          </div>
        </div>
      </div>
    );
  }

  if (phase === "gameover") {
    return (
      <div className="frame noir">
        <div className="gameover">
          <h1 className="gameover-title">FIM DE JOGO</h1>
          <p className="gameover-sub">Foste de F.</p>
          <div className="gameover-report">
            <p>
              <strong>{nickname.trim() || "Anônimo"}</strong>, o golpe venceu desta vez.
            </p>
            <p>
              Falha em: <strong>{feedbackChoice?.feedbackTitle || "golpe fatal"}</strong>
            </p>
            <p className="gameover-lesson">{feedbackChoice?.lesson}</p>
          </div>
          <button type="button" className="btn btn-primary btn-big" onClick={restart}>
            <RotateCcw size={20} /> RECOMEÇAR DO ZERO
          </button>
        </div>
      </div>
    );
  }

  if (phase === "victory") {
    const n = nowParts();
    return (
      <div className="frame dossier-frame">
        <MenuBg />
        <div className="dossier">
          <div className="dossier-head">
            <FileText size={32} />
            <h1>Dossiê de Sobrevivência Concluído</h1>
          </div>
          <div className="dossier-grid">
            <div className="dossier-card">
              <h2>Sobrevivente</h2>
              <p className="dossier-name">{nickname.trim() || "Anônimo"}</p>
              <p>
                Início: {startTime.date} às {startTime.time}
              </p>
              <p>
                Término: {n.date} às {n.time}
              </p>
            </div>
            <div className="dossier-card">
              <h2>Desempenho</h2>
              <p className="dossier-score">{finalScore} pontos</p>
              <p>Dicas restantes: {hints}/3 (+25 cada)</p>
              <p>
                Segurança digital final: <strong>{integrity}%</strong>
              </p>
            </div>
          </div>
          <div className="dossier-card">
            <h2>Os {SCENES.length} golpes evitados</h2>
            <ul className="dossier-list">
              {SCENES.map((s, i) => (
                <li key={s.id}>
                  <Check size={16} /> CENA {i + 1} — {s.golpeEvitado}
                </li>
              ))}
            </ul>
          </div>
          <div className="antivirus-card">
            <ShieldAlert size={26} />
            <div>
              <h2>Proteção contínua</h2>
              <p>
                Mantenha um antivírus confiável atualizado (ex.: <strong>AVG</strong> ou equivalentes, apenas de lojas
                oficiais), sistema atualizado e <strong>2FA</strong> ativo.
              </p>
            </div>
          </div>
          <div className="dossier-actions">
            <a
              className="btn btn-primary"
              href={GOOGLE_FORMS_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              <ExternalLink size={18} /> AVALIAR (GOOGLE FORMS)
            </a>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => {
                setLog(loadLog());
                setLogOpen(!logOpen);
                sfxClick();
              }}
            >
              <FileText size={18} /> Log {logOpen ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
            <button type="button" className="btn btn-primary" onClick={restart}>
              <RotateCcw size={18} /> JOGAR NOVAMENTE
            </button>
          </div>
          {logOpen && (
            <div className="log-panel">
              {log.length === 0 ? (
                <p>Sem sessões registradas ainda.</p>
              ) : (
                <table className="log-table">
                  <thead>
                    <tr>
                      <th>Apelido</th>
                      <th>Data</th>
                      <th>Hora</th>
                      <th>Resultado</th>
                      <th>Pontos</th>
                    </tr>
                  </thead>
                  <tbody>
                    {log.map((r, i) => (
                      <tr key={i}>
                        <td>{r.nickname}</td>
                        <td>{r.date}</td>
                        <td>{r.time}</td>
                        <td>{r.result}</td>
                        <td>{r.score}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
              <button type="button" className="btn btn-ghost" onClick={copyLog}>
                <Copy size={16} /> {copied ? "Copiado!" : "Copiar Log"}
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="frame game-frame">
      <header className="hud">
        <div className="hud-left">
          <span className="hud-scene">
            CENA {scene.id} / {SCENES.length}
          </span>
          <span className="hud-place">{scene.place}</span>
        </div>
        <div className="hud-center">
          <div className="integrity-bar" role="status" aria-label={`Segurança digital: ${integrity}%`}>
            <div className="integrity-fill" style={{ width: `${integrity}%` }} />
          </div>
          <div className="hearts" aria-hidden="true">
            {[100, 60, 20].map((threshold) => (
              <Heart key={threshold} size={18} className={integrity >= threshold ? "heart-full" : "heart-empty"} />
            ))}
          </div>
        </div>
        <div className="hud-right">
          <span className={`hint-counter ${hints === 0 ? "hint-zero" : ""}`}>Dicas: {hints}/3</span>
          <button
            type="button"
            className="icon-btn"
            onClick={() => {
              setBigFont(!bigFont);
              sfxClick();
            }}
          >
            <Type size={16} />
            <span>{bigFont ? "A-" : "A+"}</span>
          </button>
          <button type="button" className="icon-btn" onClick={toggleMute}>
            {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
          </button>
        </div>
      </header>

      <div className={`stage ${stage === "cutscene" ? "stage-zoom" : ""}`}>
        <SceneArt
          id={scene.id}
          phase={stage}
          lineIndex={lineMeta.index}
          speaker={lineMeta.who}
          lineText={lineMeta.text}
        />
      </div>

      {stage === "cutscene" && (
        <div className="overlay">
          <Cutscene key={scene.id} scene={scene} onLineChange={handleLineChange} onDone={() => setStage("choices")} />
        </div>
      )}

      {stage === "choices" && (
        <div className="overlay">
          <h2 className="choices-title">{scene.title}</h2>
          <div className="choices">
            {scene.choices.map((c) => (
              <button key={c.key} type="button" className="choice" onClick={() => pick(c)}>
                <span className="choice-key">{c.key}</span>
                <span>{c.text}</span>
              </button>
            ))}
          </div>
          <div className="hint-zone">
            {hintOpen ? (
              <SpeechBubble who="Narrador (Dica)" side="right">
                <Lightbulb size={16} className="hint-icon" /> {scene.hint}
              </SpeechBubble>
            ) : (
              <button type="button" className="btn btn-hint" onClick={useHint} disabled={hints === 0}>
                <Lightbulb size={18} /> {hints === 0 ? "Sem dicas restantes" : "Pedir Dica"}
              </button>
            )}
          </div>
        </div>
      )}

      {stage === "feedback" && feedbackChoice && (
        <div className="overlay">
          <Feedback
            choice={feedbackChoice}
            scene={scene}
            survived={!feedbackChoice.correct && integrity > 0}
            onContinue={advance}
            onRetry={retryScene}
            onRestart={restart}
          />
        </div>
      )}
    </div>
  );
}
