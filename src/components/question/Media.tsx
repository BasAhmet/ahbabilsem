/* Görseller https URL'si veya data: URI olabilir; next/image yerine düz <img> kullanılır. */
export default function Media({ src, alt, className = "" }: { src: string; alt: string; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} draggable={false} className={`mx-auto block h-auto max-w-full select-none object-contain ${className}`} />
  );
}
