import {
  BarChart3,
  Bell,
  FileText,
  Film,
  Flag,
  FolderTree,
  Inbox,
  Languages,
  LineChart,
  Megaphone,
  MousePointer2,
  Send,
  Settings,
  Share2,
  Shield,
  Sparkles,
  UserCog,
  Users2,
  type LucideIcon,
} from "lucide-react";

export type AdminNavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  exact?: boolean;
  badge?: number;
  desc: string;
};

export function adminNavItems({
  pendingCount = 0,
  pendingReelCount = 0,
}: {
  pendingCount?: number;
  pendingReelCount?: number;
} = {}): AdminNavItem[] {
  return [
    { href: "/admin", label: "Admin home", icon: Shield, exact: true, desc: "Platform overview" },
    {
      href: "/admin/moderation",
      label: "Approve blogs",
      icon: Inbox,
      badge: pendingCount > 0 ? pendingCount : undefined,
      desc: "Review and publish submissions",
    },
    {
      href: "/admin/reels-moderation",
      label: "Approve reels",
      icon: Film,
      badge: pendingReelCount > 0 ? pendingReelCount : undefined,
      desc: "Review flagged short videos",
    },
    { href: "/admin/blogs", label: "All blogs", icon: FileText, desc: "Pending, published, and rejected posts" },
    { href: "/admin/translations", label: "Hindi review", icon: Languages, desc: "Review Hindi translations" },
    { href: "/admin/ai-articles", label: "AI articles", icon: Sparkles, desc: "Generate hot-topic posts" },
    { href: "/admin/seo", label: "SEO pipeline", icon: LineChart, desc: "Search and content pipeline" },
    { href: "/admin/editorial", label: "Content & redirects", icon: FileText, desc: "Editorial tools and redirects" },
    { href: "/admin/enquiries", label: "Enquiries & email alerts", icon: Inbox, desc: "Inbox and alert settings" },
    { href: "/admin/monetization", label: "AdSense & GA4/GSC", icon: Megaphone, desc: "Ads and analytics connections" },
    { href: "/admin/profitability", label: "Costs & planning", icon: BarChart3, desc: "Costs, pilots, and planning" },
    { href: "/admin/tools-control", label: "Tool availability", icon: Settings, desc: "Enable or pause public tools" },
    { href: "/admin/meta-publishing", label: "Meta publishing", icon: Share2, desc: "Facebook and Instagram schedule" },
    { href: "/admin/telegram-share", label: "Telegram share", icon: Send, desc: "Share posts to Telegram" },
    { href: "/admin/users", label: "All users", icon: Users2, desc: "Profiles, emails, and post counts" },
    { href: "/admin/page-visits", label: "Page visits", icon: MousePointer2, desc: "Public traffic report" },
    { href: "/admin/categories", label: "Categories", icon: FolderTree, desc: "Topic taxonomy" },
    { href: "/admin/revenue", label: "Recorded revenue", icon: Megaphone, desc: "Recorded earnings" },
    { href: "/admin/analytics", label: "Traffic & tool usage", icon: BarChart3, desc: "Traffic and tool reports" },
    { href: "/admin/notifications", label: "Push notification report", icon: Bell, desc: "Push delivery report" },
    { href: "/admin/reports", label: "Visitor complaints", icon: Flag, desc: "Community reports" },
    { href: "/admin/settings", label: "Admin settings", icon: Settings, desc: "Platform configuration" },
    { href: "/admin/site-map", label: "Internal site map", icon: FolderTree, desc: "Admin & cron map" },
    { href: "/admin/account", label: "Admin account", icon: UserCog, desc: "Your admin profile" },
  ];
}

export function isAdminNavActive(pathname: string | null | undefined, item: Pick<AdminNavItem, "href" | "exact">) {
  if (!pathname) return false;
  return item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`);
}
