import React, { useState } from 'react';
import { ChapterDef } from '../data/story';

interface StoryJournalModalProps {
  chapter: ChapterDef;
  explorerName: string;
  onSave: (storyChoice: string, note: string) => void;
  onClose: () => void;
}

export const StoryJournalModal: React.FC<StoryJournalModalProps> = ({
  chapter,
  explorerName,
  onSave,
  onClose,
}) => {
  const [choice, setChoice] = useState(chapter.storyChoices[0]);
  const [note, setNote] = useState('');

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const finalNote = note.trim() || `${explorerName} completou ${chapter.title} com sucesso!`;
    onSave(choice, finalNote);
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Construir História Juntos">
      <div className="modal-card">
        <p className="eyebrow">MOMENTO PAI &amp; CRIANÇA · DIÁRIO DA AVENTURA</p>
        <h2 className="modal-title">Capítulo Concluído! O que acontece agora?</h2>
        <p className="modal-sub">
          Escolham juntos o próximo passo da história de <strong>{explorerName}</strong> para salvar no diário:
        </p>

        <form onSubmit={handleSubmit}>
          <div className="choice-list">
            {chapter.storyChoices.map((c) => (
              <button
                key={c}
                type="button"
                className={`choice-btn ${choice === c ? 'is-selected' : ''}`}
                onClick={() => setChoice(c)}
              >
                {c}
              </button>
            ))}
          </div>

          <label className="field-label" htmlFor="journal-note">
            Anotação da dupla (opcional — o que aprenderam ou inventaram hoje):
          </label>
          <textarea
            id="journal-note"
            className="field-input"
            rows={3}
            maxLength={400}
            placeholder="Ex.: Hoje descobrimos que 0101 é o número 5 e o robô desviou do muro!"
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />

          <div className="action-row" style={{ marginTop: 16 }}>
            <button type="submit" className="btn btn-primary">
              Salvar na História 📖
            </button>
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Pular por enquanto
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
