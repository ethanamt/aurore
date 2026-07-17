import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import LocationClient from './LocationClient';

export default async function LocationPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  const { data: profiles } = await supabase
    .from('profiles')
    .select('id, display_name, avatar_emoji, timezone, last_location');

  const me = profiles?.find((p) => p.id === user.id);
  const partner = profiles?.find((p) => p.id !== user.id);

  return (
    <LocationClient
      userId={user.id}
      myName={me?.display_name ?? ''}
      myLocation={me?.last_location ?? null}
      myTimezone={me?.timezone ?? 'Europe/Paris'}
      partnerName={partner?.display_name ?? ''}
      partnerLocation={partner?.last_location ?? null}
      partnerTimezone={partner?.timezone ?? 'America/Toronto'}
    />
  );
}
