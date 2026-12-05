"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { AnswerRecord, Question, RunResult } from "@/types";
import { formatTime } from "@/lib/utils";
import QuestionView from "./QuestionView";

interface Props {
  questions: Question[];
  /** study: anında geri bildirim. exam: sonuç bitince, cevap değiştirilebilir, soru paleti var. */
  mode: "study" | "exam";
  /** Verilirse geri sayım yapar, süre bitince otomatik bitirir. */
  timeLimitSec?: number;
  onFinish: (r: RunResult) => void;
}

export default function QuestionRunner({ questions, mode, timeLimitSec, onFinish }: Props) {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [flags, setFlags] = useState<Set<string>>(new Set());
  const [elapsed, setElapsed] = useState(0);
  const [confirming, setConfirming] = useState(false);

  const startedAt = useRef(Date.now());
  const shownAt = useRef(Date.now());
  const spent = useRef<Record<string, number>>({});
  const finished = useRef(false);
  const indexRef = useRef(index);
  const answersRef = useRef(answers);
  indexRef.current = index;
  answersRef.current = answers;

  const study = mode === "study";
  const q = questions[index];
  const locked = study && answers[q.id] !== undefined;

  const commitTime = useCallback(() => {
    const now = Date.now();
    const cur = questions[indexRef.current];
    if (cur) spent.current[cur.id] = (spent.current[cur.id] ?? 0) + (now - shownAt.current) / 1000;
    shownAt.current = now;
  }, [questions]);

  const doFinish = useCallback(() => {
    if (finished.current) return;
    finished.current = true;
    commitTime();
    const recs: AnswerRecord[] = questions.map((qq) => {
      const sel = answersRef.current[qq.id];
      const selected = sel === undefined ? null : sel;
      return {
        questionId: qq.id,
        categoryId: qq.categoryId,
        selected,
        correct: selected !== null && selected === qq.correctIndex,
        timeSec: Math.round(spent.current[qq.id] ?? 0),
      };
    });
    const correct = recs.filter((r) => r.correct).length;
    const blank = recs.filter((r) => r.selected === null).length;
    onFinish({
      answers: recs,
      correct,
      blank,
      wrong: recs.length - correct - blank,
      durationSec: Math.round((Date.now() - startedAt.current) / 1000),
      startedAt: startedAt.current,
    });
  }, [questions, commitTime, onFinish]);

  const finishRef = useRef(doFinish);
  finishRef.current = doFinish;

  useEffect(() => {
    const t = setInterval(() => {
      const e = Math.floor((Date.now() - startedAt.current) / 1000);
      setElapsed(e);
      if (timeLimitSec && e >= timeLimitSec) finishRef.current();
    }, 1000);
    return () => clearInterval(t);
  }, [timeLimitSec]);

  function goTo(i: number) {
    if (i < 0 || i >= questions.length) return;
    commitTime();
    setIndex(i);
    window.scrollTo({ top: 0 });
  }

  function select(i: number) {
    if (locked) return;
    setAnswers((prev) => {
      const next = { ...prev };
      if (!study && next[q.id] === i) delete next[q.id]; // sınavda aynı şıkka tekrar dokununca boşa al
      else next[q.id] = i;
      return next;
    });
  }

  function toggleFlag() {
    setFlags((prev) => {
      const n = new Set(prev);
      if (n.has(q.id)) n.delete(q.id);
      else n.add(q.id);
      return n;
    });
  }

  function requestFinish() {
    const blanks = questions.filter((x) => answers[x.id] === undefined).length;
    if (blanks > 0 || flags.size > 0) setConfirming(true);
    else doFinish();
  }

  const blanks = questions.filter((x) => answers[x.id] === undefined).length;
  const remaining = timeLimitSec ? timeLimitSec - elapsed : null;
  const isLast = index === questions.length - 1;

  return (
    <div className="pb-28">
      <div className="mb-4 flex items-center justify-between gap-3">
        <p className="text-lg font-extrabold">Soru {index + 1} / {questions.length}</p>
        <div className="flex items-center gap-3">
          <span
            className={`rounded-full px-3 py-1 text-base font-extrabold tabular-nums ${
              remaining !== null && remaining < 60 ? "bg-bad-soft text-bad" : "bg-brand-soft text-brand"
            }`}
            aria-label={remaining !== null ? "Kalan süre" : "Geçen süre"}
          >
            {formatTime(remaining !== null ? remaining : elapsed)}
          </span>
          <button onClick={requestFinish} className="text-base font-bold text-brand underline">Bitir</button>
        </div>
      </div>
      <div className="mb-4 h-2 overflow-hidden rounded-full bg-brand/10" aria-hidden>
        <div className="h-full bg-brand transition-all" style={{ width: `${((index + 1) / questions.length) * 100}%` }} />
      </div>

      <QuestionView
        key={q.id}
        question={q}
        selected={answers[q.id] ?? null}
        reveal={study && locked}
        disabled={locked}
        onSelect={select}
      />

      {!study && (
        <nav className="mt-5 flex flex-wrap gap-2" aria-label="Soru paleti">
          {questions.map((x, i) => {
            const answered = answers[x.id] !== undefined;
            return (
              <button
                key={x.id}
                onClick={() => goTo(i)}
                aria-label={`Soru ${i + 1}${answered ? ", cevaplandı" : ""}${flags.has(x.id) ? ", işaretli" : ""}`}
                className={`relative grid h-11 w-11 place-items-center rounded-xl font-bold ring-2 ${
                  i === index ? "ring-brand" : "ring-transparent"
                } ${answered ? "bg-brand text-white" : "bg-white text-ink"}`}
              >
                {i + 1}
                {flags.has(x.id) && <span className="absolute -right-1 -top-1 h-3.5 w-3.5 rounded-full bg-sun ring-2 ring-white" />}
              </button>
            );
          })}
        </nav>
      )}

      <div className="fixed inset-x-0 bottom-0 z-10 border-t border-brand/10 bg-white px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div className="mx-auto flex max-w-3xl gap-2">
          <button className="btn btn-ghost !w-auto flex-1" onClick={() => goTo(index - 1)} disabled={index === 0}>Önceki</button>
          <button
            className={`btn !w-auto flex-1 ${flags.has(q.id) ? "btn-sun" : "btn-ghost"}`}
            onClick={toggleFlag}
            aria-pressed={flags.has(q.id)}
          >
            {flags.has(q.id) ? "İşaretli" : "İşaretle"}
          </button>
          {isLast ? (
            <button className="btn btn-primary !w-auto flex-1" onClick={requestFinish}>Bitir</button>
          ) : (
            <button className="btn btn-primary !w-auto flex-1" onClick={() => goTo(index + 1)}>Sonraki</button>
          )}
        </div>
      </div>

      {confirming && (
        <div className="fixed inset-0 z-20 grid place-items-center bg-ink/60 p-5" role="dialog" aria-modal="true">
          <div className="card w-full max-w-sm space-y-4">
            <h2 className="text-xl font-extrabold">Bitirmek istiyor musun?</h2>
            <p className="text-lg">
              {blanks > 0 && <>{blanks} soru boş. </>}
              {flags.size > 0 && <>{flags.size} soru işaretli. </>}
              Bitirirsen cevaplar kaydedilir.
            </p>
            <div className="flex gap-2">
              <button className="btn btn-ghost !w-auto flex-1" onClick={() => setConfirming(false)}>Devam et</button>
              <button className="btn btn-primary !w-auto flex-1" onClick={doFinish}>Bitir</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
