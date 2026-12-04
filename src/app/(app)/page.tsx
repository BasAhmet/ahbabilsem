"use client";

import { useAuth } from "@/context/AuthProvider";
import { Card } from "@/components/ui";

export default function AnaSayfa() {
  const { profile } = useAuth();
  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-black">Merhaba {profile?.studentName}!</h1>
      <Card>
        <p className="text-lg">
          Giriş ve profil akışı hazır. Konu bazlı çalışma, deneme sınavı ve istatistikler sonraki aşamalarda burada olacak.
        </p>
      </Card>
    </div>
  );
}
