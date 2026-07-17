import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import OfflineBanner from '@/components/OfflineBanner';

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  const { data: partner } = await supabase
    .from('profiles')
    .select('id')
    .neq('id', user.id)
    .single();

  const partnerId = partner?.id ?? '';

  return (
    <>
      <OfflineBanner />
      <div className="flex min-h-dvh flex-col">
        <header className="border-b border-rose-light/50 bg-white/70 px-4 py-3 backdrop-blur-sm">
          <nav className="flex items-center justify-between">
            <Link href="/" className="flex items-center gap-2">
              <Image
                src="/icons/logo.png"
                alt="Aurore"
                width={28}
                height={28}
                className="rounded-lg"
              />
              <span className="text-lg font-bold text-rose-dark">Aurore</span>
            </Link>
            <div className="flex items-center gap-4 text-sm">
              <Link
                href="/chat"
                className="text-warm-muted transition-colors hover:text-rose-dark"
              >
                Tchat
              </Link>
              <Link
                href="/localisation"
                className="text-warm-muted transition-colors hover:text-rose-dark"
              >
                Localisation
              </Link>
              <Link
                href="/settings"
                className="text-warm-muted transition-colors hover:text-rose-dark"
              >
                Réglages
              </Link>
            </div>
          </nav>
        </header>
        <main className="flex flex-1 flex-col">
          {children}
        </main>
      </div>
    </>
  );
}
