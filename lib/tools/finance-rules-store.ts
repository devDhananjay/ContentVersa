import "server-only";
import { readSettingJson } from "@/lib/admin/expansion-store";
import { DEFAULT_FINANCE_RULES, financeRuleSchema, type FinanceRuleVersion } from "./finance-rules";

export const FINANCE_RULES_SETTING_KEY = "finance.rules.active";

export async function getActiveFinanceRules(): Promise<FinanceRuleVersion> {
  const raw = await readSettingJson<unknown>(FINANCE_RULES_SETTING_KEY, DEFAULT_FINANCE_RULES);
  const parsed = financeRuleSchema.safeParse(raw);
  return parsed.success ? parsed.data : DEFAULT_FINANCE_RULES;
}
