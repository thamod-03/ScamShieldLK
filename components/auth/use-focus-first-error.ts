"use client";

import { useEffect } from "react";

/** After a failed submit, move focus to the first invalid field so keyboard and screen-reader users land on the problem. */
export function useFocusFirstError(formId: string, trigger: unknown) {
  useEffect(() => {
    const invalid = document.querySelector<HTMLElement>(`#${formId} [aria-invalid="true"]`);
    invalid?.focus();
  }, [formId, trigger]);
}
