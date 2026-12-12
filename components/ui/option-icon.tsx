import {
  ArrowDownWideNarrow, ArrowUpWideNarrow, Banknote, Briefcase, CalendarDays,
  CheckCircle2, CircleDot, CircleX, Clock, Code2, FileText, Globe, GraduationCap,
  Image, Languages, Layers3, List, MapPin, Moon, Percent, Ruler, Search,
  Settings2, Shield, Sun, Type, type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

const optionIcons: [RegExp, LucideIcon][] = [
  [/^(all|any|default|auto|standard|select)(\b|_)/i, Settings2],
  [/^(asc|a-z)|oldest|low to high/i, ArrowUpWideNarrow],
  [/^(desc|z-a)|newest|latest|high to low/i, ArrowDownWideNarrow],
  [/dark|night/i, Moon],
  [/light|daytime/i, Sun],
  [/pdf|document|invoice|letter|legal|a[345]|\.docx?\b/i, FileText],
  [/image|photo|jpeg|jpg|png|webp|gif|svg|pixel|grayscale/i, Image],
  [/hindi|english|tamil|marathi|bengali|language|^(hi|en|ta|mr|bn)$/i, Languages],
  [/finance|salary|budget|income|price|currency|cash|upi|gold|usd|eur|inr/i, Banknote],
  [/tax|percent|gst|discount/i, Percent],
  [/education|school|exam|scholarship|student/i, GraduationCap],
  [/jobs?|career|internship|business/i, Briefcase],
  [/daily|weekly|monthly|annual|year|date|today|schedule/i, CalendarDays],
  [/time|hour|minute|second|duration/i, Clock],
  [/\bcity\b|location|travel|state|metro|train/i, MapPin],
  [/country|global|international|world/i, Globe],
  [/json|html|css|code|markdown|developer|xml/i, Code2],
  [/\bseo\b|search|informational/i, Search],
  [/approved|granted|reviewed|published|active/i, CheckCircle2],
  [/rejected|denied|closed|cancelled|disabled/i, CircleX],
  [/admin|moderator|privacy|secure|password|restricted/i, Shield],
  [/size|mm\b|cm\b|meter|dimension|inch/i, Ruler],
  [/font|writing|text|word/i, Type],
  [/categories|group|layer|stage/i, Layers3],
  [/^\d+$|lines|rows|pages/i, List],
];

export function OptionIcon({
  value,
  label,
  icon,
  className,
}: {
  value: string;
  label?: string;
  icon?: LucideIcon;
  className?: string;
}) {
  const Icon = icon ?? optionIcons.find(([pattern]) =>
    pattern.test(value) || (label ? pattern.test(label) : false)
  )?.[1] ?? CircleDot;

  return (
    <span aria-hidden="true" className={cn("glass-option-icon", className)}>
      <Icon />
    </span>
  );
}
