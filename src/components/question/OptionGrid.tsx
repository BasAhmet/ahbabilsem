import type { OptionItem } from "@/types";
import { OPTION_LETTERS } from "@/lib/utils";
import Media from "./Media";

interface Props {
  options: OptionItem[];
  selected: number | null;
  correctIndex: number;
  reveal: boolean; // doğru/yanlış göster
  disabled?: boolean;
  onSelect?: (i: number) => void;
}

export default function OptionGrid({ options, selected, correctIndex, reveal, disabled, onSelect }: Props) {
  const hasImages = options.some((o) => o.image);
  // Şıkları soru görselinin içinde olan sorular: şık metni yalnızca harf ise kompakt harf düğmeleri.
  const letterOnly = options.every((o, i) => !o.image && o.text === OPTION_LETTERS[i]);

  const toneOf = (i: number) => {
    const isSel = selected === i;
    const isCorrect = reveal && i === correctIndex;
    const isWrong = reveal && isSel && i !== correctIndex;
    const tone = isCorrect ? "bg-ok-soft ring-ok" : isWrong ? "bg-bad-soft ring-bad" : isSel ? "bg-brand-soft ring-brand" : "bg-white ring-brand/15 hover:ring-brand/40";
    return { isSel, isCorrect, isWrong, tone };
  };

  if (letterOnly) {
    return (
      <div className="grid grid-cols-5 gap-2" role="group" aria-label="Şıklar">
        {options.map((_, i) => {
          const { isSel, isCorrect, isWrong, tone } = toneOf(i);
          return (
            <button
              key={i}
              type="button"
              disabled={disabled}
              aria-pressed={isSel}
              aria-label={`${OPTION_LETTERS[i]} şıkkı${isCorrect ? ", doğru" : isWrong ? ", yanlış" : ""}`}
              onClick={() => onSelect?.(i)}
              className={`flex min-h-[4.5rem] flex-col items-center justify-center rounded-xl2 ring-2 transition active:scale-[0.97] ${tone}`}
            >
              <span className="text-3xl font-extrabold">{OPTION_LETTERS[i]}</span>
              {reveal && (isCorrect || isWrong) && (
                <span className={`text-xs font-extrabold ${isCorrect ? "text-ok" : "text-bad"}`}>{isCorrect ? "Doğru" : "Yanlış"}</span>
              )}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div className={`grid gap-3 ${hasImages ? "grid-cols-2 sm:grid-cols-3" : "grid-cols-1"}`} role="group" aria-label="Şıklar">
      {options.map((o, i) => {
        const { isSel, isCorrect, isWrong, tone } = toneOf(i);
        return (
          <button
            key={i}
            type="button"
            disabled={disabled}
            aria-pressed={isSel}
            onClick={() => onSelect?.(i)}
            className={`relative flex min-h-[4rem] flex-col items-center justify-center gap-2 rounded-xl2 p-3 text-left ring-2 transition active:scale-[0.98] ${tone}`}
          >
            <span className="flex w-full items-center gap-3">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand text-base font-extrabold text-white">
                {OPTION_LETTERS[i] ?? i + 1}
              </span>
              {o.text && <span className="text-lg font-bold">{o.text}</span>}
              {reveal && (isCorrect || isWrong) && (
                <span className={`ml-auto text-sm font-extrabold ${isCorrect ? "text-ok" : "text-bad"}`}>{isCorrect ? "Doğru" : "Yanlış"}</span>
              )}
            </span>
            {o.image && <Media src={o.image} alt={`${OPTION_LETTERS[i] ?? i + 1} şıkkı`} className="w-full max-w-[10rem] sm:max-w-[12rem]" />}
          </button>
        );
      })}
    </div>
  );
}
