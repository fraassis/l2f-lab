import React, { useEffect, useState } from 'react';
import { Session } from '@supabase/supabase-js';
import { ANIMALS, BADGES, CHAPTERS, ChapterDef, getLevelInfo } from './data/story';
import { DEFAULT_AVATAR } from './game/avatarPainter';
import { hasSupabaseConfig, supabase } from './lib/supabase';
import { AnimalType, ChapterProgress, Explorer, JournalEntry } from './types';
import { RpgGameView } from './components/RpgGameView';
import { AvatarCreator } from './components/AvatarCreator';
import { RobotGame } from './components/RobotGame';
import { BinaryBridge } from './components/BinaryBridge';
import { LogicMaze } from './components/LogicMaze';
import { PixelFactory } from './components/PixelFactory';
import { DebugHuntGame } from './components/DebugHuntGame';
import { LoopMillGame } from './components/LoopMillGame';
import { LogicGatesGame } from './components/LogicGatesGame';
import { BossDebugGame } from './components/BossDebugGame';
import { StoryJournalModal } from './components/StoryJournalModal';
import { ParentDashboard } from './components/ParentDashboard';

const LOCAL_KEY = 'l2f-lab-local-save-v2';

const DEFAULT_EXPLORER: Explorer = {
  id: 'local-explorer',
  name: 'Explorador',
  robot_name: 'Totó-Bot',
  robot_color: '#38BDF8',
  animal_type: 'dog',
  origin_biome: 'quintal_engrenagens',
  avatar_config: DEFAULT_AVATAR,
  xp: 0,
  current_chapter: 1,
};

type ViewTab = 'adventure' | 'parent' | 'profile';

export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [localMode, setLocalMode] = useState(false);
  const [loadingAuth, setLoadingAuth] = useState(true);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authMsg, setAuthMsg] = useState<string | null>(null);

  const [explorer, setExplorer] = useState<Explorer>(DEFAULT_EXPLORER);
  const [progress, setProgress] = useState<ChapterProgress[]>([]);
  const [journal, setJournal] = useState<JournalEntry[]>([]);
  const [badges, setBadges] = useState<string[]>([]);
  const [collectedSubs, setCollectedSubs] = useState<string[]>([]);

  const [activeChapterIdx, setActiveChapterIdx] = useState<number | null>(null);
  const [view, setView] = useState<ViewTab>('adventure');
  const [journalModalChapter, setJournalModalChapter] = useState<ChapterDef | null>(null);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [soundOn, setSoundOn] = useState(true);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    if (!supabase) {
      setLoadingAuth(false);
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoadingAuth(false);
      if (data.session) {
        loadCloudData(data.session.user.id);
      }
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      if (nextSession) {
        setLocalMode(false);
        loadCloudData(nextSession.user.id);
      }
    });

    return () => {
      sub.subscription.unsubscribe();
    };
  }, []);

  function loadLocalData() {
    try {
      const raw = localStorage.getItem(LOCAL_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed.explorer) setExplorer({ ...DEFAULT_EXPLORER, ...parsed.explorer });
        if (Array.isArray(parsed.progress)) setProgress(parsed.progress);
        if (Array.isArray(parsed.journal)) setJournal(parsed.journal);
        if (Array.isArray(parsed.badges)) setBadges(parsed.badges);
        if (Array.isArray(parsed.collectedSubs)) setCollectedSubs(parsed.collectedSubs);
      }
    } catch {
      // ignore
    }
  }

  function saveLocalData(
    nextExplorer: Explorer,
    nextProgress: ChapterProgress[],
    nextJournal: JournalEntry[],
    nextBadges: string[],
    nextSubs: string[] = collectedSubs
  ) {
    try {
      localStorage.setItem(
        LOCAL_KEY,
        JSON.stringify({
          explorer: nextExplorer,
          progress: nextProgress,
          journal: nextJournal,
          badges: nextBadges,
          collectedSubs: nextSubs,
        })
      );
    } catch {
      // ignore
    }
  }

  async function loadCloudData(userId: string) {
    if (!supabase) return;

    const { data: existing } = await supabase
      .from('explorers')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: true })
      .limit(1);

    let currentExp: Explorer | null = existing?.[0] ?? null;

    if (!currentExp) {
      const { data: created } = await supabase
        .from('explorers')
        .insert({
          user_id: userId,
          name: DEFAULT_EXPLORER.name,
          robot_name: DEFAULT_EXPLORER.robot_name,
          robot_color: DEFAULT_EXPLORER.robot_color,
          animal_type: DEFAULT_EXPLORER.animal_type,
          origin_biome: DEFAULT_EXPLORER.origin_biome,
          avatar_config: DEFAULT_EXPLORER.avatar_config,
          xp: 0,
          current_chapter: 1,
        })
        .select()
        .single();
      currentExp = created ?? DEFAULT_EXPLORER;
    }

    if (currentExp) {
      setExplorer({ ...DEFAULT_EXPLORER, ...currentExp });

      const [{ data: progData }, { data: jourData }, { data: badgeData }] = await Promise.all([
        supabase.from('chapter_progress').select('*').eq('explorer_id', currentExp.id),
        supabase
          .from('journal_entries')
          .select('*')
          .eq('explorer_id', currentExp.id)
          .order('created_at', { ascending: false }),
        supabase.from('explorer_badges').select('badge_key').eq('explorer_id', currentExp.id),
      ]);

      setProgress((progData as ChapterProgress[]) ?? []);
      setJournal((jourData as JournalEntry[]) ?? []);
      setBadges((badgeData ?? []).map((b: { badge_key: string }) => b.badge_key));
      setCollectedSubs(
        ((progData as ChapterProgress[]) ?? [])
          .filter((p) => p.mission_key.startsWith('sub_') && p.completed)
          .map((p) => p.mission_key)
      );
    }
  }

  async function handleCollectSubItem(subKey: string, xp: number) {
    if (collectedSubs.includes(subKey)) return;
    const nextSubs = [...collectedSubs, subKey];
    const nextExplorer = { ...explorer, xp: explorer.xp + xp };
    setCollectedSubs(nextSubs);
    setExplorer(nextExplorer);

    if (session && supabase) {
      await Promise.all([
        supabase.from('explorers').update({ xp: nextExplorer.xp, updated_at: new Date().toISOString() }).eq('id', explorer.id),
        supabase.from('chapter_progress').upsert(
          {
            user_id: session.user.id,
            explorer_id: explorer.id,
            chapter_key: 'sub_quests',
            mission_key: subKey,
            completed: true,
            attempts: 1,
            first_try: true,
            xp_earned: xp,
            completed_at: new Date().toISOString(),
          },
          { onConflict: 'explorer_id,mission_key' }
        ),
      ]);
    } else {
      saveLocalData(nextExplorer, progress, journal, badges, nextSubs);
    }
  }

  async function handleAuth(mode: 'signin' | 'signup', e: React.FormEvent) {
    e.preventDefault();
    if (!supabase) return;
    setAuthMsg(null);

    if (mode === 'signup') {
      const { data, error } = await supabase.auth.signUp({ email, password });
      if (error) {
        setAuthMsg(error.message);
        return;
      }
      if (!data.session) {
        setAuthMsg('Conta criada! Verifique seu e-mail para confirmar e entrar.');
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        setAuthMsg(error.message);
      }
    }
  }

  async function unlockBadge(badgeKey: string, expId: string) {
    if (badges.includes(badgeKey)) return badges;
    const nextBadges = [...badges, badgeKey];
    setBadges(nextBadges);

    if (session && supabase) {
      await supabase.from('explorer_badges').upsert(
        {
          user_id: session.user.id,
          explorer_id: expId,
          badge_key: badgeKey,
        },
        { onConflict: 'explorer_id,badge_key' }
      );
    }
    return nextBadges;
  }

  async function handleChapterComplete(chapter: ChapterDef, attempts: number) {
    const existing = progress.find((p) => p.chapter_key === chapter.key);
    const alreadyCompleted = Boolean(existing?.completed);
    const xpGain = alreadyCompleted ? 0 : chapter.xpReward;
    const firstTry = attempts <= 1;

    const updatedRecord: ChapterProgress = {
      chapter_key: chapter.key,
      mission_key: chapter.key,
      completed: true,
      attempts: (existing?.attempts ?? 0) + attempts,
      first_try: alreadyCompleted ? Boolean(existing?.first_try) : firstTry,
      xp_earned: alreadyCompleted ? (existing?.xp_earned ?? chapter.xpReward) : chapter.xpReward,
      completed_at: new Date().toISOString(),
    };

    const nextProgress = [
      ...progress.filter((p) => p.chapter_key !== chapter.key),
      updatedRecord,
    ];
    const nextExplorer: Explorer = {
      ...explorer,
      xp: explorer.xp + xpGain,
      current_chapter: Math.max(explorer.current_chapter, Math.min(CHAPTERS.length, chapter.number + 1)),
    };

    setProgress(nextProgress);
    setExplorer(nextExplorer);

    const nextBadges = await unlockBadge(chapter.key, explorer.id);

    if (session && supabase) {
      await Promise.all([
        supabase.from('explorers').update({
          xp: nextExplorer.xp,
          current_chapter: nextExplorer.current_chapter,
          updated_at: new Date().toISOString(),
        }).eq('id', explorer.id),
        supabase.from('chapter_progress').upsert(
          {
            user_id: session.user.id,
            explorer_id: explorer.id,
            chapter_key: chapter.key,
            mission_key: chapter.key,
            completed: true,
            attempts: updatedRecord.attempts,
            first_try: updatedRecord.first_try,
            xp_earned: updatedRecord.xp_earned,
            completed_at: updatedRecord.completed_at,
          },
          { onConflict: 'explorer_id,mission_key' }
        ),
      ]);
    } else {
      saveLocalData(nextExplorer, nextProgress, journal, nextBadges);
    }

    setActiveChapterIdx(null);
    setJournalModalChapter(chapter);
  }

  async function handleSaveJournal(storyChoice: string, note: string) {
    if (!journalModalChapter) return;
    const entry: JournalEntry = {
      id: crypto.randomUUID(),
      chapter_key: journalModalChapter.key,
      story_choice: storyChoice,
      note,
      created_at: new Date().toISOString(),
    };

    const nextJournal = [entry, ...journal];
    setJournal(nextJournal);
    const nextBadges = await unlockBadge('story_teller', explorer.id);

    if (session && supabase) {
      await supabase.from('journal_entries').insert({
        user_id: session.user.id,
        explorer_id: explorer.id,
        chapter_key: journalModalChapter.key,
        story_choice: storyChoice,
        note,
      });
    } else {
      saveLocalData(explorer, progress, nextJournal, nextBadges);
    }

    setJournalModalChapter(null);
  }

  function selectAnimal(type: AnimalType) {
    const def = ANIMALS.find((a) => a.type === type) ?? ANIMALS[0];
    setExplorer((prev) => ({
      ...prev,
      animal_type: def.type,
      origin_biome: def.biomeKey,
      robot_name: def.defaultRobotName,
    }));
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    if (session && supabase) {
      await supabase
        .from('explorers')
        .update({
          name: explorer.name,
          robot_name: explorer.robot_name,
          robot_color: explorer.robot_color,
          animal_type: explorer.animal_type,
          origin_biome: explorer.origin_biome,
          avatar_config: explorer.avatar_config,
          updated_at: new Date().toISOString(),
        })
        .eq('id', explorer.id);
    } else {
      saveLocalData(explorer, progress, journal, badges);
    }
    setView('adventure');
  }

  const animalDef = ANIMALS.find((a) => a.type === explorer.animal_type) ?? ANIMALS[0];
  const completedKeys = progress.filter((p) => p.completed).map((p) => p.chapter_key);
  const levelInfo = getLevelInfo(explorer.xp);
  const pct = Math.min(100, Math.round((explorer.xp / 400) * 100));
  const activeChapter = activeChapterIdx !== null ? CHAPTERS[activeChapterIdx] : null;

  if (loadingAuth) {
    return (
      <div className="container main-wrap">
        <p className="eyebrow">CARREGANDO L²F / LAB...</p>
      </div>
    );
  }

  if (!session && !localMode) {
    return (
      <div className="container main-wrap">
        <div className="auth-card">
          <p className="eyebrow">L²F / LAB · AVENTURA PAI &amp; CRIANÇA</p>
          <h1 style={{ margin: '0 0 10px' }}>Entrar na Oficina 2D</h1>
          <p className="muted-hint" style={{ marginBottom: 18 }}>
            Entre com sua conta para sincronizar o animal robótico e a história entre celular, tablet e notebook.
          </p>

          {hasSupabaseConfig && (
            <form onSubmit={(e) => handleAuth('signin', e)}>
              <label className="field-label" htmlFor="auth-email">E-mail do Pai / Responsável</label>
              <input
                id="auth-email"
                name="email"
                type="email"
                autoComplete="email"
                className="field-input"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="voce@exemplo.com"
              />

              <label className="field-label" htmlFor="auth-pass">Senha</label>
              <input
                id="auth-pass"
                name="password"
                type="password"
                autoComplete="current-password"
                className="field-input"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mínimo 6 caracteres"
              />

              {authMsg && <div className="feedback-banner">{authMsg}</div>}

              <div className="action-row" style={{ marginTop: 16 }}>
                <button type="submit" className="btn btn-primary">Entrar</button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={(e) => handleAuth('signup', e)}
                >
                  Criar Conta
                </button>
              </div>
            </form>
          )}

          <div style={{ marginTop: 22, paddingTop: 16, borderTop: '1px solid var(--border-subtle)', textAlign: 'center' }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                loadLocalData();
                setLocalMode(true);
              }}
            >
              Jogar Agora (Modo Local sem Login) &rarr;
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <header className="topbar">
        <div className="container topbar-inner">
          <div className="brand">
            <svg width="24" height="18" viewBox="0 0 24 18" fill="none" aria-hidden="true">
              <rect x="9" y="1.5" width="13" height="3.5" fill="currentColor" />
              <rect x="2" y="7.25" width="16" height="3.5" fill="#38BDF8" />
              <rect x="2" y="13" width="10" height="3.5" fill="#22C55E" />
            </svg>
            <span>L²F / LAB</span>
          </div>

          <div className="nav-group">
            <button
              type="button"
              className={`tab-pill ${view === 'adventure' ? 'is-active' : ''}`}
              onClick={() => { setView('adventure'); setActiveChapterIdx(null); }}
            >
              🗺️ Mundo 2D
            </button>
            <button
              type="button"
              className={`tab-pill ${view === 'parent' ? 'is-active' : ''}`}
              onClick={() => setView('parent')}
            >
              📖 Diário &amp; Pai
            </button>
            <button
              type="button"
              className={`tab-pill ${view === 'profile' ? 'is-active' : ''}`}
              onClick={() => setView('profile')}
            >
              🎭 Avatar &amp; {animalDef.icon}
            </button>
            <button type="button" className="btn" onClick={() => setSoundOn((s) => !s)}>
              {soundOn ? '🔊' : '🔇'}
            </button>
            <button type="button" className="btn" onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}>
              {theme === 'dark' ? '☀️' : '🌙'}
            </button>
            {session && supabase && (
              <button type="button" className="btn" onClick={() => supabase?.auth.signOut()}>
                Sair
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="container main-wrap">
        <section className="hud-bar" aria-label="Painel do Explorador">
          <div className="hud-cell">
            <span className="hud-label">Dupla</span>
            <span className="hud-value">{explorer.name} + {animalDef.icon} {explorer.robot_name}</span>
          </div>
          <div className="hud-cell">
            <span className="hud-label">Patente</span>
            <span className="hud-value">{levelInfo.label}</span>
          </div>
          <div className="hud-cell">
            <span className="hud-label">Estrelas &amp; Peças</span>
            <span className="hud-value">{explorer.xp} ★ · {completedKeys.length}/4</span>
          </div>
          <div className="hud-cell">
            <span className="hud-label">Nuvem</span>
            <span className="hud-value">{session ? '☁️ Supabase' : '💾 Local'}</span>
          </div>
        </section>

        <div className="xp-track">
          <div className="xp-fill" style={{ width: `${pct}%`, backgroundColor: explorer.robot_color }} />
        </div>

        {view === 'adventure' && (
          <>
            {!activeChapter ? (
              <RpgGameView
                explorerName={explorer.name}
                xp={explorer.xp}
                animal={animalDef}
                robotName={explorer.robot_name}
                robotColor={explorer.robot_color}
                avatar={explorer.avatar_config}
                completedKeys={completedKeys}
                collectedSubs={collectedSubs}
                soundOn={soundOn}
                onSelectChapter={(ch) => setActiveChapterIdx(ch.number - 1)}
                onCollectSubItem={handleCollectSubItem}
                onSavePoint={() => {
                  if (!session) saveLocalData(explorer, progress, journal, badges);
                }}
              />
            ) : (
              <section className="stage-panel">
                <div className="world-header">
                  <div>
                    <p className="eyebrow">{activeChapter.concept}</p>
                    <h1 style={{ margin: 0, fontSize: '1.45rem' }}>{activeChapter.title}</h1>
                  </div>
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => setActiveChapterIdx(null)}
                  >
                    &larr; Voltar ao Mapa 2D
                  </button>
                </div>

                <div className="story-banner">{activeChapter.storyIntro}</div>

                {activeChapter.key === 'cap1_robo' && (
                  <RobotGame
                    robotName={explorer.robot_name}
                    robotColor={explorer.robot_color}
                    soundOn={soundOn}
                    onComplete={(att) => handleChapterComplete(activeChapter, att)}
                  />
                )}
                {activeChapter.key === 'cap2_binario' && (
                  <BinaryBridge
                    soundOn={soundOn}
                    onComplete={(att) => handleChapterComplete(activeChapter, att)}
                  />
                )}
                {activeChapter.key === 'cap3_logica' && (
                  <LogicMaze
                    soundOn={soundOn}
                    onComplete={(att) => handleChapterComplete(activeChapter, att)}
                  />
                )}
                {activeChapter.key === 'cap4_pixels' && (
                  <PixelFactory
                    robotColor={explorer.robot_color}
                    soundOn={soundOn}
                    onComplete={(att) => handleChapterComplete(activeChapter, att)}
                  />
                )}
                {activeChapter.key === 'cap5_debug' && (
                  <DebugHuntGame
                    robotName={explorer.robot_name}
                    soundOn={soundOn}
                    onComplete={(att) => handleChapterComplete(activeChapter, att)}
                  />
                )}
                {activeChapter.key === 'cap6_loops' && (
                  <LoopMillGame
                    robotName={explorer.robot_name}
                    soundOn={soundOn}
                    onComplete={(att) => handleChapterComplete(activeChapter, att)}
                  />
                )}
                {activeChapter.key === 'cap7_coop_gate' && (
                  <LogicGatesGame
                    robotName={explorer.robot_name}
                    soundOn={soundOn}
                    onComplete={(att) => handleChapterComplete(activeChapter, att)}
                  />
                )}
                {activeChapter.key === 'cap8_boss_bug' && (
                  <BossDebugGame
                    robotName={explorer.robot_name}
                    soundOn={soundOn}
                    onComplete={(att) => handleChapterComplete(activeChapter, att)}
                  />
                )}
              </section>
            )}

            <section className="badges-row" aria-label="Medalhas">
              {BADGES.map((b) => {
                const unlocked = badges.includes(b.key);
                return (
                  <div key={b.key} className={`badge-box ${unlocked ? 'is-unlocked' : ''}`}>
                    <span style={{ fontSize: '1.6rem' }}>{b.icon}</span>
                    <div>
                      <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', fontWeight: 600 }}>
                        {b.title}
                      </div>
                      <div className="muted-hint" style={{ fontSize: '0.72rem' }}>{b.description}</div>
                    </div>
                  </div>
                );
              })}
            </section>
          </>
        )}

        {view === 'parent' && (
          <ParentDashboard
            explorer={explorer}
            progress={progress}
            journal={journal}
            unlockedBadges={badges}
            cloudMode={Boolean(session)}
          />
        )}

        {view === 'profile' && (
          <AvatarCreator
            name={explorer.name}
            robotName={explorer.robot_name}
            robotColor={explorer.robot_color}
            animalType={explorer.animal_type}
            avatar={explorer.avatar_config}
            onNameChange={(v) => setExplorer({ ...explorer, name: v })}
            onRobotNameChange={(v) => setExplorer({ ...explorer, robot_name: v })}
            onRobotColorChange={(v) => setExplorer({ ...explorer, robot_color: v })}
            onAnimalChange={selectAnimal}
            onAvatarChange={(next) => setExplorer({ ...explorer, avatar_config: next })}
            onSave={handleSaveProfile}
          />
        )}
      </main>

      {journalModalChapter && (
        <StoryJournalModal
          chapter={journalModalChapter}
          explorerName={explorer.name}
          onSave={handleSaveJournal}
          onClose={() => setJournalModalChapter(null)}
        />
      )}
    </>
  );
}
