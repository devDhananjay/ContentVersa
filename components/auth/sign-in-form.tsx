"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { AlertCircle, Eye, EyeOff, Loader2, Lock, LogIn, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GlassSuggestions } from "@/components/ui/glass-suggestions";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authReturnPath } from "@/lib/auth/return-path";
import { LocaleLink } from "@/components/i18n/locale-link";
import { SocialButtons } from "@/components/auth/social-buttons";
import {
  clearRememberedCredentials,
  getLoginSuggestions,
  getRememberedCredentials,
  isRememberMeEnabled,
  setRememberedCredentials,
} from "@/lib/auth/remembered-login";
import { useDictionary } from "@/components/i18n/use-dictionary";

const OAUTH_ERROR_MESSAGES: Record<string, string> = {
  missing_code: "Google did not return an authorization code.",
  state_mismatch: "Sign-in session expired. Please try again.",
  google_exchange_failed: "Could not exchange Google's response. Please retry.",
  no_email: "Your Google account did not return an email.",
  account_inactive:
    "This account is inactive. Contact support if you need access.",
};

export function SignInForm() {
  const { t } = useDictionary();
  const router = useRouter();
  const search = useSearchParams();
  const oauthError = search.get("error");
  const next = authReturnPath(search.get("next"));
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [rememberMe, setRememberMe] = React.useState(false);
  const [suggestions, setSuggestions] = React.useState<string[]>([]);
  const [show, setShow] = React.useState(false);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(
    oauthError
      ? OAUTH_ERROR_MESSAGES[oauthError] || t("auth.oauthFailed")
      : null
  );

  React.useEffect(() => {
    const saved = getRememberedCredentials();
    if (saved) {
      setEmail(saved.identifier);
      if (saved.password) setPassword(saved.password);
    }
    setRememberMe(isRememberMeEnabled());
    setSuggestions(getLoginSuggestions());
  }, []);

  React.useEffect(() => {
    fetch("/api/auth/me", { credentials: "include" })
      .then((r) => r.json())
      .then((data: { user: unknown }) => {
        if (data.user) router.replace(next);
      })
      .catch(() => {});
  }, [router, next]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/sign-in", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json()) as { error?: string; role?: string };
      if (!res.ok) throw new Error(data.error || t("auth.signInFailed"));

      if (rememberMe) {
        setRememberedCredentials(email.trim(), password);
      } else {
        clearRememberedCredentials();
      }

      const adminRoles = ["MODERATOR", "ADMIN", "SUPER_ADMIN"];
      const dest =
        adminRoles.includes(data.role ?? "") && next === "/dashboard"
          ? "/admin/moderation"
          : next;
      window.location.href = dest;
    } catch (err) {
      setError(err instanceof Error ? err.message : t("auth.signInFailed"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <div className="flex items-center gap-3.5">
        <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[#20212b] text-[#f4c98d] shadow-md dark:bg-[#f0c992] dark:text-[#20212b]" aria-hidden="true">
          <LogIn className="size-5" />
        </span>
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#94601f] dark:text-[#e8bf87]">
            ContentVerse account
          </p>
          <h1 className="font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
            {t("auth.welcomeBack")}
          </h1>
        </div>
      </div>
      <p className="text-muted-foreground mt-2 text-sm">{t("auth.subtitleSignIn")}</p>

      <div className="mt-6">
        <SocialButtons next={next} />
      </div>

      <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground">
        <div className="flex-1 h-px bg-border" />
        {t("auth.orWithEmail")}
        <div className="flex-1 h-px bg-border" />
      </div>

      <form onSubmit={onSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="email">{t("auth.email")}</Label>
          <GlassSuggestions
            id="email"
            name="email"
            label={t("auth.email")}
            autoComplete={rememberMe ? "username" : "off"}
            placeholder="you@email.com or username"
            value={email}
            onChange={setEmail}
            suggestions={suggestions}
            icon={Mail}
            required
          />
        </div>
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label htmlFor="password">{t("auth.password")}</Label>
            <Link
              href="/auth/forgot-password"
              className="text-xs text-muted-foreground hover:text-foreground"
            >
              {t("auth.forgotPassword")}
            </Link>
          </div>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input
              id="password"
              name="password"
              type={show ? "text" : "password"}
              autoComplete={rememberMe ? "current-password" : "off"}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="pl-9 pr-10"
              required
            />
            <button
              type="button"
              onClick={() => setShow((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            >
              {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <label className="flex items-center gap-2.5 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            className="h-4 w-4 rounded border-border text-neon-purple focus:ring-neon-purple/40"
          />
          <span className="text-sm text-muted-foreground">{t("auth.rememberMe")}</span>
        </label>

        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 p-3 text-xs text-destructive" role="alert">
            <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <Button
          type="submit"
          size="lg"
          className="h-11 w-full gap-2 rounded-xl bg-[#20212b] text-white shadow-sm transition-colors hover:bg-[#343542] dark:bg-[#f0c992] dark:text-[#20212b] dark:hover:bg-[#f7d9b1]"
          disabled={loading}
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <LogIn className="h-4 w-4" />}
          {loading ? t("auth.signingIn") : t("auth.signIn")}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted-foreground">
        {t("auth.newHere")}{" "}
        <LocaleLink href={`/auth/sign-up?next=${encodeURIComponent(next)}`} className="font-medium text-foreground hover:underline">
          {t("auth.createAccount")}
        </LocaleLink>
      </p>
    </motion.div>
  );
}
