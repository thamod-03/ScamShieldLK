"use client";

import { useState, type ComponentProps } from "react";
import { Eye, EyeOff } from "lucide-react";
import { useLocale } from "../localization/locale-provider";
import { cn } from "../../lib/cn";
import { Input } from "../ui";

/** Password field with a show/hide toggle. Pass the props a Field gives its control. */
export function PasswordInput({ id, className, ...props }: Omit<ComponentProps<"input">, "type"> & { id: string }) {
  const { t } = useLocale();
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative">
      <Input {...props} id={id} type={visible ? "text" : "password"} maxLength={props.maxLength ?? 1024} className={cn("pr-14", className)} />
      <button
        type="button"
        aria-controls={id}
        aria-pressed={visible}
        aria-label={visible ? t("hidePassword") : t("showPassword")}
        onClick={() => setVisible((current) => !current)}
        className="absolute top-0 right-0 grid min-h-touch min-w-touch place-items-center rounded-lg text-on-surface-variant hover:text-on-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-container"
      >
        {visible ? <EyeOff size={20} aria-hidden="true" /> : <Eye size={20} aria-hidden="true" />}
      </button>
    </div>
  );
}
