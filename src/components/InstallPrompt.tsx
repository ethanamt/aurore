'use client';

export default function InstallPrompt() {
  return (
    <div className="rounded-2xl border border-rose-light/50 bg-white p-4 text-center text-sm">
      <p className="mb-2 font-semibold text-warm-brown">📲 Installer Aurore</p>
      <p className="leading-relaxed text-warm-muted">
        Pour recevoir les notifications, installe l&apos;app sur ton écran
        d&apos;accueil&nbsp;:
      </p>
      <ol className="mt-2 space-y-1.5 text-left text-warm-muted">
        <li>1. Tape sur <strong className="text-warm-brown">Partager</strong> <span className="text-base">⬆️</span></li>
        <li>
          2. Fais défiler et choisis{' '}
          <strong className="text-warm-brown">Sur l&apos;écran d&apos;accueil</strong>
        </li>
        <li>3. Tape <strong className="text-warm-brown">Ajouter</strong> en haut à droite</li>
      </ol>
    </div>
  );
}
