import React, { useEffect, useState } from 'react';
import { playTone } from '../lib/sound';

interface RpgDialogBoxProps {
  speaker: string;
  portrait: string;
  text: string;
  soundOn: boolean;
  onClose: () => void;
  actionLabel?: string;
  onAction?: () => void;
}

export const RpgDialogBox: React.FC<RpgDialogBoxProps> = ({
  speaker,
  portrait,
  text,
  soundOn,
  onClose,
  actionLabel,
  onAction,
}) => {
  const [shown, setShown] = useState(0);

  useEffect(() => {
    setShown(0);
    const timer = window.setInterval(() => {
      setShown((prev) => {
        if (prev >= text.length) {
          window.clearInterval(timer);
          return prev;
        }
        if (prev % 3 === 0) playTone(480, 20, soundOn);
        return prev + 1;
      });
    }, 22);
    return () => {
      window.clearInterval(timer);
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [text, soundOn]);

  function speakText() {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'pt-BR';
    utter.rate = 1.0;
    window.speechSynthesis.speak(utter);
  }

  const finished = shown >= text.length;

  return (
    <div className="rpg-dialog" role="dialog" aria-label={`Diálogo de ${speaker}`}>
      <div className="rpg-portrait">{portrait}</div>
      <div className="rpg-dialog-body">
        <div className="rpg-speaker">{speaker}</div>
        <p className="rpg-text">{text.slice(0, shown)}</p>
        <div className="rpg-dialog-actions">
          {'speechSynthesis' in window && (
            <button type="button" className="btn btn-secondary" onClick={speakText}>
              🗣️ Ouvir
            </button>
          )}
          {!finished ? (
            <button type="button" className="btn btn-secondary" onClick={() => setShown(text.length)}>
              Completar Texto
            </button>
          ) : (
            <>
              {actionLabel && onAction && (
                <button type="button" className="btn btn-primary" onClick={onAction}>
                  {actionLabel}
                </button>
              )}
              <button type="button" className="btn btn-secondary" onClick={onClose}>
                Fechar [ESC]
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
