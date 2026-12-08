/** Canto rodado tallado: el contorno de una piedra con sus caras de fractura. Siempre acompaña al nombre, por eso es decorativo. */
export function LitosMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      className={className}
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <path d="M9 7.5 19.5 4l8 7.5-2 11L15 28 5 21.5 4.5 12Z" />
      <path d="M9 7.5 14.5 15l5-11M14.5 15 15 28M14.5 15l13-3.5M14.5 15 4.5 12" opacity="0.55" />
    </svg>
  );
}
