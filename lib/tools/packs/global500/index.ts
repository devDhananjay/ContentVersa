import type { CalcToolDef } from "../../verse-types";
import type { InteractiveToolDef } from "../../interactive-types";

import { global500Batch1Lifestyle } from "./batch1-daily";
import { global500Batch2Finance, global500Batch2Lifestyle } from "./batch2-finance";
import { global500Batch3Education, global500Batch3Lifestyle } from "./batch3-education-productivity";
import { global500Batch4DevCalc, global500Batch4DevInteractive } from "./batch4a-dev";
import { global500Batch4Text } from "./batch4b-text";
import { global500Batch5Calc } from "./batch5a-doc-calc";
import { global500Batch5Interactive } from "./batch5b-doc-inter";
import { global500Batch6MediaImgCalc, global500Batch6MediaInteractive } from "./batch6a-media-img";
import { global500Batch6Business, global500Batch6SeoCalc } from "./batch6b-business-seo";
import { global500Batch7SeoSocialCalc, global500Batch7SeoSocialInteractive } from "./batch7a-seo-social";
import { global500Batch7India } from "./batch7b-india";
import { global500Batch8Interactive } from "./batch8a-india-intl-inter";
import { global500Batch8Calc } from "./batch8b-travel-home";
import { global500Batch9HomeHealth } from "./batch9a-home-health";
import { global500Batch9MathPrivacyCalc, global500Batch9Interactive } from "./batch9b-math-privacy";
import { global500Batch10Calc } from "./batch10a-calc";
import { global500Batch10Interactive } from "./batch10b-inter";

export const ALL_GLOBAL500_CALC: CalcToolDef[] = [
  ...global500Batch1Lifestyle,
  ...global500Batch2Finance,
  ...global500Batch2Lifestyle,
  ...global500Batch3Education,
  ...global500Batch3Lifestyle,
  ...global500Batch4DevCalc,
  ...global500Batch5Calc,
  ...global500Batch6MediaImgCalc,
  ...global500Batch6Business,
  ...global500Batch6SeoCalc,
  ...global500Batch7SeoSocialCalc,
  ...global500Batch7India,
  ...global500Batch8Calc,
  ...global500Batch9HomeHealth,
  ...global500Batch9MathPrivacyCalc,
  ...global500Batch10Calc,
];

export const ALL_GLOBAL500_INTERACTIVE: InteractiveToolDef[] = [
  ...global500Batch4DevInteractive,
  ...global500Batch4Text,
  ...global500Batch5Interactive,
  ...global500Batch6MediaInteractive,
  ...global500Batch7SeoSocialInteractive,
  ...global500Batch8Interactive,
  ...global500Batch9Interactive,
  ...global500Batch10Interactive,
];

export const ALL_GLOBAL500_TOOLS = [...ALL_GLOBAL500_CALC, ...ALL_GLOBAL500_INTERACTIVE];

// Per-hub exports (Calc + Interactive)
export const global500LifestyleCalc = ALL_GLOBAL500_CALC.filter((t) => t.hub === "lifestyle");
export const global500LifestyleInteractive = ALL_GLOBAL500_INTERACTIVE.filter((t) => t.hub === "lifestyle");

export const global500FinanceCalc = ALL_GLOBAL500_CALC.filter((t) => t.hub === "finance");
export const global500FinanceInteractive = ALL_GLOBAL500_INTERACTIVE.filter((t) => t.hub === "finance");

export const global500EducationCalc = ALL_GLOBAL500_CALC.filter((t) => t.hub === "education");
export const global500EducationInteractive = ALL_GLOBAL500_INTERACTIVE.filter((t) => t.hub === "education");

export const global500BusinessCalc = ALL_GLOBAL500_CALC.filter((t) => t.hub === "business");
export const global500BusinessInteractive = ALL_GLOBAL500_INTERACTIVE.filter((t) => t.hub === "business");

export const global500IndiaCalc = ALL_GLOBAL500_CALC.filter((t) => t.hub === "india");
export const global500IndiaInteractive = ALL_GLOBAL500_INTERACTIVE.filter((t) => t.hub === "india");

export const global500DeveloperCalc = ALL_GLOBAL500_CALC.filter((t) => t.hub === "developer");
export const global500DeveloperInteractive = ALL_GLOBAL500_INTERACTIVE.filter((t) => t.hub === "developer");

export const global500SeoCalc = ALL_GLOBAL500_CALC.filter((t) => t.hub === "seo");
export const global500SeoInteractive = ALL_GLOBAL500_INTERACTIVE.filter((t) => t.hub === "seo");

export const global500SocialCalc = ALL_GLOBAL500_CALC.filter((t) => t.hub === "social");
export const global500SocialInteractive = ALL_GLOBAL500_INTERACTIVE.filter((t) => t.hub === "social");

export const global500MediaCalc = ALL_GLOBAL500_CALC.filter((t) => t.hub === "media");
export const global500MediaInteractive = ALL_GLOBAL500_INTERACTIVE.filter((t) => t.hub === "media");

export const global500InteractiveMap = new Map(ALL_GLOBAL500_INTERACTIVE.map((t) => [t.slug, t]));
export const global500CalcMap = new Map(ALL_GLOBAL500_CALC.map((t) => [t.slug, t]));
