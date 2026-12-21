"use client";

import Link from "next/link";
import { LogIn } from "lucide-react";
import { useEffect, useState, type MouseEvent, type ReactNode } from "react";
import { useSession } from "@/components/auth/use-session";
import { Button } from "@/components/ui/button";
import { authorizeToolDownload } from "@/lib/tools/download-client";

const draftLifetime = 30 * 60_000;

function draftKey(path: string) {
  return `cv-document-draft:${path}`;
}

export function takeDocumentDraft<T>(path: string): { data: T; showPreview: boolean } | undefined {
  const url = new URL(window.location.href);
  const showPreview = url.searchParams.get("restoreDraft") === "1";
  if (showPreview) {
    url.searchParams.delete("restoreDraft");
    window.history.replaceState(window.history.state, "", url);
  }
  try {
    const saved = sessionStorage.getItem(draftKey(path));
    sessionStorage.removeItem(draftKey(path));
    if (!saved) return;
    const draft = JSON.parse(saved) as { expiresAt: number; data: T };
    if (draft.expiresAt > Date.now()) return { data: draft.data, showPreview };
  } catch {
    // The builder remains usable with tab storage disabled.
  }
}

export function useDocumentDownload() {
  const { refresh } = useSession();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function run(exportDocument: () => void | Promise<void>) {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      if (await authorizeToolDownload(true)) {
        await exportDocument();
      } else {
        setError("Sign in to download your document.");
        await refresh();
      }
    } catch {
      setError("Could not start the download. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return { busy, error, run };
}

export function DocumentDownloadActions({ path, draft, children }: {
  path: string; draft: object; children: ReactNode;
}) {
  const { user, loading, refresh } = useSession();
  const [error, setError] = useState("");
  useEffect(() => {
    if (!error) return;
    const checkSession = () => { void refresh(); };
    window.addEventListener("focus", checkSession);
    return () => window.removeEventListener("focus", checkSession);
  }, [error, refresh]);

  if (loading) return <p role="status" className="text-xs text-muted-foreground">Checking sign-in…</p>;
  if (user && user.role !== "GUEST" && user.sub !== "demo") return children;

  const next = encodeURIComponent(`${path}?restoreDraft=1#document-preview`);
  function saveDraft(event: MouseEvent<HTMLAnchorElement>) {
    if (error) return;
    try {
      sessionStorage.setItem(draftKey(path), JSON.stringify({ data: draft, expiresAt: Date.now() + draftLifetime }));
    } catch {
      event.preventDefault();
      setError("This browser could not keep the draft. Use either link to open a new tab, then return here to download.");
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        <Button asChild size="sm">
          <Link href={`/auth/sign-up?next=${next}`} onClick={saveDraft} target={error ? "_blank" : undefined} rel={error ? "noopener" : undefined}>
            <LogIn aria-hidden="true" /> Create free account
          </Link>
        </Button>
        <Button asChild variant="outline" size="sm">
          <Link href={`/auth/sign-in?next=${next}`} onClick={saveDraft} target={error ? "_blank" : undefined} rel={error ? "noopener" : undefined}>Sign in</Link>
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">Sign in to download for free.</p>
      {error && <p role="alert" className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
