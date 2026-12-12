"use client";

import { useActionState, useEffect, useState } from "react";
import { AtSign } from "lucide-react";
import { loadMyProfile, saveUsername, type SaveUsernameState } from "../../lib/auth/actions";
import { authCopy } from "../../messages/auth";
import { useLocale } from "../localization/locale-provider";
import { Button, StatusMessage } from "../ui";
import { UsernameField } from "./username-field";

type Versioned = SaveUsernameState & { version: number };
const initial: Versioned = { status: "idle", version: 0 };

async function submitUsername(previous: Versioned, formData: FormData): Promise<Versioned> {
  return { ...(await saveUsername(previous, formData)), version: previous.version + 1 };
}

/** Shows and edits the signed-in person's pseudonymous username on the account page. */
export function UsernameSection() {
  const { locale } = useLocale();
  const text = authCopy[locale];
  const [profile, setProfile] = useState<{ state: "loading" } | { state: "ready"; username: string | null } | { state: "unavailable" }>({ state: "loading" });
  const [state, action, pending] = useActionState(submitUsername, initial);

  // Reload after each successful save so the displayed username is the stored one.
  const savedVersion = state.status === "saved" ? state.version : 0;

  useEffect(() => {
    let active = true;
    void loadMyProfile().then((result) => {
      if (!active) return;
      setProfile(result.status === "ok" ? { state: "ready", username: result.username } : { state: "unavailable" });
    });
    return () => { active = false; };
  }, [savedVersion]);

  const current = profile.state === "ready" ? profile.username : null;
  const issue = state.status === "invalid" || state.status === "reserved" || state.status === "taken" ? state.status : undefined;

  return (
    <section aria-labelledby="account-username-heading" className="grid gap-3 border-t border-outline-variant pt-4">
      <h3 id="account-username-heading" className="m-0 flex items-center gap-2 font-label text-label-lg text-on-surface">
        <AtSign size={16} aria-hidden="true" className="text-primary-container" />{text.accountUsernameTitle}
      </h3>
      {profile.state === "loading" && <StatusMessage state="loading">{text.usernameChecking}</StatusMessage>}
      {profile.state === "unavailable" && <StatusMessage state="error">{text.usernameCheckUnavailable}</StatusMessage>}
      {profile.state === "ready" && (
        <>
          {current
            ? <p className="m-0 font-mono text-body-lg break-all text-on-surface">@{current}</p>
            : <p className="m-0 text-body-md text-on-surface-variant">{text.accountUsernameNone}</p>}
          <p className="m-0 text-body-sm text-on-surface-variant">{text.accountUsernamePrivacy}</p>
          <form action={action} className="grid gap-3 sm:max-w-md">
            <UsernameField key={state.version} id="account-username" defaultValue={state.username ?? current ?? ""} serverIssue={issue} disabled={pending} />
            <div aria-live="polite" className="empty:hidden">
              {state.status === "saved" && <StatusMessage state="success">{text.usernameSaved}</StatusMessage>}
              {(state.status === "unavailable" || state.status === "signed_out") && <StatusMessage state="error">{text.usernameCheckUnavailable}</StatusMessage>}
            </div>
            <Button type="submit" variant="outline" className="justify-self-start" loading={pending}>{text.saveUsername}</Button>
          </form>
        </>
      )}
    </section>
  );
}
