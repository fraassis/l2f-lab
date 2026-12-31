import { AnimalType, BadgeDef } from '../types';

export interface AnimalDef {
  type: AnimalType;
  icon: string;
  label: string;
  defaultRobotName: string;
  biomeKey: string;
  biomeName: string;
  groundColor: string;
  accentTerrain: string;
  startStory: string;
}

export interface SubItemDef {
  key: string;
  icon: string;
  name: string;
  xp: number;
  fact: string;
}

export const PRELUDE_STORY =
  'Vocês descobriram uma antiga Oficina Mecânica cheia de sucatas de robôs. Entre engrenagens e fios soltos, um pequeno robô especial ainda pisca uma luz fraca — ele pode voltar à vida com a ajuda da dupla!';

export const SUB_ITEMS: SubItemDef[] = [
  {
    key: 'sub_gear',
    icon: '⚙️',
    name: 'Engrenagem de Bronze',
    xp: 25,
    fact: 'Engrenagens transmitem força e movimento para os braços e patas de um robô!',
  },
  {
    key: 'sub_cable',
    icon: '🔌',
    name: 'Cabo de Cobre',
    xp: 25,
    fact: 'Fios de cobre levam eletricidade e sinais digitais de um ponto ao outro.',
  },
  {
    key: 'sub_bolt',
    icon: '🔩',
    name: 'Parafuso de Titânio',
    xp: 25,
    fact: 'Parafusos prendem as peças firmes para o robô não desmontar quando anda!',
  },
  {
    key: 'sub_disk',
    icon: '💾',
    name: 'Disquete Antigo',
    xp: 25,
    fact: 'Antes dos pendrives e da nuvem, as pessoas guardavam jogos e códigos em disquetes!',
  },
  {
    key: 'sub_apple',
    icon: '🍎',
    name: 'Combustível Limpo',
    xp: 25,
    fact: 'Frutas e água dão energia limpa de verdade para você pensar bem — assim como a bateria limpa do robô!',
  },
  {
    key: 'sub_crystal',
    icon: '💎',
    name: 'Cristal de Memória',
    xp: 25,
    fact: 'Memória RAM e SSD guardam os dados dos jogos bem rápido — como cristais cheios de informação!',
  },
];

export interface ChapterDef {
  number: number;
  key: string;
  title: string;
  subtitle: string;
  artifactName: string;
  artifactIcon: string;
  storyIntro: string;
  techFact: string[];
  concept: string;
  xpReward: number;
  storyChoices: string[];
}

export const ANIMALS: AnimalDef[] = [
  {
    type: 'dog',
    icon: '🐶',
    label: 'Cachorro Robô',
    defaultRobotName: 'Totó-Bot',
    biomeKey: 'quintal_engrenagens',
    biomeName: 'Quintal das Engrenagens',
    groundColor: '#132A1E',
    accentTerrain: '#1E4631',
    startStory: 'No Quintal das Engrenagens, vocês encontraram um Cachorro Robô dormindo perto de uma caixa de ferramentas!',
  },
  {
    type: 'cat',
    icon: '🐱',
    label: 'Gato Robô',
    defaultRobotName: 'Miau-Bit',
    biomeKey: 'telhado_sensores',
    biomeName: 'Telhado dos Sensores',
    groundColor: '#151B33',
    accentTerrain: '#232E56',
    startStory: 'Em cima do Telhado dos Sensores, um Gato Robô espera ajuda para ligar seus olhos digitais!',
  },
  {
    type: 'mouse',
    icon: '🐭',
    label: 'Rato Robô',
    defaultRobotName: 'Mouse-01',
    biomeKey: 'toca_cabos',
    biomeName: 'Toca dos Cabos',
    groundColor: '#1A222D',
    accentTerrain: '#2A3647',
    startStory: 'Dentro da Toca dos Cabos (sabia que o "mouse" do computador tem nome de rato?), um Rato Robô precisa de energia!',
  },
  {
    type: 'frog',
    icon: '🐸',
    label: 'Sapo Robô',
    defaultRobotName: 'Pulo-Byte',
    biomeKey: 'lagoa_digital',
    biomeName: 'Lagoa Digital',
    groundColor: '#102A26',
    accentTerrain: '#1A453E',
    startStory: 'Na beira da Lagoa Digital, um Sapo Robô parou de pular porque faltam suas peças de lógica!',
  },
  {
    type: 'bird',
    icon: '🐦',
    label: 'Pássaro Robô',
    defaultRobotName: 'Asa-Chip',
    biomeKey: 'torre_sinais',
    biomeName: 'Torre dos Sinais',
    groundColor: '#251D33',
    accentTerrain: '#392D4F',
    startStory: 'Na Torre dos Sinais, um Pássaro Robô quer ligar suas asas para explorar novos mundos!',
  },
];

export const ROBOT_COLORS = [
  { name: 'Azul Sky', hex: '#38BDF8' },
  { name: 'Verde Floresta', hex: '#22C55E' },
  { name: 'Âmbar Solar', hex: '#F59E0B' },
  { name: 'Violeta Estelar', hex: '#A78BFA' },
];

export const CHAPTERS: ChapterDef[] = [
  {
    number: 1,
    key: 'cap1_robo',
    title: 'Peça 1 · Célula de Energia',
    subtitle: 'Sequência de Comandos',
    artifactName: 'Célula de Energia',
    artifactIcon: '🔋',
    storyIntro: 'Sem energia nada liga! Guie o robô pelo caminho certo para encaixar a primeira bateria.',
    techFact: [
      'Baterias guardam energia química e transformam em eletricidade para ligar os motores!',
      'Um computador segue comandos na ordem exata, um passo depois do outro — isso é um Algoritmo!',
    ],
    concept: 'Algoritmos & Sequência',
    xpReward: 100,
    storyChoices: [
      'As luzes do animal robótico piscaram pela primeira vez!',
      'O motor ronronou baixinho e abriu um compartimento secreto!',
    ],
  },
  {
    number: 2,
    key: 'cap2_binario',
    title: 'Peça 2 · Placa de 0 e 1',
    subtitle: 'Lâmpadas Secretas',
    artifactName: 'Placa Binária',
    artifactIcon: '💡',
    storyIntro: 'O cérebro do robô só entende ligado (1) e desligado (0). Acenda as lâmpadas certas para ativar a placa!',
    techFact: [
      'Dentro de todo celular e videogame existem bilhões de chavinhas microscópicas que só fazem 0 (desligado) e 1 (ligado)!',
      'Somando os pesos 8, 4, 2 e 1 conseguimos escrever qualquer número de 0 a 15 só usando 0 e 1!',
    ],
    concept: 'Sistema Binário (Bits)',
    xpReward: 100,
    storyChoices: [
      'A memória do animal robótico despertou e reconheceu a dupla!',
      'Ele emitiu um som alegre em código binário!',
    ],
  },
  {
    number: 3,
    key: 'cap3_logica',
    title: 'Peça 3 · Sensor de Decisões',
    subtitle: 'Padrões, SE/ENTÃO e Bugs',
    artifactName: 'Sensor Lógico',
    artifactIcon: '🧭',
    storyIntro: 'Para andar sozinho sem bater, o animal robótico precisa aprender regras de SE / ENTÃO.',
    techFact: [
      'Sensores são os "olhos e ouvidos" das máquinas: medem luz, distância e som!',
      'Quando um programa erra o caminho, chamamos o erro de BUG — e consertar se chama Debug!',
    ],
    concept: 'Lógica e Conserto de Erros (Debug)',
    xpReward: 100,
    storyChoices: [
      'O sensor funcionou e o robô desviou de uma pedra sozinho!',
      'Encontramos um Bug escondido e deixamos o código novinho!',
    ],
  },
  {
    number: 4,
    key: 'cap4_pixels',
    title: 'Peça 4 · Visor de Pixels',
    subtitle: 'Desenhando com 0 e 1',
    artifactName: 'Visor de Pixels',
    artifactIcon: '🎨',
    storyIntro: 'Falta só o visor facial! Crie a imagem em pixels (0 e 1) para ativar 100% o seu companheiro robótico.',
    techFact: [
      'Toda foto, desenho e jogo na tela é formada por milhares de quadradinhos luminosos chamados Pixels!',
      'Em uma matriz 5x5, cada quadradinho aceso (1) ou apagado (0) forma um símbolo completo!',
    ],
    concept: 'Matrizes & Representação Digital',
    xpReward: 100,
    storyChoices: [
      'O animal robótico está 100% ativo e pronto para novas missões!',
      'A dupla comemorou criando o emblema oficial da equipe!',
    ],
  },
  {
    number: 5,
    key: 'cap5_debug',
    title: 'Missão 5 · Caça aos Bugs',
    subtitle: 'Episódio 2 · Vila das Engrenagens',
    artifactName: 'Filtro da Fonte',
    artifactIcon: '🐞',
    storyIntro: 'Na Vila das Engrenagens, insetos digitais chamados Bugs bagunçaram os códigos da fonte de água! Descubra e conserte os 3 erros.',
    techFact: [
      'Debug ("tirar o inseto") é o trabalho de detetive para achar onde o código errou e consertar!',
      'Mesmo programadores experientes criam Bugs — o segredo é testar com calma passo a passo.',
    ],
    concept: 'Debug (Detetive de Código)',
    xpReward: 120,
    storyChoices: [
      'A fonte da Vila voltou a jorrar água cristalina e todos comemoraram!',
      'A Coruja-Byte anotou os truques de Debug no diário da equipe!',
    ],
  },
  {
    number: 6,
    key: 'cap6_loops',
    title: 'Missão 6 · Moinho dos Loops',
    subtitle: 'Episódio 2 · Repetição Inteligente',
    artifactName: 'Núcleo de Loop',
    artifactIcon: '🔁',
    storyIntro: 'O Moinho de energia da Vila precisa de muitos passos repetidos! Use um Loop ("laço de repetição") para não precisar escrever tudo várias vezes.',
    techFact: [
      'Loop significa repetir uma mesma ação várias vezes automaticamente — economiza tempo e código!',
      'Em jogos, o Loop faz o coração bater, a água do rio correr e o personagem caminhar sem parar.',
    ],
    concept: 'Loops (Laços de Repetição)',
    xpReward: 120,
    storyChoices: [
      'O Moinho girou forte e iluminou toda a Vila das Engrenagens!',
      'A dupla descobriu que repetir com inteligência é um superpoder da programação!',
    ],
  },
  {
    number: 7,
    key: 'cap7_coop_gate',
    title: 'Missão 7 · Portas E / OU',
    subtitle: 'Episódio 3 · Caverna dos Bugs',
    artifactName: 'Chave Lógica E/OU',
    artifactIcon: '⚡',
    storyIntro: 'Na entrada da Caverna dos Bugs, duas travas de energia exigem trabalho em equipe! Aprenda quando usar "E" (os dois juntos) e "OU" (qualquer um dos dois).',
    techFact: [
      'Na programação, "E" (AND) só liga se TODAS as condições forem verdadeiras ao mesmo tempo — igual a 2 botões apertados juntos!',
      'Já "OU" (OR) liga quando pelo menos UMA condição for verdadeira!',
    ],
    concept: 'Portas Lógicas (E / OU)',
    xpReward: 140,
    storyChoices: [
      'A dupla apertou os dois botões juntos e abriu a câmara secreta!',
      'A Raposa-Pixel apareceu na caverna aplaudindo a parceria!',
    ],
  },
  {
    number: 8,
    key: 'cap8_boss_bug',
    title: 'Missão 8 · O Grande Núcleo',
    subtitle: 'Episódio 3 · Reprogramando o Megabug',
    artifactName: 'Núcleo da Cidade',
    artifactIcon: '👑',
    storyIntro: 'No coração da caverna, o Megabug bagunçou o Grande Núcleo da Cidade! Use tudo o que aprendeu (Sequência, Binário e Loop) para transformá-lo em amigo.',
    techFact: [
      'Programas grandes juntam várias ideias: passos em ordem, 0 e 1, decisões e repetições!',
      'Quando entendemos como um sistema funciona, podemos consertar qualquer problema com criatividade.',
    ],
    concept: 'Projeto Final · Tudo Junto!',
    xpReward: 180,
    storyChoices: [
      'O Megabug virou o Mega-Bot amigo e toda a cidade brilhou em festa!',
      'Pai e filho salvaram a história inteira no Grande Diário L²F!',
    ],
  },
];

export const BADGES: BadgeDef[] = [
  { key: 'cap1_robo', icon: '🔋', title: 'Energia Ligada', description: 'Ativou a Peça 1' },
  { key: 'cap2_binario', icon: '💡', title: 'Mestre dos 0 e 1', description: 'Ativou a Peça 2' },
  { key: 'cap3_logica', icon: '🧭', title: 'Detetive Lógico', description: 'Ativou a Peça 3' },
  { key: 'cap4_pixels', icon: '🎨', title: 'Artista de Pixels', description: 'Ativou o Animal 100%' },
  { key: 'cap5_debug', icon: '🐞', title: 'Caçador de Bugs', description: 'Consertou a Vila' },
  { key: 'cap6_loops', icon: '🔁', title: 'Mestre dos Loops', description: 'Ligou o Moinho' },
  { key: 'cap7_coop_gate', icon: '⚡', title: 'Guardião E / OU', description: 'Abriu a Caverna' },
  { key: 'cap8_boss_bug', icon: '👑', title: 'Herói dos Circuitos', description: 'Reprogramou o Megabug' },
  { key: 'story_teller', icon: '📖', title: 'Autor da História', description: 'Registrou no Diário' },
];

export function getLevelInfo(xp: number): { level: number; label: string; nextXp: number } {
  if (xp >= 750) return { level: 7, label: 'NÍVEL 07 · HERÓI DOS CIRCUITOS', nextXp: 1000 };
  if (xp >= 550) return { level: 6, label: 'NÍVEL 06 · GUARDIÃO DA VILA', nextXp: 750 };
  if (xp >= 400) return { level: 5, label: 'NÍVEL 05 · MESTRE L²F', nextXp: 550 };
  if (xp >= 300) return { level: 4, label: 'NÍVEL 04 · COMANDANTE', nextXp: 400 };
  if (xp >= 200) return { level: 3, label: 'NÍVEL 03 · ENGENHEIRO', nextXp: 300 };
  if (xp >= 100) return { level: 2, label: 'NÍVEL 02 · PILOTO', nextXp: 200 };
  return { level: 1, label: 'NÍVEL 01 · APRENDIZ', nextXp: 100 };
}
