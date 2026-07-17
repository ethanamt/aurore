import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import DashboardClient from './DashboardClient';

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  const { data: profiles } = await supabase
    .from('profiles')
    .select('id, display_name, avatar_emoji, last_location');

  const me = profiles?.find((p) => p.id === user.id);
  const partner = profiles?.find((p) => p.id !== user.id);

  if (!partner) {
    return (
      <div className="flex flex-1 items-center justify-center px-6 py-12">
        <p className="text-center text-sm text-white/40">
          En attente du second profil…
        </p>
      </div>
    );
  }

  return (
    <DashboardClient
      userId={user.id}
      partnerId={partner.id}
      myName={me?.display_name ?? user.email ?? ''}
      partnerName={partner.display_name}
      partnerEmoji={partner.avatar_emoji}
      partnerLocation={partner.last_location}
    />
  );
}
