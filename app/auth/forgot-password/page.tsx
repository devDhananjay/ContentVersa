import type { Metadata } from "next";
import Link from "next/link";
import { KeyRound, Mail, ArrowLeft } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { buildMetadata } from "@/lib/seo";
import { CONTACT_EMAIL } from "@/lib/site-contact";

export const metadata: Metadata = buildMetadata({
  title: "Forgot Password — ContentVerse India",
  description: "Recover access to your ContentVerse India account via Google Sign-In or official support.",
  path: "/auth/forgot-password",
  noIndex: true,
});

export default function ForgotPasswordPage() {
  return (
    <div className="container max-w-md py-16">
      <Card>
        <CardHeader>
          <div className="mb-2 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <KeyRound className="h-5 w-5" />
          </div>
          <CardTitle>Recover your account</CardTitle>
          <CardDescription>
            ContentVerse supports instant Google Sign-In as well as email/password accounts.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 text-sm text-muted-foreground">
          <div className="rounded-xl border bg-muted/30 p-3.5 space-y-1.5">
            <p className="font-medium text-foreground">Signed up with Google?</p>
            <p>
              Go back to Sign In and click <strong>Continue with Google</strong> using the same Gmail address — no password needed.
            </p>
          </div>
          <div className="rounded-xl border bg-muted/30 p-3.5 space-y-1.5">
            <p className="font-medium text-foreground">Need a manual password reset?</p>
            <p>
              Write to our support team from your registered email address and we will verify ownership and help reset your access:
            </p>
            <a
              href={`mailto:${CONTACT_EMAIL}?subject=ContentVerse%20Password%20Reset`}
              className="inline-flex items-center gap-1.5 font-medium text-primary hover:underline"
            >
              <Mail className="h-4 w-4" />
              {CONTACT_EMAIL}
            </a>
          </div>
          <div className="pt-2">
            <Button asChild variant="outline" className="w-full gap-2">
              <Link href="/auth/sign-in">
                <ArrowLeft className="h-4 w-4" />
                Back to Sign In
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
