export default function Spinner({ label = "Yükleniyor…" }: { label?: string }) {
  return (
    <div role="status" className="flex min-h-[50vh] flex-col items-center justify-center gap-3">
      <div className="h-12 w-12 animate-spin rounded-full border-4 border-brand/20 border-t-brand" />
      <p className="font-semibold text-ink/70">{label}</p>
    </div>
  );
}
