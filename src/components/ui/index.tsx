import type {
  ButtonHTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
} from "react";

type Variant = "primary" | "secondary" | "ghost";

const base =
  "inline-flex min-h-[52px] items-center justify-center rounded-xl2 px-6 text-lg font-extrabold transition active:translate-y-[2px] disabled:opacity-60 disabled:pointer-events-none focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-ink";
const variants: Record<Variant, string> = {
  primary: "bg-sun text-ink shadow-chunky hover:bg-sun-dark active:shadow-none",
  secondary: "bg-white text-ink border-2 border-ink/15 shadow-chunky active:shadow-none hover:bg-sky-soft",
  ghost: "text-ink-soft hover:bg-sky-soft",
};

export function Button({
  variant = "primary",
  className = "",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return <button className={`${base} ${variants[variant]} ${className}`} {...props} />;
}

export function Field({
  label,
  hint,
  error,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-base font-bold text-ink">{label}</span>
      {children}
      {hint && !error && <span className="mt-1 block text-sm text-ink-soft">{hint}</span>}
      {error && <span className="mt-1 block text-sm font-semibold text-coral">{error}</span>}
    </label>
  );
}

const inputCls =
  "min-h-[52px] w-full rounded-xl2 border-2 border-ink/15 bg-white px-4 text-lg text-ink placeholder:text-ink-faint focus:border-ink focus:outline-none";

export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={`${inputCls} ${props.className ?? ""}`} />;
}

export function Select(props: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={`${inputCls} ${props.className ?? ""}`} />;
}

export function Alert({ children }: { children: ReactNode }) {
  return (
    <div role="alert" className="rounded-xl2 bg-coral-soft px-4 py-3 font-semibold text-ink">
      {children}
    </div>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-xl2 border-2 border-ink/10 bg-white p-5 shadow-chunky ${className}`}>
      {children}
    </div>
  );
}
