/** Balão de fala estilo quadrinhos, com ponteiro direcionado ao personagem. */
export function SpeechBubble({
  who,
  side,
  children,
  danger,
}: {
  who: string;
  side: "left" | "right";
  children: React.ReactNode;
  danger?: boolean;
}) {
  return (
    <div
      className={`speech-bubble ${side === "left" ? "sb-left" : "sb-right"} ${danger ? "sb-danger" : ""}`}
      role="dialog"
      aria-label={`${who} fala: ${typeof children === "string" ? children : ""}`}
    >
      <span className="sb-who">{who}</span>
      <span className="sb-text">{children}</span>
      {side === "left" ? (
        <span className="sb-tail sb-tail-left" aria-hidden="true" />
      ) : (
        <span className="sb-tail sb-tail-right" aria-hidden="true" />
      )}
    </div>
  );
}
