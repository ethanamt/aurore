import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { sendPushToUser } from '@/lib/push/sendPush';

interface MessagePayload {
  content: string;
  recipient_id: string;
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { content, recipient_id } =
      (await request.json()) as MessagePayload;

    if (!content?.trim() || !recipient_id) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 },
      );
    }

    const { data, error } = await supabase
      .from('messages')
      .insert({
        sender_id: user.id,
        recipient_id,
        content,
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Get sender display name
    const { data: profile } = await supabase
      .from('profiles')
      .select('display_name')
      .eq('id', user.id)
      .single();

    const senderName = profile?.display_name ?? user.email ?? 'Quelqu\'un';
    const truncatedBody =
      content.length > 80 ? content.slice(0, 77) + '...' : content;

    await sendPushToUser(recipient_id, {
      title: senderName,
      body: truncatedBody,
      type: 'message',
      url: '/chat',
    }).catch(() => {});

    return NextResponse.json(data);
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
