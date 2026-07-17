import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { sendPushToUser } from '@/lib/push/sendPush';
import { APP_NAME, THOUGHT_LABELS, type ThoughtType } from '@/lib/config';

interface ThoughtPayload {
  type: ThoughtType;
  message?: string;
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

    const { type, message, recipient_id } =
      (await request.json()) as ThoughtPayload;

    if (!type || !recipient_id) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 },
      );
    }

    const { data, error } = await supabase
      .from('thoughts')
      .insert({
        sender_id: user.id,
        recipient_id,
        type,
        message: message ?? null,
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Build push payload
    const tag = type as string;
    const label =
      tag === 'custom' && message
        ? 'Message personnalisé'
        : tag === 'urgent'
          ? `‼️ Urgent`
          : THOUGHT_LABELS[tag as keyof typeof THOUGHT_LABELS]?.label ?? 'Pensée';
    const body = message ?? label;
    const isUrgent = type === 'urgent';

    await sendPushToUser(recipient_id, {
      title: isUrgent ? `‼️ Urgent de ${user.email ?? APP_NAME}` : `${user.email ?? ''} pense à toi`,
      body,
      type: tag,
      url: '/',
    }).catch(() => {});

    return NextResponse.json(data);
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
