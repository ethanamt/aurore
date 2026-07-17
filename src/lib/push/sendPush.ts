import webpush from 'web-push';
import { getVapidKeys } from './vapid';
import { createAdminClient } from '@/lib/supabase/server';

let vapidInitialized = false;
function ensureVapid() {
  if (vapidInitialized) return;
  const { subject, publicKey, privateKey } = getVapidKeys();
  webpush.setVapidDetails(subject, publicKey, privateKey);
  vapidInitialized = true;
}

interface PushPayload {
  title: string;
  body: string;
  type: string;
  url: string;
}

export async function sendPushToUser(
  recipientId: string,
  payload: PushPayload,
): Promise<void> {
  ensureVapid();
  const supabase = await createAdminClient();

  const { data: subs, error } = await supabase
    .from('push_subscriptions')
    .select('id, endpoint, p256dh, auth_key')
    .eq('user_id', recipientId);

  if (error || !subs?.length) return;

  const results = await Promise.allSettled(
    subs.map(async (sub) => {
      try {
        await webpush.sendNotification(
          {
            endpoint: sub.endpoint,
            keys: { p256dh: sub.p256dh, auth: sub.auth_key },
          },
          JSON.stringify(payload),
        );
      } catch (err: unknown) {
        const statusCode =
          err && typeof err === 'object' && 'statusCode' in err
            ? (err as { statusCode: number }).statusCode
            : null;
        if (statusCode === 410 || statusCode === 404) {
          await supabase
            .from('push_subscriptions')
            .delete()
            .eq('id', sub.id);
        }
        throw err;
      }
    }),
  );

  const failed = results.filter((r) => r.status === 'rejected');
  if (failed.length > 0) {
    console.warn(
      `${failed.length}/${subs.length} push notifications failed for user ${recipientId}`,
    );
  }
}
