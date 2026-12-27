import { z } from "zod";
import { calculateEmi, calculateSip } from "@/lib/tools/emi-sip";
import type { VersieMessage } from "./protocol";

const amount = z.number().min(1).max(1_000_000_000);
const rate = z.number().min(0).max(100);
const months = z.number().int().min(1).max(600);
const calculators = {
  emi: {
    label: "EMI calculator", href: "/tools/emi-calculator",
    schema: z.object({ amount, rate, months }).strict(),
    run: (input: { amount: number; rate: number; months: number }) => {
      const result = calculateEmi({ principal: input.amount, annualRate: input.rate, tenureMonths: input.months });
      return result && [result.emi, result.totalInterest, result.totalPayment];
    },
    labels: ["Monthly EMI", "Total interest", "Total repayment"],
    labelsHi: ["मासिक ईएमआई", "कुल ब्याज", "कुल भुगतान"],
  },
  sip: {
    label: "SIP calculator", href: "/tools/sip-calculator",
    schema: z.object({ amount, rate, months }).strict(),
    run: (input: { amount: number; rate: number; months: number }) => {
      const result = calculateSip({ monthlyInvestment: input.amount, annualReturn: input.rate, years: input.months / 12 });
      return result && [result.maturityValue, result.invested, result.estimatedReturns];
    },
    labels: ["Estimated maturity value", "Amount invested", "Estimated returns"],
    labelsHi: ["अनुमानित परिपक्वता मूल्य", "कुल निवेश", "अनुमानित रिटर्न"],
  },
};

function calculatorFor(text: string) {
  if (/\b(?:explain|define|meaning|what is|how does|compare)\b|क्या है/i.test(text)) return undefined;
  if (/\bemi\b|ई\s?एम\s?आई|मासिक किस्त/i.test(text)) return "emi";
  if (/\bsip\b|एसआईपी|सिप/i.test(text)) return "sip";
}

function readInputs(text: string) {
  const normalized = text.toLowerCase().replace(/[०-९]/g, digit => String(digit.charCodeAt(0) - 0x0966))
    .replace(/(?<=\d),(?=\d)/g, "");
  const interest = /(-?\d+(?:\.\d+)?)\s*(?:%|percent\b|per cent\b|प्रतिशत|फीसदी)/.exec(normalized);
  const duration = /(-?\d+(?:\.\d+)?)\s*(months?\b|mahine?\b|महीने?|years?\b|yrs?\b|saal\b|साल|वर्ष)/.exec(normalized);
  const money = /(-?\d+(?:\.\d+)?)\s*(lakh[s]?\b|lac[s]?\b|लाख|crore[s]?\b|करोड़|thousand\b|हज़ार|हजार|k\b|rupees?\b|rs\b|रुपये)/.exec(normalized);
  const marked = /(?:₹|\binr\s+|\brs\.?\s+|\b(?:principal|amount|loan|invest)\s*(?:of|is|=|:)?\s*)(-?\d+(?:\.\d+)?)(?![\d.])/i.exec(normalized);
  const bare = /^\s*(-?\d+(?:\.\d+)?)\s*$/.exec(normalized);
  const multiplier = money?.[2].startsWith("l") || money?.[2] === "लाख" ? 100_000
    : /crore|करोड़/.test(money?.[2] ?? "") ? 10_000_000
    : /thousand|हज़ार|हजार|^k$/.test(money?.[2] ?? "") ? 1000 : 1;
  return {
    amount: money ? Number(money[1]) * multiplier : marked ? Number(marked[1]) : bare ? Number(bare[1]) : undefined,
    rate: interest ? Number(interest[1]) : undefined,
    months: duration ? Number(duration[1]) * (/^y|^saal|साल|वर्ष/.test(duration[2]) ? 12 : 1) : undefined,
  };
}

export function runVersieCalculator(message: string, history: VersieMessage[], language: string) {
  const prior = history.filter(turn => turn.role === "user").map(turn => turn.content);
  const direct = calculatorFor(message);
  const latest = readInputs(message);
  const followup = Object.values(latest).some(value => value !== undefined) && message.split(/\s+/).length <= 14
    && !/\b(?:weather|temperature|convert|age|discount|tax|gst|recipe|tip|salary|stock)\b/i.test(message);
  const turns = [...prior, message];
  // Only inherit parameters from a contiguous calculator exchange.
  let anchor = turns.length - 1;
  while (anchor > 0 && !calculatorFor(turns[anchor])) {
    if (!Object.values(readInputs(turns[anchor])).some(value => value !== undefined) || turns[anchor].split(/\s+/).length > 14) break;
    anchor--;
  }
  const id = direct ?? (followup ? calculatorFor(turns[anchor]) : undefined);
  if (!id) return null;
  const tool = calculators[id];
  const inputs = turns.slice(anchor).reduce<Partial<z.infer<typeof tool.schema>>>((values, turn) => {
    const extracted = readInputs(turn);
    for (const key of ["amount", "rate", "months"] as const) {
      if (extracted[key] !== undefined) values[key] = extracted[key];
    }
    return values;
  }, {});
  const hi = language === "hi-IN";
  const missing = (["amount", "rate", "months"] as const).filter(key => inputs[key] === undefined);
  const inputNames = hi
    ? { amount: id === "emi" ? "लोन की रकम" : "मासिक निवेश", rate: "सालाना दर", months: "अवधि" }
    : { amount: id === "emi" ? "loan amount" : "monthly investment", rate: "annual rate (%)", months: "duration in months or years" };
  const links = [{ label: tool.label, href: tool.href }];
  if (missing.length) {
    const details = missing.map(key => inputNames[key]).join(hi ? " और " : ", ");
    return { reply: hi ? `कृपया ${details} बताइए।` : `What is the ${details}?`, links, executed: false };
  }
  const parsed = tool.schema.safeParse(inputs);
  const values = parsed.success ? tool.run(parsed.data) : null;
  if (!parsed.success || !values || !values.every(Number.isFinite)) {
    return {
      reply: hi ? "रकम, सालाना दर और अवधि जाँचें। अवधि 1 से 600 पूरे महीने होनी चाहिए।" : "Check the amount, annual rate and duration. Use a positive amount, a 0–100% annual rate and 1–600 whole months.",
      links, executed: false,
    };
  }
  const money = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 });
  const labels = hi ? tool.labelsHi : tool.labels;
  const summary = hi
    ? `${money.format(parsed.data.amount)} · सालाना दर ${parsed.data.rate}% · ${parsed.data.months} महीने`
    : `${money.format(parsed.data.amount)} · ${parsed.data.rate}% annual rate · ${parsed.data.months} months`;
  return { reply: [summary, ...values.map((value, index) => `**${labels[index]}** ${money.format(value)}`)].join("\n\n"), links, executed: true };
}

export const VERSIE_CALCULATOR_PATHS = Object.values(calculators).map(tool => tool.href);
