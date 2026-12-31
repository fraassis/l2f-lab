# L²F / Lab — Regras de Engenharia do Jogo

- **Engine e Versão Fixada:** `Phaser 3.88.2` com `React 19` + `Vite` + `TypeScript`. Não misturar APIs do Phaser 4.
- **Resolução Nativa:** Mundo em `48×48` px por tile (`TILE_SIZE = 48`), canvas `960×576`, `setZoom(1.0)`, `pixelArt: false`, `antialias: true`. Nunca usar zoom artificial em tiles `16×16`.
- **Idioma e Pedagogia:** 100% Português BR para criança de 7 anos e pai. Todo termo técnico em inglês (`Save Point`, `Loops`, `Debug`, `Mouse`, `Pixels`) deve vir acompanhado de explicação simples.
- **Separação de Lógica:** Regras de progressão, portões, sub-quests e níveis ficam em módulos TypeScript puros (`src/game/episodeEngine.ts`), testáveis sem DOM/Phaser.
- **Contrato Visual:** Toda customização e troca de estilo do personagem (`pixel_hd` → `illustrated_hd`) deve passar por `src/game/characterAdapter.ts` sem acoplar física ou Supabase.
- **Co-op & Segurança:** Supabase Realtime (`l2f-coop:<SALA>`) com throttle de posição (~8 msgs/s) para movimento e estado oficial persistido no Postgres com RLS (`auth.uid() = user_id`).
