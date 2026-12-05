"use client";

import { GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { authErrorMessage } from "@/lib/auth-errors";

export default function GoogleButton({ onError, onDone }: { onError: (m: string) => void; onDone: () => void }) {
  async function go() {
    try {
      await signInWithPopup(auth, new GoogleAuthProvider());
      onDone();
    } catch (e) {
      onError(authErrorMessage(e));
    }
  }
  return (
    <button type="button" onClick={go} className="btn btn-ghost">
      Google ile devam et
    </button>
  );
}
