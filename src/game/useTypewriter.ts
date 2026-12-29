import { useEffect, useRef, useState } from "react";
import { sfxType } from "./audio";

/** Digita o texto letra por letra, com som opcional de máquina de escrever. */
export function useTypewriter(text: string, speed = 28, sound = true) {
  const [shown, setShown] = useState("");
  const [done, setDone] = useState(false);
  const iRef = useRef(0);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    setShown("");
    setDone(false);
    iRef.current = 0;
    if (timerRef.current) window.clearInterval(timerRef.current);
    timerRef.current = window.setInterval(() => {
      iRef.current += 1;
      setShown(text.slice(0, iRef.current));
      if (sound && iRef.current % 2 === 0) sfxType();
      if (iRef.current >= text.length) {
        if (timerRef.current) window.clearInterval(timerRef.current);
        setDone(true);
      }
    }, speed);
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, [text, speed, sound]);

  const skip = () => {
    if (timerRef.current) window.clearInterval(timerRef.current);
    setShown(text);
    setDone(true);
  };

  return { shown, done, skip };
}
