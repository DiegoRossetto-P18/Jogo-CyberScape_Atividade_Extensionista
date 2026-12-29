import { useEffect, useState, type JSX } from "react";

const line = "#2f2c26";
const amber = "#c9a84c";

export interface SceneArtProps {
  id: number;
  phase?: "title" | "cutscene" | "choices" | "feedback" | "gameover" | "victory";
  lineIndex?: number;
  speaker?: string;
  lineText?: string;
}

function Frame({ label, children }: { label: string; children: JSX.Element }) {
  return (
    <svg viewBox="0 0 960 420" className="scene-svg" role="img" aria-label={label}>
      <defs>
        <radialGradient id="noirSpot" cx="50%" cy="45%" r="60%">
          <stop offset="0%" stopColor="#26221b" />
          <stop offset="100%" stopColor="#070707" />
        </radialGradient>
      </defs>
      <rect width="960" height="420" fill="url(#noirSpot)" />
      <rect
        x="28"
        y="18"
        width="904"
        height="384"
        rx="10"
        fill="none"
        stroke="rgba(201,168,76,0.22)"
        strokeWidth="1.5"
      />
      {children}
    </svg>
  );
}

function Scene1() {
  return (
    <Frame label="Balcão minimalista com três aparelhos">
      <g>
        <line x1="120" y1="310" x2="840" y2="310" stroke={line} strokeWidth="2.5" />
        {[0, 1, 2].map((i) => (
          <g key={i} transform={`translate(${250 + i * 185} 125)`}>
            <rect
              x="0"
              y="0"
              width="90"
              height="160"
              rx="14"
              fill="#101010"
              stroke={i === 0 ? amber : "#524c41"}
              strokeWidth="2"
            />
            <rect x="12" y="20" width="66" height="114" rx="6" fill="#1b1915" />
            <text x="45" y="192" textAnchor="middle" fill="#b8ae99" fontSize="13" fontFamily="Georgia, serif">
              {["NOVO", "USADO", "LOW"][i]}
            </text>
          </g>
        ))}
      </g>
    </Frame>
  );
}

function Scene2() {
  return (
    <Frame label="Sala escura com dispositivo recém-ligado">
      <g>
        <rect x="160" y="90" width="220" height="200" rx="6" fill="#0d0f13" stroke={line} strokeWidth="2" />
        <rect x="610" y="130" width="120" height="190" rx="18" fill="#111110" stroke={amber} strokeWidth="2" />
        <circle cx="670" cy="225" r="24" fill="none" stroke="rgba(201,168,76,0.55)" strokeWidth="2" />
        <line x1="120" y1="320" x2="840" y2="320" stroke={line} strokeWidth="2" />
      </g>
    </Frame>
  );
}

function Scene3() {
  return (
    <Frame label="Ecrã com aviso urgente de bloqueio">
      <g>
        <rect x="330" y="45" width="300" height="330" rx="26" fill="#0e0e0e" stroke={amber} strokeWidth="2" />
        <rect x="352" y="76" width="256" height="42" rx="6" fill="#461616" />
        <text x="480" y="103" textAnchor="middle" fill="#f2d9d9" fontSize="15" fontFamily="Georgia, serif">
          ALERTA DE CONTA
        </text>
        <line x1="356" y1="150" x2="604" y2="150" stroke={line} strokeWidth="2" />
        <line x1="356" y1="180" x2="560" y2="180" stroke={line} strokeWidth="2" />
        <rect x="366" y="225" width="228" height="44" rx="8" fill="rgba(201,168,76,0.16)" stroke={amber} strokeWidth="1.5" />
        <text x="480" y="253" textAnchor="middle" fill={amber} fontSize="14" fontFamily="Georgia, serif">
          VERIFICAR AGORA
        </text>
      </g>
    </Frame>
  );
}

function Scene4() {
  return (
    <Frame label="Monitor com oferta fora do comum">
      <g>
        <rect x="240" y="64" width="480" height="235" rx="12" fill="#0e0e0e" stroke={line} strokeWidth="2.5" />
        <rect x="262" y="84" width="436" height="176" fill="#141311" />
        <rect x="440" y="299" width="80" height="26" fill="#1d1b17" />
        <line x1="360" y1="325" x2="600" y2="325" stroke={line} strokeWidth="3" />
        <text x="480" y="162" textAnchor="middle" fill="#d45b5b" fontSize="26" fontFamily="Georgia, serif">
          -50% · PIX
        </text>
        <text x="480" y="198" textAnchor="middle" fill="#a89f8b" fontSize="14" fontFamily="Georgia, serif">
          domínio não oficial
        </text>
      </g>
    </Frame>
  );
}

function Scene5() {
  return (
    <Frame label="Chamada telefónica suspeita">
      <g>
        <circle cx="480" cy="205" r="110" fill="none" stroke="rgba(201,168,76,0.22)" strokeWidth="1.5" strokeDasharray="8 8" />
        <circle cx="480" cy="205" r="72" fill="none" stroke="rgba(201,168,76,0.45)" strokeWidth="1.5" />
        <rect x="415" y="175" width="130" height="60" rx="22" fill="#161212" stroke="#8f2424" strokeWidth="2" />
        <text x="480" y="212" textAnchor="middle" fill="#e8c8c8" fontSize="16" fontFamily="Georgia, serif">
          SUPORTE
        </text>
      </g>
    </Frame>
  );
}

function Scene6() {
  return (
    <Frame label="Rede 5G e Wi-Fi aberto">
      <g>
        <line x1="120" y1="330" x2="840" y2="330" stroke={line} strokeWidth="2" />
        <rect x="210" y="95" width="230" height="175" rx="14" fill="#121212" stroke={line} strokeWidth="2" />
        <text x="325" y="175" textAnchor="middle" fill="#c9a84c" fontSize="22" fontFamily="Georgia, serif">
          5G
        </text>
        <text x="325" y="208" textAnchor="middle" fill="#8b8579" fontSize="13" fontFamily="Georgia, serif">
          evitar Wi-Fi aberto
        </text>
        <rect x="520" y="125" width="230" height="120" rx="14" fill="#181212" stroke="#8f2424" strokeWidth="1.5" />
        <text x="635" y="192" textAnchor="middle" fill="#e0b2b2" fontSize="14" fontFamily="Georgia, serif">
          GRATIS_PRACA
        </text>
      </g>
    </Frame>
  );
}

function Scene7() {
  return (
    <Frame label="Mensagem de falso parente pedindo PIX">
      <g>
        <rect x="260" y="88" width="440" height="240" rx="12" fill="#111113" stroke={line} strokeWidth="2" />
        <text x="480" y="160" textAnchor="middle" fill={amber} fontSize="20" fontFamily="Georgia, serif">
          NOVO NÚMERO
        </text>
        <line x1="330" y1="196" x2="630" y2="196" stroke="rgba(143,36,36,0.65)" strokeWidth="2" />
        <text x="480" y="236" textAnchor="middle" fill="#c9b7b7" fontSize="14" fontFamily="Georgia, serif">
          PIX URGENTE
        </text>
      </g>
    </Frame>
  );
}

function Scene8() {
  return (
    <Frame label="Fatura com código adulterado">
      <g>
        <rect x="315" y="68" width="330" height="275" rx="8" fill="#141311" stroke={line} strokeWidth="2" />
        <rect x="360" y="112" width="110" height="110" fill="none" stroke="#6c665a" strokeWidth="2" strokeDasharray="6 4" />
        <rect x="505" y="148" width="105" height="105" fill="#1c1414" stroke="#8f2424" strokeWidth="2" />
        <text x="557" y="206" textAnchor="middle" fill="#e08a8a" fontSize="14" fontFamily="Georgia, serif">
          QR ALTERADO
        </text>
      </g>
    </Frame>
  );
}

function Scene9() {
  return (
    <Frame label="Proposta de emprego com pedido de dados">
      <g>
        <rect x="260" y="88" width="440" height="240" rx="12" fill="#111113" stroke={line} strokeWidth="2" />
        <text x="480" y="160" textAnchor="middle" fill={amber} fontSize="20" fontFamily="Georgia, serif">
          VAGA REMOTA
        </text>
        <line x1="330" y1="196" x2="630" y2="196" stroke="rgba(143,36,36,0.65)" strokeWidth="2" />
        <text x="480" y="236" textAnchor="middle" fill="#c9b7b7" fontSize="14" fontFamily="Georgia, serif">
          RG · CPF · SELFIE
        </text>
      </g>
    </Frame>
  );
}

const SCENE_ART: Record<number, () => JSX.Element> = {
  1: Scene1,
  2: Scene2,
  3: Scene3,
  4: Scene4,
  5: Scene5,
  6: Scene6,
  7: Scene7,
  8: Scene8,
  9: Scene9,
};

function resolveSceneImage({
  id,
  phase = "cutscene",
  lineIndex = 0,
  lineText = "",
}: SceneArtProps): string | null {
  const txt = lineText.toLowerCase();

  switch (id) {
    case 1:
      return "/cenas/cena1-1.jpg";

    case 2:
      if (phase === "choices" || phase === "feedback") {
        return "/cenas/cena2-escudo.jpg";
      }
      if (
        txt.includes("duas etapas") ||
        txt.includes("2fa") ||
        txt.includes("senha") ||
        txt.includes("segurança")
      ) {
        return "/cenas/cena2-escudo.jpg";
      }
      return "/cenas/cena2-1 (2).jpg";

    case 3:
      if (phase === "choices" || phase === "feedback") {
        return "/cenas/cena3-3.jpg";
      }
      if (
        txt.includes("bloqueada") ||
        txt.includes("urgente") ||
        txt.includes("link") ||
        txt.includes("anexo") ||
        txt.includes(".zip")
      ) {
        return "/cenas/cena3-3.jpg";
      }
      if (lineIndex >= 1 || txt.includes("meu deus") || txt.includes("pressa")) {
        return "/cenas/cena3-2.jpg";
      }
      return "/cenas/cena3-1.jpg";

    case 4:
      return "/cenas/cena4-1.jpg";

    case 5:
      return "/cenas/cena5-1.jpg";

    case 6:
      return "/cenas/cena6-1.jpg";

    case 7:
      return "/cenas/cena6-msg.jpg";

    case 8:
      if (phase === "choices" || phase === "feedback") {
        return "/cenas/cena7-2.jpg";
      }
      if (
        txt.includes("qr") ||
        txt.includes("colado") ||
        txt.includes("código") ||
        txt.includes("boleto")
      ) {
        return "/cenas/cena7-2.jpg";
      }
      return "/cenas/cena7-1.jpg";

    case 9:
      return null; // cai no Scene9 SVG até você adicionar cena9-1.jpg

    default:
      return null;
  }
}

export function SceneArt(props: SceneArtProps) {
  const { id } = props;
  const src = resolveSceneImage(props);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const Art = SCENE_ART[id] ?? Scene1;

  useEffect(() => {
    setFailedSrc(null);
  }, [src]);

  if (!src || failedSrc === src) {
    return <Art />;
  }

  return (
    <img
      src={src}
      alt={`Cena ${id}`}
      className="scene-svg scene-img"
      onError={() => setFailedSrc(src)}
    />
  );
}