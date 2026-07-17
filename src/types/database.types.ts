export type ThoughtTypeEnum =
  | 'heyyy'
  | 'en_remise'
  | 'apprecie_fort'
  | 'tout_va_bien'
  | 'manques_sah'
  | 'urgent'
  | 'custom';

export interface Profile {
  id: string;
  display_name: string;
  avatar_emoji: string;
  timezone: string;
  last_location: string | null;
  created_at: string;
}

export interface PushSubscription {
  id: string;
  user_id: string;
  endpoint: string;
  p256dh: string;
  auth_key: string;
  created_at: string;
}

export interface Thought {
  id: string;
  sender_id: string;
  recipient_id: string;
  type: ThoughtTypeEnum;
  message: string | null;
  created_at: string;
  read_at: string | null;
}

export interface Message {
  id: string;
  sender_id: string;
  recipient_id: string;
  content: string;
  created_at: string;
  read_at: string | null;
}
