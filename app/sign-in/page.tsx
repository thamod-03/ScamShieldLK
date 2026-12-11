"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { ShieldCheck } from "lucide-react";

type Mode = "signin" | "signup";

export default function SignInPage() {
  const [mode, setMode] = useState<Mode>("signin");
  const [message, setMessage] = useState("");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("Account access is not connected yet. Your details have not been sent or saved.");
  }

  return <main className="min-h-screen bg-[#f5f8fb] text-[#26364a]">
    <header className="border-b border-[#dce6ef] bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
        <Link href="/" className="flex items-center gap-2.5 font-bold text-[#10243e]">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#10243e] text-[#6de2dd]"><ShieldCheck size={22}/></span>
          <span>ScamShield <span className="text-[#1688a7]">LK</span></span>
        </Link>
        <div className="flex items-center gap-3 text-sm"><span className="hidden text-[#687b90] sm:inline">English</span><button className="rounded-md px-2 py-1 text-[#1769aa]">සිංහල</button><button className="rounded-md px-2 py-1 text-[#1769aa]">தமிழ்</button></div>
      </div>
    </header>
    <div className="mx-auto grid max-w-6xl gap-10 px-5 py-10 md:grid-cols-[1fr_440px] md:items-center md:py-16">
      <section className="max-w-xl">
        <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-[#1769aa]">Your progress, in one place</p>
        <h1 className="mb-4 text-4xl font-bold leading-tight tracking-tight text-[#10243e]">A safer digital journey starts here.</h1>
        <p className="mb-8 max-w-lg leading-7 text-[#687b90]">An account is optional for checking messages and exploring public learning content. Sign in to keep your learning progress and manage report follow-up.</p>
        <div className="rounded-xl border border-[#cfe9df] bg-[#eef8f5] p-4 text-sm leading-6 text-[#315d50]">
          <strong className="block text-[#176c56]">Your banking details stay yours</strong>
          ScamShield will never ask for your bank password, OTP, PIN, or payment details.
        </div>
      </section>
      <section className="rounded-2xl border border-[#dce6ef] bg-white p-6 shadow-[0_12px_35px_rgba(16,36,62,0.08)] sm:p-8">
        <div className="mb-6"><h2 className="text-2xl font-bold text-[#10243e]">Welcome</h2><p className="mt-1 text-sm text-[#687b90]">Sign in or create your ScamShield account.</p></div>
        <div className="mb-6 grid grid-cols-2 gap-1 rounded-xl bg-[#f1f6fb] p-1" role="tablist" aria-label="Account access">
          <button type="button" role="tab" aria-selected={mode === "signin"} onClick={() => {setMode("signin");setMessage("")}} className={`min-h-11 rounded-lg px-3 py-2 text-sm font-semibold ${mode === "signin" ? "bg-white text-[#1769aa] shadow-sm" : "text-[#687b90]"}`}>Sign in</button>
          <button type="button" role="tab" aria-selected={mode === "signup"} onClick={() => {setMode("signup");setMessage("")}} className={`min-h-11 rounded-lg px-3 py-2 text-sm font-semibold ${mode === "signup" ? "bg-white text-[#1769aa] shadow-sm" : "text-[#687b90]"}`}>Create account</button>
        </div>
        <form onSubmit={submit} className="space-y-4">
          {mode === "signup" && <Field label="Name (optional)" name="name" type="text" autoComplete="name"/>}
          <Field label="Email address" name="email" type="email" autoComplete="email" required/>
          <Field label="Password" name="password" type="password" autoComplete={mode === "signin" ? "current-password" : "new-password"} required hint={mode === "signup" ? "At least 8 characters, including a letter and a number." : undefined}/>
          {mode === "signup" && <Field label="Confirm password" name="confirm-password" type="password" autoComplete="new-password" required/>}
          {mode === "signup" && <p className="rounded-lg bg-[#f1f6fb] p-3 text-xs leading-5 text-[#687b90]">Email verification may be required after account creation to confirm your address.</p>}
          <button type="submit" className="min-h-12 w-full rounded-lg bg-[#1769aa] px-5 py-3 font-semibold text-white hover:bg-[#12598f]">{mode === "signin" ? "Sign in" : "Create account"}</button>
          {message && <p role="status" className="rounded-lg border border-[#ead8b6] bg-[#fff9ed] p-3 text-sm text-[#765316]">{message}</p>}
        </form>
        <div className="mt-5 text-center"><Link href="/" className="inline-flex min-h-11 items-center px-3 text-sm font-semibold text-[#1769aa] hover:underline">Continue without signing in →</Link></div>
        <p className="mt-4 border-t border-[#edf1f5] pt-4 text-center text-xs text-[#687b90]">By continuing, you agree to our <a href="#terms" className="text-[#1769aa] underline">Terms</a> and <a href="#privacy" className="text-[#1769aa] underline">Privacy Policy</a>.</p>
      </section>
    </div>
    <footer className="mx-auto max-w-6xl px-5 pb-8 text-center text-xs text-[#8290a0]">ScamShield LK · Digital safety for everyone</footer>
  </main>;
}

function Field({label,name,type,autoComplete,required,hint}:{label:string;name:string;type:string;autoComplete:string;required?:boolean;hint?:string}) {
  return <div className="space-y-1.5"><label htmlFor={name} className="block text-sm font-semibold text-[#26364a]">{label}</label><input id={name} name={name} type={type} autoComplete={autoComplete} required={required} minLength={type === "password" ? 8 : undefined} className="min-h-11 w-full rounded-lg border border-[#cbd7e2] bg-white px-3.5 py-2.5 text-sm outline-none focus:border-[#1769aa] focus:ring-2 focus:ring-[#1769aa]/20"/>{hint&&<p className="text-xs text-[#687b90]">{hint}</p>}</div>;
}
