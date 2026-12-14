import { Eye, EyeOff, Mic, Music } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CountdownTimer } from './components/CountdownTimer';
import { LetterModal } from './components/LetterModal';
import { ParticleCanvas } from './components/ParticleCanvas';
import { useBackgroundMusic } from './hooks/useBackgroundMusic';
import { useCandleBlow } from './hooks/useCandleBlow';
import {
  ALL_SCENE_IMAGES,
  ASSETS,
  INITIAL_NODE_ID,
  type StoryChoice,
  getStoryNode,
} from './novel/story';

type ScreenMode = 'title' | 'playing';

export default function App() {
  const initialAutostart =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('autostart') === '1';

  const [screen, setScreen] = useState<ScreenMode>(initialAutostart ? 'playing' : 'title');
  const [nodeId, setNodeId] = useState<string>(INITIAL_NODE_ID);
  const [displayedText, setDisplayedText] = useState<string>('');
  const [isTyping, setIsTyping] = useState<boolean>(false);
  const [isUiHidden, setIsUiHidden] = useState<boolean>(false);
  const [isLetterOpen, setIsLetterOpen] = useState<boolean>(false);
  const [flashKey, setFlashKey] = useState<number>(0);
  const [confettiTrigger, setConfettiTrigger] = useState<number>(0);
  const [prevImage, setPrevImage] = useState<string>(ASSETS.images.scene1_off);

  const currentNode = useMemo(() => getStoryNode(nodeId), [nodeId]);
  const lastImageRef = useRef<string>(currentNode.image);
  const typingTimerRef = useRef<number | null>(null);
  const { isPlaying: isMusicPlaying, startMusic, toggleMusic } = useBackgroundMusic();

  // Preload all 9 scene JPEGs on initial mount for instant transitions
  useEffect(() => {
    ALL_SCENE_IMAGES.forEach((src) => {
      const img = new Image();
      img.src = src;
    });
  }, []);

  // Sync semantic state attributes to document.body
  useEffect(() => {
    if (screen === 'title') {
      document.body.dataset.state = 'title';
    } else if (currentNode.isFinale) {
      document.body.dataset.state = 'gameover';
    } else {
      document.body.dataset.state = 'playing';
    }
    document.body.dataset.scene = currentNode.sceneKey;
    document.body.dataset.node = currentNode.id;
  }, [screen, currentNode.id, currentNode.isFinale, currentNode.sceneKey]);

  // Track previous image for smooth crossfade
  useEffect(() => {
    if (lastImageRef.current !== currentNode.image) {
      setPrevImage(lastImageRef.current);
      lastImageRef.current = currentNode.image;
    }
  }, [currentNode.image]);

  const stopTypewriter = useCallback(() => {
    if (typingTimerRef.current !== null) {
      window.clearInterval(typingTimerRef.current);
      typingTimerRef.current = null;
    }
  }, []);

  // Typewriter effect for dialogue text
  useEffect(() => {
    if (screen !== 'playing') return;
    stopTypewriter();
    const fullText = currentNode.text;
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      setDisplayedText(fullText);
      setIsTyping(false);
      return;
    }

    setDisplayedText('');
    setIsTyping(true);
    let idx = 0;
    typingTimerRef.current = window.setInterval(() => {
      idx += 1;
      setDisplayedText(fullText.slice(0, idx));
      if (idx >= fullText.length) {
        stopTypewriter();
        setIsTyping(false);
      }
    }, 18);

    return () => stopTypewriter();
  }, [screen, currentNode.id, currentNode.text, stopTypewriter]);

  const navigateToNode = useCallback((targetId: string) => {
    const nextNode = getStoryNode(targetId);
    setNodeId(nextNode.id);
    setIsUiHidden(false);
    if (nextNode.flashOnEnter) {
      setFlashKey((k) => k + 1);
    }
    if (nextNode.confettiOnEnter) {
      setConfettiTrigger((c) => c + 1);
    }
  }, []);

  const handleBlowSuccess = useCallback(() => {
    navigateToNode('s3_cake_blown');
  }, [navigateToNode]);

  const {
    isListening: isMicListening,
    level: micLevel,
    startListening: startMicListening,
    stopListening: stopMicListening,
  } = useCandleBlow(handleBlowSuccess);

  const handleStartEpisode = useCallback(
    (e?: { currentTarget?: HTMLElement | null }) => {
      e?.currentTarget?.blur?.();
      setScreen('playing');
      setNodeId(INITIAL_NODE_ID);
      setIsUiHidden(false);
      setIsLetterOpen(false);
      void startMusic();
    },
    [startMusic],
  );

  // Allow Enter / Space to start from title screen
  useEffect(() => {
    if (screen !== 'title') return;
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        handleStartEpisode();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [screen, handleStartEpisode]);

  const handleDialogueClick = useCallback(() => {
    if (isTyping) {
      stopTypewriter();
      setDisplayedText(currentNode.text);
      setIsTyping(false);
      return;
    }
    if (currentNode.nextId && !currentNode.choices) {
      navigateToNode(currentNode.nextId);
    }
  }, [isTyping, stopTypewriter, currentNode.text, currentNode.nextId, currentNode.choices, navigateToNode]);

  const handleChoiceSelect = useCallback(
    (choice: StoryChoice) => {
      if (isMicListening) {
        stopMicListening();
      }
      if (choice.action.type === 'open-letter') {
        setIsLetterOpen(true);
        return;
      }
      if (choice.action.type === 'blow-mic') {
        void startMicListening();
        return;
      }
      navigateToNode(choice.action.nextId);
    },
    [isMicListening, stopMicListening, startMicListening, navigateToNode],
  );

  const handleReplay = useCallback(() => {
    stopMicListening();
    setIsLetterOpen(false);
    setIsUiHidden(false);
    navigateToNode(INITIAL_NODE_ID);
  }, [stopMicListening, navigateToNode]);

  const activeBgImage = screen === 'title' ? ASSETS.images.scene1_off : currentNode.image;
  const activeParticleEnv = screen === 'title' ? 'sparks' : currentNode.environment;

  return (
    <div className="relative min-h-dvh w-full overflow-x-hidden bg-[#100805] text-[#fdf4e8] selection:bg-[#f4b860]/30 selection:text-[#ffe2ab]">
      {/* Blurred full-bleed ambient copy of the current scene so there are zero flat black bars */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true">
        <img
          src={activeBgImage}
          alt=""
          referrerPolicy="no-referrer"
          className="h-full w-full scale-110 object-cover opacity-70 blur-xl brightness-[0.36] transition-opacity duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#100805]/65 via-[#100805]/30 to-[#100805]/92" />
      </div>

      {/* Canvas particle overlay (warm dust sparks / falling snow / confetti / golden hearts) */}
      <ParticleCanvas environment={activeParticleEnv} confettiTrigger={confettiTrigger} />

      {/* Warm flash burst on TV power-on & candle blow-out */}
      {flashKey > 0 && (
        <div
          key={flashKey}
          aria-hidden="true"
          className="animate-flash-burst pointer-events-none fixed inset-0 z-40 bg-[#ffe2ab]"
        />
      )}

      {/* TITLE SCREEN (SCREEN 0) */}
      {screen === 'title' ? (
        <main className="relative z-30 flex min-h-dvh flex-col items-center justify-center px-5 py-8 sm:px-8">
          <div className="w-full max-w-4xl">
            {/* Framed 16:9 key-art showcase */}
            <div className="relative mx-auto aspect-video w-full overflow-hidden rounded-2xl border border-[#f4b860]/28 bg-[#180c07] shadow-[0_32px_90px_rgba(0,0,0,0.72)]">
              <img
                src={ASSETS.images.scene1_off}
                alt="Уютная зимняя комната с гирляндами в ночь на 15 декабря"
                referrerPolicy="no-referrer"
                className="animate-ken-burns h-full w-full object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-[#100805] via-[#100805]/45 to-[#100805]/20"
              />

              {/* Title typography anchored over lower negative space */}
              <div className="absolute inset-x-0 bottom-0 flex flex-col items-center px-5 pb-6 text-center sm:px-10 sm:pb-9">
                <p className="text-xs font-medium tracking-[0.16em] text-[#ffe2ab]/90 sm:text-sm">
                  Клуб Романтики · Специальная серия
                </p>
                <h1 className="mt-2 font-serif text-4xl font-semibold tracking-tight text-balance text-[#fdf4e8] drop-shadow-[0_4px_20px_rgba(0,0,0,0.85)] sm:text-6xl">
                  Та самая зима
                </h1>
                <p className="mt-2 text-sm text-[#fdf4e8]/85 sm:text-base">
                  15 декабря · Для самой родной Даши
                </p>
              </div>
            </div>

            <div className="mt-7 flex flex-col items-center gap-3">
              <button
                type="button"
                data-start="true"
                onClick={handleStartEpisode}
                className="inline-flex min-h-[48px] items-center justify-center rounded-xl border border-[#ffe2ab]/55 bg-[#f4b860] px-8 py-3 text-base font-semibold whitespace-nowrap text-[#1e0e06] shadow-[0_12px_36px_rgba(244,184,96,0.32)] transition-all hover:bg-[#ffe2ab] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ffe2ab]"
              >
                Начать серию ♥
              </button>
              <p className="text-xs text-[#fdf4e8]/55">
                Включите звук · Нажмите Enter или кнопку, чтобы начать
              </p>
            </div>
          </div>
        </main>
      ) : (
        /* ACTIVE VISUAL NOVEL SHELL */
        <div className="relative z-30 mx-auto flex min-h-dvh w-full max-w-[1160px] flex-col justify-between px-3 pt-3 pb-4 sm:px-6 sm:pt-4 sm:pb-6">
          {/* Top HUD */}
          <header className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-4">
            <div className="flex items-center gap-2 rounded-xl border border-[#f4b860]/28 bg-[#180c07]/80 px-3.5 py-2 text-xs font-medium whitespace-nowrap text-[#ffe2ab] shadow-sm sm:text-sm">
              <span aria-hidden="true">💎</span>
              <span>∞</span>
              <span aria-hidden="true" className="text-[#f4b860]/50">
                ·
              </span>
              <span className="text-[#fdf4e8]">Спецвыпуск</span>
              <span aria-hidden="true" className="text-[#f4b860]/50">
                ·
              </span>
              <span className="text-[#fdf4e8]/90">17 лет</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsUiHidden((prev) => !prev)}
                aria-pressed={isUiHidden}
                aria-label={isUiHidden ? 'Показать диалог и интерфейс' : 'Скрыть интерфейс и полюбоваться кадром'}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#f4b860]/28 bg-[#180c07]/80 px-3 py-2 text-xs font-medium whitespace-nowrap text-[#fdf4e8] transition-colors hover:border-[#f4b860]/55 hover:text-[#ffe2ab] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f4b860] sm:text-sm"
              >
                {isUiHidden ? <EyeOff className="h-4 w-4 text-[#f4b860]" /> : <Eye className="h-4 w-4 text-[#f4b860]" />}
                <span>{isUiHidden ? 'Вернуть текст' : 'Кадр'}</span>
              </button>

              <button
                type="button"
                onClick={() => void toggleMusic()}
                aria-pressed={isMusicPlaying}
                aria-label={isMusicPlaying ? 'Выключить музыку Die In Shanghai' : 'Включить музыку Die In Shanghai'}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-[#f4b860]/28 bg-[#180c07]/80 px-3 py-2 text-xs font-medium whitespace-nowrap text-[#fdf4e8] transition-colors hover:border-[#f4b860]/55 hover:text-[#ffe2ab] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f4b860] sm:text-sm"
              >
                <Music className="h-4 w-4 text-[#f4b860]" />
                <span>Die In Shanghai</span>
                {isMusicPlaying && (
                  <span className="flex h-3 items-end gap-[2px]" aria-hidden="true">
                    <span className="animate-eq-1 h-full w-[2px] origin-bottom rounded-full bg-[#ffe2ab]" />
                    <span className="animate-eq-2 h-full w-[2px] origin-bottom rounded-full bg-[#f4b860]" />
                    <span className="animate-eq-3 h-full w-[2px] origin-bottom rounded-full bg-[#ffe2ab]" />
                  </span>
                )}
              </button>
            </div>
          </header>

          {/* 16:9 Cinema Frame — always shown intact without cropping faces, paper, or skates */}
          <main className="my-auto flex flex-col items-center justify-center py-2 sm:py-3">
            <div
              data-testid="scene-frame"
              className={`relative aspect-video w-full overflow-hidden rounded-2xl border border-[#f4b860]/30 bg-gradient-to-br from-[#231209] to-[#100805] shadow-[0_24px_75px_rgba(0,0,0,0.72)] transition-all duration-500 ${
                isUiHidden
                  ? 'max-w-[1120px] md:max-h-[78dvh] md:w-auto'
                  : currentNode.isFinale
                    ? 'max-w-[820px] md:max-h-[46dvh] md:w-auto'
                    : 'max-w-[960px] md:max-h-[56dvh] md:w-auto'
              }`}
            >
              {/* Previous frame underneath for seamless crossfade */}
              <img
                src={prevImage}
                alt=""
                aria-hidden="true"
                referrerPolicy="no-referrer"
                className="absolute inset-0 h-full w-full object-cover"
              />
              {/* Active frame */}
              <img
                key={currentNode.image}
                src={currentNode.image}
                alt={`Сцена: ${currentNode.speaker}`}
                referrerPolicy="no-referrer"
                className="animate-ken-burns relative z-10 h-full w-full object-cover transition-opacity duration-500"
              />
            </div>
          </main>

          {/* Dialogue, Choices & Finale Deck (kept cleanly below the 16:9 frame) */}
          {!isUiHidden && (
            <section
              aria-label="Диалог и выборы"
              className="mx-auto w-full max-w-[920px] space-y-3"
            >
              {/* Finale Reunion Countdown + Celebration Header */}
              {currentNode.isFinale && (
                <div className="space-y-3">
                  <CountdownTimer />
                </div>
              )}

              {/* Dialogue Box */}
              <div className="relative rounded-2xl border border-[#f4b860]/35 bg-[#180c07]/90 px-5 pt-5 pb-4 shadow-[0_20px_55px_rgba(0,0,0,0.72)] sm:px-7 sm:pt-6 sm:pb-5">
                {/* Speaker badge */}
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="inline-block rounded-lg border border-[#f4b860]/40 bg-[#2a150b] px-3 py-1 text-xs font-semibold tracking-wide text-[#ffe2ab] sm:text-sm">
                    {currentNode.speaker}
                  </span>
                  {currentNode.isFinale && (
                    <span className="font-serif text-base font-semibold italic text-[#f4b860] sm:text-lg">
                      С днём рождения, Даша ♥
                    </span>
                  )}
                </div>

                {/* Typewriter prose + click-to-complete / advance */}
                {currentNode.nextId && !currentNode.choices ? (
                  <button
                    type="button"
                    onClick={handleDialogueClick}
                    className="block w-full text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#f4b860]"
                  >
                    <p className="min-h-[3.25rem] text-[15px] leading-relaxed text-[#fdf4e8] sm:text-base">
                      {displayedText}
                    </p>
                    <div className="mt-2 flex justify-end">
                      <span className="text-xs font-medium text-[#f4b860]">
                        {isTyping ? 'Показать сразу ▸' : 'Продолжить ▸'}
                      </span>
                    </div>
                  </button>
                ) : (
                  <div
                    onClick={() => {
                      if (isTyping) {
                        stopTypewriter();
                        setDisplayedText(currentNode.text);
                        setIsTyping(false);
                      }
                    }}
                  >
                    <p className="min-h-[3rem] text-[15px] leading-relaxed text-[#fdf4e8] sm:text-base">
                      {displayedText}
                    </p>
                  </div>
                )}
              </div>

              {/* Microphone listening status bar (Scene 3) */}
              {isMicListening && (
                <div className="flex flex-col gap-2.5 rounded-xl border border-[#f4b860]/45 bg-[#221108]/90 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    <Mic className="h-5 w-5 shrink-0 text-[#ffe2ab]" />
                    <div>
                      <p className="text-sm font-medium text-[#ffe2ab]">
                        Подуй на свечи прямо в микрофон...
                      </p>
                      <div className="mt-1.5 h-2 w-48 overflow-hidden rounded-full bg-[#100805]">
                        <div
                          className="h-full rounded-full bg-[#f4b860] transition-transform duration-75"
                          style={{
                            transform: `scaleX(${Math.max(0.06, micLevel)})`,
                            transformOrigin: 'left',
                          }}
                        />
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      stopMicListening();
                      handleBlowSuccess();
                    }}
                    className="min-h-[40px] rounded-lg border border-[#f4b860]/50 bg-[#f4b860] px-4 py-2 text-xs font-semibold whitespace-nowrap text-[#1e0e06] hover:bg-[#ffe2ab]"
                  >
                    Задуть сейчас ✨
                  </button>
                </div>
              )}

              {/* Romance Club Style Choices */}
              {currentNode.choices && currentNode.choices.length > 0 && (
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {currentNode.choices.map((choice) => {
                    const isDiamond = choice.variant === 'diamond';
                    return (
                      <button
                        key={choice.id}
                        type="button"
                        onClick={() => handleChoiceSelect(choice)}
                        className={`group flex min-h-[48px] w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-sm font-medium transition-all active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffe2ab] sm:px-5 sm:text-[15px] ${
                          isDiamond
                            ? 'border-[#f4b860]/65 bg-gradient-to-r from-[#341c0d]/95 to-[#261309]/95 text-[#ffe2ab] shadow-[0_6px_24px_rgba(244,184,96,0.16)] hover:border-[#ffe2ab] hover:from-[#422310] hover:to-[#2f180b]'
                            : 'border-[#f4b860]/30 bg-[#1c0e08]/88 text-[#fdf4e8] hover:border-[#f4b860]/60 hover:bg-[#28150c]/92'
                        }`}
                      >
                        <span className="leading-snug">{choice.label}</span>
                        {choice.badge && (
                          <span
                            className={`shrink-0 rounded-md px-2 py-0.5 text-xs font-semibold whitespace-nowrap ${
                              isDiamond
                                ? 'bg-[#f4b860]/20 text-[#ffe2ab]'
                                : 'bg-[#fdf4e8]/10 text-[#fdf4e8]/80'
                            }`}
                          >
                            {choice.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Finale Actions */}
              {currentNode.isFinale && (
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setIsUiHidden(true)}
                    className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#f4b860]/40 bg-[#231209]/90 px-5 py-3 text-sm font-semibold text-[#ffe2ab] transition-colors hover:border-[#ffe2ab] hover:bg-[#311a0d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffe2ab]"
                  >
                    <span>Полюбоваться кадром без текста 👁️</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleReplay}
                    className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-[#ffe2ab]/55 bg-[#f4b860] px-5 py-3 text-sm font-semibold text-[#1e0e06] transition-colors hover:bg-[#ffe2ab] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffe2ab]"
                  >
                    <span>Пройти серию ещё раз ↻</span>
                  </button>
                </div>
              )}
            </section>
          )}
        </div>
      )}

      {/* Letter Modal (Scene 2) */}
      <LetterModal open={isLetterOpen} onClose={() => setIsLetterOpen(false)} />
    </div>
  );
}
