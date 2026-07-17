import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import Image from 'next/image';

export default async function LoginPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) redirect('/');

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center px-6">
      <div className="w-full max-w-sm">
        <div className="mb-10 text-center">
          <div className="mb-4 inline-flex h-20 w-20 items-center justify-center">
            <Image
              src="/icons/logo.png"
              alt="Aurore"
              width={80}
              height={80}
              className="rounded-2xl"
            />
          </div>
          <h1 className="text-3xl font-bold text-warm-brown">Aurore</h1>
          <p className="mt-2 text-sm text-warm-muted">
            Pour rester connectés, même à distance
          </p>
        </div>

        <form
          action={async (formData: FormData) => {
            'use server';
            const supabase = await createClient();
            const email = formData.get('email') as string;
            const password = formData.get('password') as string;

            const { error } = await supabase.auth.signInWithPassword({
              email,
              password,
            });

            if (error) {
              console.error('Login failed:', error.message);
            }
            redirect('/');
          }}
          className="space-y-4"
        >
          <div className="space-y-1">
            <label className="text-xs font-medium text-warm-muted">Email</label>
            <input
              name="email"
              type="email"
              placeholder="ton@email.com"
              required
              className="w-full rounded-xl border border-rose-light/60 bg-white px-4 py-3 text-sm text-warm-brown placeholder-warm-muted/40 outline-none transition-colors focus:border-rose"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium text-warm-muted">Mot de passe</label>
            <input
              name="password"
              type="password"
              placeholder="••••••••"
              required
              className="w-full rounded-xl border border-rose-light/60 bg-white px-4 py-3 text-sm text-warm-brown placeholder-warm-muted/40 outline-none transition-colors focus:border-rose"
            />
          </div>
          <button
            type="submit"
            className="w-full rounded-xl bg-gradient-to-r from-rose to-rose-dark py-3 text-sm font-semibold text-white shadow-sm shadow-rose/20 transition-opacity hover:opacity-90"
          >
            Se connecter
          </button>
        </form>
      </div>
    </div>
  );
}
