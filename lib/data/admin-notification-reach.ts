import "server-only";

import { prisma, isDatabaseConfigured } from "@/lib/prisma";
import { EDITORIAL_PUSH_PREFIX } from "@/lib/notifications/editorial-delivery";
import { BROWSER_ALERT_PREFIX } from "@/lib/tools/browser-alerts";

type NotificationReach = {
  devices: number;
  accountDevices: number;
  accounts: number;
  browserOnlyDevices: number;
  newsletter: number;
  cricket: number;
  trending: number;
  tools: number;
};

export async function getAdminNotificationReach(): Promise<NotificationReach | null> {
  if (!isDatabaseConfigured()) return null;

  try {
    const [reach] = await prisma.$queryRaw<NotificationReach[]>`
      WITH registrations AS (
        SELECT token, "userId" AS account_id, false AS newsletter,
               false AS cricket, false AS trending, false AS tools
        FROM "PushToken"
        UNION ALL
        SELECT s."valueJson"->>'token', u.id,
               COALESCE(s."valueJson"->'channels' @> '["newsletter"]'::jsonb, false),
               COALESCE(s."valueJson"->'channels' @> '["cricket"]'::jsonb, false),
               COALESCE(s."valueJson"->'channels' @> '["trending"]'::jsonb, false),
               s.key LIKE ${BROWSER_ALERT_PREFIX + "%"}
        FROM "SiteSetting" s
        LEFT JOIN "User" u ON u.id = s."valueJson"->>'userId'
        WHERE (s.key LIKE ${EDITORIAL_PUSH_PREFIX + "%"} OR s.key LIKE ${BROWSER_ALERT_PREFIX + "%"})
          AND length(s."valueJson"->>'token') >= 20
      ),
      devices AS (
        SELECT token, bool_or(account_id IS NOT NULL) AS account_linked,
               bool_or(newsletter) AS newsletter, bool_or(cricket) AS cricket,
               bool_or(trending) AS trending, bool_or(tools) AS tools
        FROM registrations GROUP BY token
      )
      SELECT count(*)::int AS devices,
             count(*) FILTER (WHERE account_linked)::int AS "accountDevices",
             (SELECT count(DISTINCT account_id)::int FROM registrations) AS accounts,
             count(*) FILTER (WHERE NOT account_linked)::int AS "browserOnlyDevices",
             count(*) FILTER (WHERE newsletter)::int AS newsletter,
             count(*) FILTER (WHERE cricket)::int AS cricket,
             count(*) FILTER (WHERE trending)::int AS trending,
             count(*) FILTER (WHERE tools)::int AS tools
      FROM devices
    `;
    return reach ?? null;
  } catch (error) {
    console.error("[admin notification reach]", error);
    return null;
  }
}
