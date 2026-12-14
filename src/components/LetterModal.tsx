import { X } from 'lucide-react';
import { useEffect } from 'react';
import { LETTER_MILESTONES } from '../novel/story';

interface LetterModalProps {
  open: boolean;
  onClose: () => void;
}

export function LetterModal({ open, onClose }: LetterModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="letter-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg rounded-2xl border border-[#d6b37c]/50 bg-[#f9efe0] p-6 text-[#2c1a10] shadow-[0_28px_80px_rgba(0,0,0,0.65)] sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Закрыть листик с датами"
          className="absolute top-4 right-4 flex h-10 w-10 items-center justify-center rounded-full border border-[#8a5e33]/25 bg-[#efe0c9] text-[#4e311d] transition-colors hover:bg-[#e5cfa9] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8a5e33]"
        >
          <X className="h-5 w-5" />
        </button>

        <p className="text-xs font-semibold tracking-wider text-[#8a5e33]">
          Листик от Максима · 15 декабря
        </p>

        <h2
          id="letter-modal-title"
          className="mt-1.5 font-serif text-3xl font-semibold leading-tight text-[#25130a]"
        >
          Даше, в её семнадцать
        </h2>

        <p className="mt-4 text-sm leading-relaxed text-[#452b1b] sm:text-[15px]">
          Я сейчас читаю эти строки тебе вживую в нашем звонке, чтобы слышать твой голос и смех.
          Пусть этот листик останется здесь на память о том, с чего началась наша история и к какому
          счастливому утру мы идём.
        </p>

        <div className="mt-5 border-t border-[#8a5e33]/25 pt-4">
          <ul className="space-y-3">
            {LETTER_MILESTONES.map((item) => (
              <li
                key={item.date}
                className="flex items-baseline justify-between gap-4 border-b border-[#8a5e33]/15 pb-2.5 last:border-b-0 last:pb-0"
              >
                <span className="font-serif text-lg font-semibold [font-variant-numeric:lining-nums_tabular-nums] text-[#7b491c]">
                  {item.date}
                </span>
                <span className="text-right text-sm font-medium text-[#2c1a10]">{item.title}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="mt-5 text-xs italic text-[#6d492a]">
          * Главные слова прозвучат прямо сейчас в нашем звонке.
        </p>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-[#2c180e] px-5 py-2.5 text-sm font-semibold text-[#ffe2ab] transition-transform hover:bg-[#3d2214] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7b491c]"
          >
            Сложить листик ♥
          </button>
        </div>
      </div>
    </div>
  );
}
