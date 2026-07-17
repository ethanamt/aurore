import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import ChatClient from './ChatClient';

export default async function ChatPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  const { data: partner } = await supabase
    .from('profiles')
    .select('id, display_name')
    .neq('id', user.id)
    .single();

  if (!partner) {
    return (
      <div className="flex flex-1 items-center justify-center px-6 py-12">
        <p className="text-sm text-white/40">En attente du second profil...</p>
      </div>
    );
  }

  return (
    <ChatClient
      userId={user.id}
      partnerId={partner.id}
      partnerName={partner.display_name}
    />
  );
}
