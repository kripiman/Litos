import { StoreButtons } from './StoreButtons';

export function DownloadCta() {
  return (
    <section aria-labelledby="descarga-title" className="border-t border-line bg-vitrine/40 py-24">
      <div className="mx-auto flex max-w-3xl flex-col items-center px-6 text-center">
        <h2 id="descarga-title" className="font-serif text-3xl text-paper sm:text-4xl">
          Llévala en la mochila a tu próxima salida
        </h2>
        <p className="mt-4 text-paper-muted">
          Litos usa la cámara de tu teléfono. Cuando se publique, la encontrarás en Google Play y
          App Store.
        </p>
        <div className="mt-8">
          <StoreButtons align="center" />
        </div>
      </div>
    </section>
  );
}
