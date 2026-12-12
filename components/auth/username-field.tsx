"use client";

import { useState, useTransition } from "react";
import { checkUsername, type UsernameCheck } from "../../lib/auth/actions";
import { normalizeUsername, type UsernameIssue } from "../../lib/auth/username";
import { authCopy } from "../../messages/auth";
import { useLocale } from "../localization/locale-provider";
import { Field, Input } from "../ui";

/** Username input that checks format and availability when the person leaves the field. */
export function UsernameField({ id, defaultValue = "", serverIssue, disabled }: {
  id: string;
  defaultValue?: string;
  /** Issue returned by the last submit, shown until the person edits the field again. */
  serverIssue?: UsernameIssue;
  disabled?: boolean;
}) {
  const { locale } = useLocale();
  const text = authCopy[locale];
  const [check, setCheck] = useState<UsernameCheck | null>(null);
  const [checkedFor, setCheckedFor] = useState("");
  const [edited, setEdited] = useState(false);
  const [checking, startCheck] = useTransition();

  function onBlur(value: string) {
    const username = normalizeUsername(value);
    if (!username || username === checkedFor) return;
    setCheckedFor(username);
    startCheck(async () => setCheck(await checkUsername(username)));
  }

  const issue = !edited && serverIssue ? serverIssue : check && check !== "available" && check !== "unavailable" ? check : undefined;
  const status = checking ? text.usernameChecking
    : check === "available" && !issue ? text.usernameAvailable
      : check === "unavailable" ? text.usernameCheckUnavailable : "";

  return (
    <div className="grid gap-1">
      <Field id={id} label={text.usernameLabel} required hint={text.usernameHint} error={issue ? text.usernameIssues[issue] : undefined}>
        {(props) => (
          <Input
            {...props}
            name="username"
            autoComplete="nickname"
            autoCapitalize="none"
            spellCheck={false}
            maxLength={20}
            placeholder={text.usernamePlaceholder}
            defaultValue={defaultValue}
            disabled={disabled}
            onChange={() => { setEdited(true); setCheck(null); setCheckedFor(""); }}
            onBlur={(event) => onBlur(event.target.value)}
          />
        )}
      </Field>
      <p aria-live="polite" className="m-0 min-h-5 text-body-sm text-on-surface-variant">{status}</p>
    </div>
  );
}
