import Link from "next/link";
import type { Question, RunResult } from "@/types";
import { formatTime } from "@/lib/utils";
import QuestionView from "./QuestionView";

function message(pct: number) {
  if (pct >= 80) return "Harika bir çalışma oldu!";
  if (pct >= 50) return "İyi gidiyorsun. Yanlışlara bakıp devam edelim.";
  return "Zor sorular seni geliştirir. Yanlışlara birlikte bakalım.";
}

interface Props {
  result: RunResult;
  questions: Question[];
  onRetry?: () => void;
  backHref: string;
  backLabel: string;
  saveError?: string;
}

export default function ResultSummary({ result, questions, onRetry, backHref, backLabel, saveError }: Props) {
  const total = result.answers.length;
  const pct = total ? Math.round((result.correct / total) * 100) : 0;
  const byId = new Map(questions.map((q) => [q.id, q]));
  const review = result.answers.filter((a) => !a.correct);

  return (
    <div className="space-y-5">
      <div className="card space-y-4 text-center">
        <p className="text-5xl font-extrabold text-brand">%{pct}</p>
        <p className="text-xl font-bold">{message(pct)}</p>
        <dl className="grid grid-cols-3 gap-2 text-center">
          <div className="rounded-xl bg-ok-soft py-3"><dt className="text-sm font-bold">Doğru</dt><dd className="text-2xl font-extrabold text-ok">{result.correct}</dd></div>
          <div className="rounded-xl bg-bad-soft py-3"><dt className="text-sm font-bold">Yanlış</dt><dd className="text-2xl font-extrabold text-bad">{result.wrong}</dd></div>
          <div className="rounded-xl bg-brand-soft py-3"><dt className="text-sm font-bold">Boş</dt><dd className="text-2xl font-extrabold text-brand">{result.blank}</dd></div>
        </dl>
        <p className="text-base text-ink/70">Süre: {formatTime(result.durationSec)}</p>
        {saveError && <p role="alert" className="error-box">{saveError}</p>}
        <div className="flex flex-col gap-2 sm:flex-row sm:justify-center">
          {onRetry && <button className="btn btn-sun" onClick={onRetry}>Tekrar çöz</button>}
          <Link href={backHref} className="btn btn-ghost">{backLabel}</Link>
        </div>
      </div>

      {review.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-2xl font-extrabold">Yanlış ve boş sorular</h2>
          {review.map((a) => {
            const q = byId.get(a.questionId);
            if (!q) return null;
            return (
              <div key={a.questionId} className="space-y-2">
                <p className="font-bold text-ink/70">{a.selected === null ? "Boş bıraktın" : "Yanlış cevapladın"}</p>
                <QuestionView question={q} selected={a.selected} reveal disabled />
              </div>
            );
          })}
        </section>
      )}
    </div>
  );
}
