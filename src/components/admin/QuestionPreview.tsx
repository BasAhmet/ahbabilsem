import type { Question } from "@/types";

export default function QuestionPreview({ q }: { q: Question }) {
  return (
    <span className="flex items-center gap-3">
      {q.image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={q.image} alt="" className="h-12 w-12 shrink-0 rounded-lg bg-paper object-contain ring-1 ring-brand/15" />
      )}
      <span className="line-clamp-2 text-base font-semibold">{q.text ?? "(Metinsiz, görselli soru)"}</span>
    </span>
  );
}
