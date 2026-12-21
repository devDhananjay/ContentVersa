import assert from "node:assert/strict";
import { searchToolCatalog } from "../../lib/tools/catalog";
import {
  analyzeHindiText,
  checkHindiGrammarHints,
  convertAmountForCheque,
  formatHindiText,
  generateHindiDocument,
  transliterateEnglishToHindi,
} from "../../lib/tools/bhashaverse";
import {
  computeDailyPanchang,
  DAILY_CITIES,
  getDailyWisdomAndHistory,
  isSecondOrFourthSaturday,
} from "../../lib/dailyverse/panchang";
import {
  computeCtcBreakdown,
  computeFnfSettlement,
  computeIncomeTax,
} from "../../lib/salaryverse/tax-rules";
import { VERIFIED_SCHEMES } from "../../lib/yojanaverse/schemes";
import { estimateMetroFare, MAJOR_RAILWAY_STATIONS } from "../../lib/travelverse/data";
import {
  analyzePasswordLocally,
  analyzeScamText,
  checkUpiIdFormat,
  inspectSuspiciousUrl,
  parseEmailHeaders,
} from "../../lib/cyberverse/analyzers";
import { indiaCalcMap } from "../../lib/tools/india-tools";
import { lifestyleCalcMap } from "../../lib/tools/lifestyle-tools";

function run() {
  // 1. Catalog & Hindi Aliases Search
  assert.ok(searchToolCatalog("photo chota karna").some((t) => t.path === "/documentverse"));
  assert.ok(searchToolCatalog("aaj ki tithi").some((t) => t.path === "/dailyverse"));
  assert.ok(searchToolCatalog("salary kitni milegi").some((t) => t.path === "/salaryverse"));
  assert.ok(searchToolCatalog("gst bill banana").some((t) => t.path === "/businessverse"));
  assert.ok(searchToolCatalog("hindi mein typing").some((t) => t.path === "/languageverse"));

  // 2. LanguageVerse
  assert.equal(transliterateEnglishToHindi("namaste bharat"), "नमस्ते भारत");
  const hiStats = analyzeHindiText("भारत महान देश है। यहाँ हिन्दी बोली जाती है।");
  assert.equal(hiStats.sentences, 2);
  assert.ok(hiStats.words >= 8 && hiStats.devanagariPct > 80);
  assert.equal(formatHindiText("भारत है .", { fixViramSpacing: true, periodToViram: true }), "भारत है।");
  assert.ok(checkHindiGrammarHints("भारत महान है .").length >= 1);
  const chq = convertAmountForCheque(125450.5);
  assert.ok(chq.englishCheque.includes("One Lakh Twenty Five Thousand Four Hundred Fifty Rupees"));
  assert.ok(chq.hindiWords.includes("रुपये"));
  assert.ok(generateHindiDocument("resignation", { recipient: "HR", sender: "Amit", subject: "Resign", details: "Personal", dateStr: "2026-12-12" }).includes("Amit"));

  // 3. DailyVerse Panchang
  const p = computeDailyPanchang("2026-12-12", DAILY_CITIES[0]);
  assert.ok(p.tithiEn && p.nakshatraEn && p.yogaEn && p.karanaEn);
  assert.ok(p.rahuKaal.includes("–") && p.namaz.fajr.includes("AM"));
  assert.equal(isSecondOrFourthSaturday("2026-12-12"), true);
  assert.ok(getDailyWisdomAndHistory("2026-12-12").suvicharEn.length > 10);

  // 4. SalaryVerse FY25-26 / 26-27
  const tZero = computeIncomeTax({ fy: "FY2025-26", regime: "new", grossSalaryAnnual: 1275000 });
  assert.equal(tZero.totalTax, 0);
  const ctc = computeCtcBreakdown({
    fy: "FY2026-27",
    regime: "new",
    ctc: 1500000,
    basicPct: 40,
    hraPctOfBasic: 40,
    pfRatePct: 12,
    includeGratuity: true,
    stateCode: "MH",
    oldDeductions: 0,
  });
  assert.ok(ctc.monthlyInHand > 90000 && ctc.monthlyInHand < 125000);
  const fnf = computeFnfSettlement({
    monthlyGross: 100000,
    monthlyBasic: 52000,
    unpaidDays: 15,
    earnedLeaveDays: 10,
    noticePayableDays: 0,
    yearsCompleted: 5,
    pendingBonus: 0,
  });
  assert.equal(fnf.gratuity, 150000);

  // 5. YojanaVerse & TravelVerse
  assert.ok(VERIFIED_SCHEMES.every((s) => s.officialWebsite.startsWith("https://")));
  assert.equal(estimateMetroFare("dmrc", 10), 30);
  assert.ok(MAJOR_RAILWAY_STATIONS.some((s) => s.code === "NDLS"));

  // 6. CyberVerse Security Analyzers
  assert.equal(analyzePasswordLocally("123456").label, "Very Weak");
  assert.equal(analyzePasswordLocally("C0ntentV3rse!2026#Safe").label, "Very Strong");
  assert.equal(inspectSuspiciousUrl("http://127.0.0.1:8080/admin").riskLevel, "Blocked / Unsafe");
  assert.equal(inspectSuspiciousUrl("javascript:alert(1)").riskLevel, "Blocked / Unsafe");
  assert.equal(inspectSuspiciousUrl("http://sbi-kyc-verify.xyz/update").riskLevel, "High Risk");
  assert.equal(analyzeScamText("Pay ₹999 registration fee for job offer", "job").riskLevel, "Medium");
  assert.equal(checkUpiIdFormat("merchant@okaxis").valid, true);
  assert.equal(checkUpiIdFormat("invalid vpa").valid, false);
  const hdr = parseEmailHeaders("From: a@foo.com\nReturn-Path: <b@bar.com>\nAuthentication-Results: spf=fail dkim=pass dmarc=fail");
  assert.ok(hdr.warnings.length >= 2);

  // 7. Section 15 Additional Calculators
  const constEst = indiaCalcMap.get("construction-material-estimator")!.compute({ areaSqFt: 1000, rateSqFt: 1800 });
  assert.equal(constEst.metrics[0].value, "₹18,00,000");
  const tank = indiaCalcMap.get("water-tank-capacity")!.compute({ shape: "rect", lenOrDia: 6, widthFt: 4, heightFt: 4, people: 4 });
  assert.ok(tank.metrics[0].value.includes("2,718"));
  const rent = lifestyleCalcMap.get("rent-split-calculator")!.compute({ rent: 24000, utilities: 3000, maid: 3000, flatmates: 3 });
  assert.equal(rent.metrics[0].value, "₹10,000");
  const rand = lifestyleCalcMap.get("random-picker-generator")!.compute({ minVal: 10, maxVal: 10, names: "Aarav" });
  assert.equal(rand.metrics[0].value, "10");
  assert.equal(rand.metrics[1].value, "Aarav");
  const nrr = lifestyleCalcMap.get("cricket-nrr-calculator")!.compute({ runsFor: 540, oversFor: 60, runsAgainst: 495, oversAgainst: 60 });
  assert.equal(nrr.metrics[0].value, "+0.750");

  console.log("ALL EXPANSION PHASE SUITE TESTS PASSED");
}

run();
