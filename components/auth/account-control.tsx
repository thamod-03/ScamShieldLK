"use client";

import { useEffect, useState } from "react";
import { useLocale } from "../localization/locale-provider";
import { createClient } from "../../lib/supabase/client";
import { cn } from "../../lib/cn";
import { Button, LinkButton } from "../ui";

export function AccountControl({ layout = "row" }: { layout?: "row" | "stack" }) {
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

  const stacked = layout === "stack";

  if (!configured || !signedIn) {
    return <LinkButton href="/sign-in" fullWidth={stacked}>{t("signIn")}</LinkButton>;
  }

  return (
    <div className={cn("flex gap-2", stacked ? "flex-col" : "items-center")}>
      {signOutFailed && <span className="text-body-md text-error" role="alert">{t("signOutFailed")}</span>}
      <LinkButton href="/account" variant="outline" fullWidth={stacked}>{t("accountSettings")}</LinkButton>
      <Button variant="text" onClick={handleSignOut} loading={pending} fullWidth={stacked}>
        {pending ? t("signOutLoading") : t("signOut")}
      </Button>
    </div>
  );
}
