export type Speaker = 'Рассказчик' | 'Максим' | 'Даша';

export type ParticleEnvironment = 'sparks' | 'snow' | 'snow-heavy' | 'finale';

export type ChoiceAction =
  | { type: 'goto'; nextId: string }
  | { type: 'open-letter' }
  | { type: 'blow-mic'; nextId: string };

export interface StoryChoice {
  id: string;
  label: string;
  badge?: string;
  variant?: 'primary' | 'diamond' | 'secondary';
  action: ChoiceAction;
}

export interface StoryNode {
  id: string;
  sceneKey:
    | 'scene1_off'
    | 'scene1_on'
    | 'scene2_speech'
    | 'scene3_cake_lit'
    | 'scene3_cake_out'
    | 'scene4_hall'
    | 'scene5_rink'
    | 'scene6_skating'
    | 'scene7_hug';
  image: string;
  speaker: Speaker;
  text: string;
  environment: ParticleEnvironment;
  nextId?: string;
  choices?: StoryChoice[];
  flashOnEnter?: boolean;
  confettiOnEnter?: boolean;
  isFinale?: boolean;
}

export interface MilestoneDate {
  date: string;
  title: string;
}

export interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isReached: boolean;
}

export const ASSETS = {
  music: 'assets/aistudio/music_b7ae1ab2.mp3',
  images: {
    scene1_off: 'assets/aistudio/scene1_room_off_81116e04.jpeg',
    scene1_on: 'assets/aistudio/scene1_room_on_59810423.jpeg',
    scene2_speech: 'assets/aistudio/scene2_speech_52c45e93.jpeg',
    scene3_cake_lit: 'assets/aistudio/scene3_cake_lit_e36a99a4.jpeg',
    scene3_cake_out: 'assets/aistudio/scene3_cake_out_f6980b1c.jpeg',
    scene4_hall: 'assets/aistudio/scene4_hall_9d415567.jpeg',
    scene5_rink: 'assets/aistudio/scene5_rink_8264e05b.jpeg',
    scene6_skating: 'assets/aistudio/scene6_skating_b2bccf57.jpeg',
    scene7_hug: 'assets/aistudio/scene7_hug_9526ee58.jpeg',
  },
} as const;

export const ALL_SCENE_IMAGES: string[] = Object.values(ASSETS.images);

export const LETTER_MILESTONES: MilestoneDate[] = [
  { date: '16.04.2025', title: 'Наше настоящее начало' },
  { date: '04.05.2025', title: 'Первый поцелуй' },
  { date: '25.05.2025', title: 'Мы стали парой' },
  { date: '24.12.2026', title: 'Снова вместе вживую ♥' },
];

export const REUNION_TARGET_MS = new Date(2026, 11, 24, 6, 0, 0).getTime();

export const INITIAL_NODE_ID = 's1_intro';

export const STORY_NODES: Record<string, StoryNode> = {
  s1_intro: {
    id: 's1_intro',
    sceneKey: 'scene1_off',
    image: ASSETS.images.scene1_off,
    speaker: 'Рассказчик',
    text: 'Полночь с 14 на 15 декабря. За окном неспешно падает снег, гирлянды рисуют тёплые блики на стенах знакомой комнаты, а на столе уже дымятся две кружки чая.',
    environment: 'sparks',
    nextId: 's1_choice',
  },
  s1_choice: {
    id: 's1_choice',
    sceneKey: 'scene1_off',
    image: ASSETS.images.scene1_off,
    speaker: 'Рассказчик',
    text: 'В комнате стоит уютная тишина, только экран телевизора на тумбочке ещё спит в полумраке. Что сделаешь первым делом?',
    environment: 'sparks',
    choices: [
      {
        id: 'c_look_around',
        label: 'Осмотреться вокруг',
        badge: 'Бесплатно',
        variant: 'secondary',
        action: { type: 'goto', nextId: 's1_look_around' },
      },
      {
        id: 'c_turn_tv',
        label: 'Включить телевизор',
        badge: '💎 0',
        variant: 'diamond',
        action: { type: 'goto', nextId: 's1_tv_on' },
      },
    ],
  },
  s1_look_around: {
    id: 's1_look_around',
    sceneKey: 'scene1_off',
    image: ASSETS.images.scene1_off,
    speaker: 'Даша',
    text: 'Любимый синий диван, тёплый лоскутный плед и огонёчки до самого потолка... Будто весь мир на секунду замер ради одной-единственной ночи.',
    environment: 'sparks',
    choices: [
      {
        id: 'c_turn_tv_after',
        label: 'Включить телевизор',
        badge: '💎 0',
        variant: 'diamond',
        action: { type: 'goto', nextId: 's1_tv_on' },
      },
    ],
  },
  s1_tv_on: {
    id: 's1_tv_on',
    sceneKey: 'scene1_on',
    image: ASSETS.images.scene1_on,
    speaker: 'Рассказчик',
    text: 'Мягкая золотая вспышка озаряет экран: среди тёплых огоньков боке появляется надпись — «Даша, с днём рождения!».',
    environment: 'sparks',
    flashOnEnter: true,
    nextId: 's2_enter',
  },
  s2_enter: {
    id: 's2_enter',
    sceneKey: 'scene2_speech',
    image: ASSETS.images.scene2_speech,
    speaker: 'Максим',
    text: 'Я тут подготовил кое-что очень важное и даже сел поудобнее напротив дивана. Дашь мне пару минут, чтобы поздравить тебя по-особенному?',
    environment: 'sparks',
    choices: [
      {
        id: 'c_listen_speech',
        label: 'Конечно, я вся во внимании ♥',
        badge: 'Бесплатно',
        variant: 'primary',
        action: { type: 'goto', nextId: 's2_live_call' },
      },
    ],
  },
  s2_live_call: {
    id: 's2_live_call',
    sceneKey: 'scene2_speech',
    image: ASSETS.images.scene2_speech,
    speaker: 'Максим',
    text: 'Смотри: сейчас я читаю эти строчки тебе вживую прямо в нашем звонке. А сам листик с нашими главными датами можешь открыть и сохранить прямо здесь.',
    environment: 'sparks',
    choices: [
      {
        id: 'c_open_letter',
        label: 'Открыть листик с датами 📜',
        badge: '💎 0',
        variant: 'diamond',
        action: { type: 'open-letter' },
      },
      {
        id: 'c_to_cake',
        label: 'Дальше — загадывать желание 🎂',
        badge: 'Бесплатно',
        variant: 'primary',
        action: { type: 'goto', nextId: 's3_cake_intro' },
      },
    ],
  },
  s3_cake_intro: {
    id: 's3_cake_intro',
    sceneKey: 'scene3_cake_lit',
    image: ASSETS.images.scene3_cake_lit,
    speaker: 'Рассказчик',
    text: 'На деревянном столике перед диваном появляется торт с цифрой «17» и семнадцатью тонкими золотыми свечами. Огоньки тихо подрагивают, отражаясь в твоих глазах.',
    environment: 'sparks',
    nextId: 's3_cake_wish',
  },
  s3_cake_wish: {
    id: 's3_cake_wish',
    sceneKey: 'scene3_cake_lit',
    image: ASSETS.images.scene3_cake_lit,
    speaker: 'Максим',
    text: 'Семнадцать желаний в одной секунде. Закрой глаза, загадай самое заветное — и задуй свечи.',
    environment: 'sparks',
    choices: [
      {
        id: 'c_blow_btn',
        label: 'Задуть свечи ✨',
        badge: 'Бесплатно',
        variant: 'primary',
        action: { type: 'goto', nextId: 's3_cake_blown' },
      },
      {
        id: 'c_blow_mic',
        label: 'Подуть в микрофон 🎙️',
        badge: '💎 0',
        variant: 'diamond',
        action: { type: 'blow-mic', nextId: 's3_cake_blown' },
      },
    ],
  },
  s3_cake_blown: {
    id: 's3_cake_blown',
    sceneKey: 'scene3_cake_out',
    image: ASSETS.images.scene3_cake_out,
    speaker: 'Рассказчик',
    text: 'Лёгкий поток воздуха гасит все семнадцать огоньков разом! Вверх тянется серебристый дымок, и комнату накрывает золотой дождь из конфетти.',
    environment: 'sparks',
    flashOnEnter: true,
    confettiOnEnter: true,
    nextId: 's4_hall',
  },
  s4_hall: {
    id: 's4_hall',
    sceneKey: 'scene4_hall',
    image: ASSETS.images.scene4_hall,
    speaker: 'Максим',
    text: 'Помнишь, в прошлую зиму у нас так и не получилось добраться до катка? В этом декабре никаких отговорок — посмотри на тумбочку в прихожей.',
    environment: 'sparks',
    choices: [
      {
        id: 'c_take_skates',
        label: 'Взять коньки и выйти на улицу ⛸️',
        badge: 'Бесплатно',
        variant: 'primary',
        action: { type: 'goto', nextId: 's5_rink_arrive' },
      },
    ],
  },
  s5_rink_arrive: {
    id: 's5_rink_arrive',
    sceneKey: 'scene5_rink',
    image: ASSETS.images.scene5_rink,
    speaker: 'Рассказчик',
    text: 'Морозный воздух пахнет хвоей и праздником. Весь ночной каток под тёплыми гирляндами сейчас пустой — он будто ждал только вас двоих, а снег вокруг закружился сильнее.',
    environment: 'snow-heavy',
    choices: [
      {
        id: 'c_hand_max',
        label: 'Надеть коньки и протянуть руку Максу',
        badge: '💎 0',
        variant: 'diamond',
        action: { type: 'goto', nextId: 's6_skating_hand' },
      },
      {
        id: 'c_catch_me',
        label: 'Надеть коньки и улыбнуться: «Догоняй!»',
        badge: 'Бесплатно',
        variant: 'primary',
        action: { type: 'goto', nextId: 's6_skating_race' },
      },
    ],
  },
  s6_skating_hand: {
    id: 's6_skating_hand',
    sceneKey: 'scene6_skating',
    image: ASSETS.images.scene6_skating,
    speaker: 'Максим',
    text: 'Твоя варежка в моей руке, искристый лёд под коньками и смех, который слышно без всяких микрофонов и экранов. Вот так и выглядит идеальная зима.',
    environment: 'snow',
    nextId: 's7_finale',
  },
  s6_skating_race: {
    id: 's6_skating_race',
    sceneKey: 'scene6_skating',
    image: ASSETS.images.scene6_skating,
    speaker: 'Максим',
    text: 'Догоняю в ту же секунду — и всё равно крепко ловлю за руку! Никакие километры и экраны никогда не отменят наших настоящих зимних вечеров вдвоём.',
    environment: 'snow',
    nextId: 's7_finale',
  },
  s7_finale: {
    id: 's7_finale',
    sceneKey: 'scene7_hug',
    image: ASSETS.images.scene7_hug,
    speaker: 'Максим',
    text: 'С 17-летием, моя родная Даша. Пусть эта зима станет той самой — тёплой, нежной и уже совсем скоро без всяких расстояний.',
    environment: 'finale',
    confettiOnEnter: true,
    isFinale: true,
  },
};

export function getStoryNode(nodeId: string): StoryNode {
  return STORY_NODES[nodeId] ?? STORY_NODES[INITIAL_NODE_ID];
}

export function computeCountdown(nowMs: number, targetMs: number = REUNION_TARGET_MS): CountdownParts {
  const diff = Math.max(0, targetMs - nowMs);
  if (diff === 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isReached: true };
  }
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { days, hours, minutes, seconds, isReached: false };
}

export function padTwo(value: number): string {
  return String(Math.max(0, Math.floor(value))).padStart(2, '0');
}

export function isMicBlowDetected(rms: number, threshold = 0.085): boolean {
  return Number.isFinite(rms) && rms >= threshold;
}
