import Image from 'next/image';

type RockImageProps = {
  src: string;
  alt: string;
  size: number;
  className?: string;
};

export function RockImage({ src, alt, size, className = '' }: RockImageProps) {
  const frame = `shrink-0 overflow-hidden rounded-md border border-border bg-muted object-cover ${className}`;

  if (src.startsWith('/')) {
    return <Image src={src} alt={alt} width={size} height={size} className={frame} />;
  }

  return (
    // biome-ignore lint/performance/noImgElement: next.config no declara remotePatterns, así que las URL https que ingresa el administrador no pueden pasar por el optimizador.
    <img
      src={src}
      alt={alt}
      width={size}
      height={size}
      loading="lazy"
      referrerPolicy="no-referrer"
      className={frame}
    />
  );
}
