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
  return (
    <div className={`grid gap-3 ${hasImages ? "grid-cols-2 sm:grid-cols-3" : "grid-cols-1"}`} role="group" aria-label="Şıklar">
      {options.map((o, i) => {
        const isSel = selected === i;
        const isCorrect = reveal && i === correctIndex;
        const isWrong = reveal && isSel && i !== correctIndex;
        const tone = isCorrect
          ? "bg-ok-soft ring-ok"
          : isWrong
          ? "bg-bad-soft ring-bad"
          : isSel
          ? "bg-brand-soft ring-brand"
          : "bg-white ring-brand/15 hover:ring-brand/40";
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
                <span className={`ml-auto text-sm font-extrabold ${isCorrect ? "text-ok" : "text-bad"}`}>
                  {isCorrect ? "Doğru" : "Yanlış"}
                </span>
              )}
            </span>
            {o.image && <Media src={o.image} alt={`${OPTION_LETTERS[i] ?? i + 1} şıkkı`} className="max-h-40 sm:max-h-48" />}
          </button>
        );
      })}
    </div>
  );
}
