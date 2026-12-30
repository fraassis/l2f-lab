import React from 'react';
import { BADGES, CHAPTERS } from '../data/story';
import { ChapterProgress, Explorer, JournalEntry } from '../types';

interface ParentDashboardProps {
  explorer: Explorer;
  progress: ChapterProgress[];
  journal: JournalEntry[];
  unlockedBadges: string[];
  cloudMode: boolean;
}

export const ParentDashboard: React.FC<ParentDashboardProps> = ({
  explorer,
  progress,
  journal,
  unlockedBadges,
  cloudMode,
}) => {
  const completedCount = progress.filter((p) => p.completed).length;
  const firstTryCount = progress.filter((p) => p.completed && p.first_try).length;

  return (
    <div className="parent-panel">
      <div className="section-head">
        <div>
          <p className="eyebrow">VISÃO DE ACOMPANHAMENTO · PAI &amp; FILHO</p>
          <h2 className="section-title">Evolução de {explorer.name}</h2>
        </div>
        <span className={`sync-pill ${cloudMode ? 'is-cloud' : ''}`}>
          {cloudMode ? '● NUVEM SUPABASE ATIVA' : '○ MODO LOCAL (SEM LOGIN)'}
        </span>
      </div>

      <div className="stats-4">
        <div className="stat-box">
          <span className="stat-label">Estrelas (XP)</span>
          <strong className="stat-value">{explorer.xp} ★</strong>
        </div>
        <div className="stat-box">
          <span className="stat-label">Capítulos Concluídos</span>
          <strong className="stat-value">{completedCount} / {CHAPTERS.length}</strong>
        </div>
        <div className="stat-box">
          <span className="stat-label">Acertos de 1ª</span>
          <strong className="stat-value">{firstTryCount}</strong>
        </div>
        <div className="stat-box">
          <span className="stat-label">Medalhas</span>
          <strong className="stat-value">{unlockedBadges.length} / {BADGES.length}</strong>
        </div>
      </div>

      <h3 className="sub-title">Desempenho por Conceito</h3>
      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Capítulo</th>
              <th>Conceito</th>
              <th>Status</th>
              <th>Tentativas</th>
              <th>De 1ª?</th>
            </tr>
          </thead>
          <tbody>
            {CHAPTERS.map((ch) => {
              const p = progress.find((item) => item.chapter_key === ch.key);
              return (
                <tr key={ch.key}>
                  <td>{ch.title}</td>
                  <td>{ch.concept}</td>
                  <td>{p?.completed ? '✅ Concluído' : '⏳ Pendente'}</td>
                  <td className="mono">{p ? p.attempts : 0}</td>
                  <td>{p?.completed ? (p.first_try ? 'Sim ⭐' : 'Com treino') : '—'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <h3 className="sub-title" style={{ marginTop: 28 }}>Nossa História (Diário de Bordo)</h3>
      {journal.length === 0 ? (
        <p className="muted-hint">
          Ainda não há capítulos registrados no diário. Concluam o Cap. 1 para escrever o primeiro trecho juntos!
        </p>
      ) : (
        <div className="journal-timeline">
          {journal.map((entry) => {
            const ch = CHAPTERS.find((c) => c.key === entry.chapter_key);
            return (
              <article key={entry.id} className="journal-card">
                <div className="journal-head">
                  <span className="mono-tag">{ch?.title || entry.chapter_key}</span>
                  <span className="muted-hint">
                    {new Date(entry.created_at).toLocaleDateString('pt-BR')}
                  </span>
                </div>
                <p className="journal-choice">📖 {entry.story_choice}</p>
                <p className="journal-note">“{entry.note}”</p>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
