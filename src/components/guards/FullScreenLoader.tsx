export function FullScreenLoader({ label = "Yükleniyor…" }: { label?: string }) {
  return (
    <div className="flex min-h-screen items-center justify-center" role="status">
      <div className="flex flex-col items-center gap-3 text-ink-soft">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-sky-soft border-t-sun" />
        <p className="font-semibold">{label}</p>
      </div>
    </div>
  );
}
