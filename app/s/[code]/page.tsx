import { notFound, redirect } from "next/navigation";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function ShortLinkRedirectPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  if (!/^[A-Za-z0-9_-]{4,16}$/.test(code) || !isDatabaseConfigured()) {
    notFound();
  }

  const key = `shorturl.${code}`;
  const row = await prisma.siteSetting.findUnique({ where: { key }, select: { valueJson: true } });
  const data = row?.valueJson as { targetUrl?: string; active?: boolean; clicks?: number } | undefined;
  if (!data?.active || !data.targetUrl) {
    notFound();
  }

  await prisma.siteSetting
    .update({
      where: { key },
      data: { valueJson: { ...data, clicks: (data.clicks ?? 0) + 1 } },
    })
    .catch(() => null);

  redirect(data.targetUrl);
}
