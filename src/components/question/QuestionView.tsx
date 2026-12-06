import type { Question } from "@/types";
import Media from "./Media";
import OptionGrid from "./OptionGrid";
import FavoriteButton from "./FavoriteButton";

interface Props {
  question: Question;
  selected: number | null;
  reveal: boolean;
  onSelect?: (i: number) => void;
  disabled?: boolean;
  showExplanation?: boolean;
}

export default function QuestionView({ question: q, selected, reveal, onSelect, disabled, showExplanation = true }: Props) {
  return (
    <div className="space-y-4">
      <div className="card space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">{q.text && <p className="text-xl font-bold leading-snug">{q.text}</p>}</div>
          <FavoriteButton questionId={q.id} />
        </div>
        {q.image && <Media src={q.image} alt="Soru görseli" className="w-full" />}
      </div>
      <OptionGrid options={q.options} selected={selected} correctIndex={q.correctIndex} reveal={reveal} disabled={disabled} onSelect={onSelect} />
      {reveal && showExplanation && q.explanation && (q.explanation.text || q.explanation.image) && (
        <div className="card space-y-2 bg-sun/20 ring-sun/40">
          <p className="font-extrabold">Açıklama</p>
          {q.explanation.text && <p className="text-lg">{q.explanation.text}</p>}
          {q.explanation.image && <Media src={q.explanation.image} alt="Açıklama görseli" className="max-h-72" />}
        </div>
      )}
    </div>
  );
}
