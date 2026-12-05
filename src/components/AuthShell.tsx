export default function AuthShell({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center px-5 py-10">
      <div className="mb-8">
        <div className="mb-4 grid h-16 w-16 grid-cols-2 gap-1.5 rounded-xl2 bg-brand p-2.5" aria-hidden>
          <span className="rounded-md bg-sun" /><span className="rounded-full bg-white" />
          <span className="rounded-full bg-white" /><span className="rounded-md bg-ok" />
        </div>
        <h1 className="text-3xl font-extrabold">{title}</h1>
        {subtitle && <p className="mt-1 text-lg text-ink/70">{subtitle}</p>}
      </div>
      <div className="card space-y-4">{children}</div>
    </main>
  );
}
