"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useLocale } from "../localization/locale-provider";
import { createClient } from "../../lib/supabase/client";

export function AccountControl() {
  const { t } = useLocale();
  const [configured] = useState(() => Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  ));
  const [signedIn, setSignedIn] = useState(false);
  const [pending, setPending] = useState(false);
  const [signOutFailed, setSignOutFailed] = useState(false);

  useEffect(() => {
    if (!configured) return;
    const supabase = createClient();
    if (!supabase) return;

    let mounted = true;
    void supabase.auth.getUser().then(({ data, error }) => {
      if (mounted) setSignedIn(!error && Boolean(data.user));
    }).catch(() => {
      if (mounted) setSignedIn(false);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (mounted) setSignedIn(Boolean(session?.user));
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [configured]);

  async function handleSignOut() {
    const supabase = createClient();
    if (!supabase || pending) return;
    setPending(true);
    try {
      const { error } = await supabase.auth.signOut();
      if (error) setSignOutFailed(true);
      else {
        setSignedIn(false);
        setSignOutFailed(false);
      }
    } catch {
      setSignOutFailed(true);
    } finally {
      setPending(false);
    }
  }

  if (!configured || !signedIn) {
    return <Link className="button button-outline" href="/sign-in">{t("signIn")}</Link>;
  }

  return (
    <>
      {signOutFailed && <span className="signin-inline-error" role="alert">{t("signOutFailed")}</span>}
      <Link className="button button-outline" href="/account">{t("accountSettings")}</Link>
      <button className="button button-outline" type="button" onClick={handleSignOut} disabled={pending}>
        {pending ? t("signOutLoading") : t("signOut")}
      </button>
    </>
  );
}
