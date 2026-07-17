import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import SettingsClient from './SettingsClient';

export default async function SettingsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  return (
    <SettingsClient
      userId={user.id}
      currentName={profile?.display_name ?? ''}
      currentEmoji={profile?.avatar_emoji ?? '🙂'}
      currentTimezone={profile?.timezone ?? 'Europe/Paris'}
    />
  );
}
