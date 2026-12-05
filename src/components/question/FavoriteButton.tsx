"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { getFavoriteIds, setFavorite } from "@/lib/favorites";

export default function FavoriteButton({ questionId }: { questionId: string }) {
  const { user } = useAuth();
  const [fav, setFav] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let on = true;
    if (user) getFavoriteIds(user.uid).then((s) => on && setFav(s.has(questionId))).catch(() => {});
    return () => { on = false; };
  }, [user, questionId]);

  async function toggle() {
    if (!user || busy) return;
    setBusy(true);
    const next = !fav;
    setFav(next);
    try {
      await setFavorite(user.uid, questionId, next);
    } catch {
      setFav(!next);
    } finally {
      setBusy(false);
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={fav}
      aria-label={fav ? "Favorilerden çıkar" : "Favorilere ekle"}
      className="absolute right-3 top-3 grid h-11 w-11 place-items-center rounded-full bg-paper ring-2 ring-brand/15"
    >
      <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden>
        <path
          d="M12 2.8l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.6l-5.9 3.2 1.2-6.5L2.5 9.7l6.6-.9z"
          fill={fav ? "#FFC83D" : "none"}
          stroke={fav ? "#E6AC14" : "#2F3592"}
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
}
