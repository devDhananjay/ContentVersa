"use client";

import { requestToolDownload } from "@/lib/tools/download-client";
import { useMemo, useRef, useState } from "react";
import { Check, Copy, Download, FileText, Keyboard, Languages, Mic, RefreshCw, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { trackToolEvent } from "@/lib/analytics/tool-events";
import {
  analyzeHindiText,
  checkHindiGrammarHints,
  convertAmountForCheque,
  DEVANAGARI_KEYBOARD_ROWS,
  formatHindiText,
  generateHindiDocument,
  REGIONAL_LANGUAGES,
  transliterateEnglishToHindi,
  type HindiDocKind,
} from "@/lib/tools/bhashaverse";
import { KrutiDevUnicodeTool } from "@/app/tools/text/hindi-tools";
import { VoiceWorkspace } from "@/app/tools/text/voice-workspace";
import { AudioTranslateWorkbench } from "@/components/languageverse/audio-translate-workbench";
import { ListenAudioButton } from "@/components/ui/listen-audio-button";

type TabId =
  | "transliterate"
  | "audio-translate"
  | "keyboard"
  | "counter"
  | "cheque"
  | "letters"
  | "voice"
  | "krutidev"
  | "regional";

const TABS: Array<{ id: TabId; label: string }> = [
  { id: "transliterate", label: "English → Hindi Typing" },
  { id: "audio-translate", label: "Audio Translate" },
  { id: "keyboard", label: "Hindi Virtual Keyboard" },
  { id: "counter", label: "Hindi Counter & Grammar" },
  { id: "cheque", label: "Rupees & Cheque Words" },
  { id: "letters", label: "Hindi Letter Writer" },
  { id: "voice", label: "Voice Typing & TTS" },
  { id: "krutidev", label: "Kruti Dev ↔ Unicode" },
  { id: "regional", label: "Regional Languages" },
];

export function LanguageVerseWorkbench() {
  const [tab, setTab] = useState<TabId>("transliterate");

  // 1. Transliteration state
  const [romanText, setRomanText] = useState("Namaste Bharat! Aaj hum Hindi typing seekh rahe hain.");
  const hindiConverted = useMemo(() => transliterateEnglishToHindi(romanText), [romanText]);

  // 2. Virtual keyboard state
  const [kbText, setKbText] = useState("");
  const kbRef = useRef<HTMLTextAreaElement | null>(null);

  // 3. Counter, Formatter & Grammar state
  const [analysisText, setAnalysisText] = useState("भारत एक महान देश है । यहाँ विभिन्न भाषाएँ बोली जाती हैं।");
  const stats = useMemo(() => analyzeHindiText(analysisText), [analysisText]);
  const grammarHints = useMemo(() => checkHindiGrammarHints(analysisText), [analysisText]);

  // 4. Cheque / Number to words
  const [chequeAmount, setChequeAmount] = useState("125450.50");
  const chequeInfo = useMemo(() => convertAmountForCheque(Number(chequeAmount) || 0), [chequeAmount]);

  // 5. Letter generator
  const [docKind, setDocKind] = useState<HindiDocKind>("leave");
  const [docTo, setDocTo] = useState("प्रबंधक महोदय");
  const [docFrom, setDocFrom] = useState("राहुल शर्मा");
  const [docSubject, setDocSubject] = useState("दो दिन के अवकाश हेतु प्रार्थना पत्र");
  const [docDetails, setDocDetails] = useState("अत्यावश्यक पारिवारिक कार्य के कारण मैं दिनांक 15 से 16 दिसंबर तक कार्यालय में उपस्थित नहीं हो सकूँगा।");
  const [docDate, setDocDate] = useState("2026-12-12");
  const generatedDoc = useMemo(
    () => generateHindiDocument(docKind, { recipient: docTo, sender: docFrom, subject: docSubject, details: docDetails, dateStr: docDate }),
    [docKind, docTo, docFrom, docSubject, docDetails, docDate],
  );

  const [copiedKey, setCopiedKey] = useState("");

  async function copyText(key: string, value: string, slug: string) {
    await navigator.clipboard.writeText(value);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(""), 1500);
    trackToolEvent("result_copied", { tool_slug: slug, module_hub: "bhashaverse" });
  }

  function insertChar(ch: string) {
    const el = kbRef.current;
    if (!el) {
      setKbText((prev) => prev + ch);
      return;
    }
    const start = el.selectionStart ?? kbText.length;
    const end = el.selectionEnd ?? kbText.length;
    const next = kbText.slice(0, start) + ch + kbText.slice(end);
    setKbText(next);
    requestAnimationFrame(() => {
      el.focus();
      const pos = start + ch.length;
      el.setSelectionRange(pos, pos);
    });
  }

  return (
    <div className="space-y-6">
      <nav aria-label="LanguageVerse tools" className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <Button
            key={t.id}
            type="button"
            size="sm"
            variant={tab === t.id ? "default" : "outline"}
            onClick={() => {
              setTab(t.id);
              trackToolEvent("tool_opened", { tool_slug: `bhashaverse-${t.id}`, module_hub: "bhashaverse" });
            }}
          >
            {t.label}
          </Button>
        ))}
      </nav>

      {tab === "transliterate" && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Languages className="h-5 w-5 text-primary" />
              English to Hindi Transliteration (Hinglish → हिन्दी)
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-xs text-muted-foreground">
              Type Hindi words using English letters (e.g. <code>namaste bharat</code>, <code>sarkari pariksha</code>, <code>kripaya</code>) — converts instantly on your device.
            </p>
            <div className="grid gap-4 md:grid-cols-2">
              <label className="space-y-1.5 text-xs font-medium">
                <span>Type in English / Roman Hindi</span>
                <Textarea rows={7} value={romanText} onChange={(e) => setRomanText(e.target.value)} placeholder="Type: namaste, kaise ho..." />
              </label>
              <label className="space-y-1.5 text-xs font-medium">
                <span>Devanagari Hindi Output</span>
                <Textarea rows={7} value={hindiConverted} readOnly className="text-base" />
              </label>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button type="button" onClick={() => copyText("translit", hindiConverted, "english-hindi-transliteration")}>
                {copiedKey === "translit" ? <Check className="mr-1.5 h-4 w-4" /> : <Copy className="mr-1.5 h-4 w-4" />}
                {copiedKey === "translit" ? "Copied Hindi Text" : "Copy Hindi Text"}
              </Button>
              <ListenAudioButton text={hindiConverted} lang="hi-IN" label="सुनें (Listen Hindi)" size="default" />
              <Button type="button" variant="outline" onClick={() => setRomanText("")}>Clear</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {tab === "audio-translate" && <AudioTranslateWorkbench />}

      {tab === "keyboard" && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Keyboard className="h-5 w-5 text-primary" />
              Hindi Virtual Devanagari Keyboard
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              ref={kbRef}
              rows={5}
              value={kbText}
              onChange={(e) => setKbText(e.target.value)}
              placeholder="नीचे दिए गए अक्षरों और मात्राओं पर क्लिक करके हिन्दी टाइप करें..."
              className="text-base"
            />
            <div className="flex flex-wrap gap-2">
              <Button type="button" size="sm" onClick={() => copyText("kb", kbText, "hindi-virtual-keyboard")} disabled={!kbText}>
                {copiedKey === "kb" ? <Check className="mr-1.5 h-3.5 w-3.5" /> : <Copy className="mr-1.5 h-3.5 w-3.5" />}
                Copy
              </Button>
              <Button type="button" size="sm" variant="outline" onClick={() => insertChar(" ")}>Space</Button>
              <Button type="button" size="sm" variant="outline" onClick={() => setKbText((p) => p.slice(0, -1))} disabled={!kbText}>Backspace</Button>
              <Button type="button" size="sm" variant="ghost" onClick={() => setKbText("")} disabled={!kbText}>Clear</Button>
            </div>
            <div className="space-y-3 rounded-xl border bg-muted/20 p-3">
              <div>
                <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Vowels (स्वर)</p>
                <div className="flex flex-wrap gap-1.5">
                  {DEVANAGARI_KEYBOARD_ROWS.vowels.map((ch) => (
                    <button key={ch} type="button" onClick={() => insertChar(ch)} className="min-w-9 rounded-md border bg-background px-2.5 py-1.5 text-base font-medium hover:border-primary hover:bg-primary/10">
                      {ch}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Matras &amp; Halant (मात्राएँ)</p>
                <div className="flex flex-wrap gap-1.5">
                  {DEVANAGARI_KEYBOARD_ROWS.matras.map((ch) => (
                    <button key={ch} type="button" onClick={() => insertChar(ch)} className="min-w-9 rounded-md border bg-background px-2.5 py-1.5 text-base font-medium hover:border-primary hover:bg-primary/10">
                      {ch}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Consonants (व्यंजन)</p>
                <div className="flex flex-wrap gap-1.5">
                  {DEVANAGARI_KEYBOARD_ROWS.consonants.map((ch) => (
                    <button key={ch} type="button" onClick={() => insertChar(ch)} className="min-w-9 rounded-md border bg-background px-2.5 py-1.5 text-base font-medium hover:border-primary hover:bg-primary/10">
                      {ch}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">Hindi Digits &amp; Punctuation (अंक और विराम)</p>
                <div className="flex flex-wrap gap-1.5">
                  {DEVANAGARI_KEYBOARD_ROWS.digitsAndPunct.map((ch) => (
                    <button key={ch} type="button" onClick={() => insertChar(ch)} className="min-w-9 rounded-md border bg-background px-2.5 py-1.5 text-base font-medium hover:border-primary hover:bg-primary/10">
                      {ch}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {tab === "counter" && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Sparkles className="h-5 w-5 text-primary" />
              Hindi Word Counter, Text Formatter &amp; Grammar Check
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              rows={7}
              value={analysisText}
              onChange={(e) => setAnalysisText(e.target.value)}
              placeholder="अपना हिन्दी टेक्स्ट यहाँ पेस्ट करें..."
              className="text-base"
            />
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6 text-xs">
              <div className="rounded-lg border p-3"><p className="text-muted-foreground">Total Words</p><p className="text-lg font-bold">{stats.words}</p></div>
              <div className="rounded-lg border p-3"><p className="text-muted-foreground">Hindi Words</p><p className="text-lg font-bold">{stats.hindiWords}</p></div>
              <div className="rounded-lg border p-3"><p className="text-muted-foreground">Displayed Chars</p><p className="text-lg font-bold">{stats.graphemes}</p></div>
              <div className="rounded-lg border p-3"><p className="text-muted-foreground">No Spaces</p><p className="text-lg font-bold">{stats.graphemesNoSpace}</p></div>
              <div className="rounded-lg border p-3"><p className="text-muted-foreground">Sentences (।)</p><p className="text-lg font-bold">{stats.sentences}</p></div>
              <div className="rounded-lg border p-3"><p className="text-muted-foreground">Hindi Script %</p><p className="text-lg font-bold">{stats.devanagariPct}%</p></div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                size="sm"
                onClick={() =>
                  setAnalysisText((t) =>
                    formatHindiText(t, { fixViramSpacing: true, periodToViram: true, collapseSpaces: true }),
                  )
                }
              >
                <RefreshCw className="mr-1.5 h-3.5 w-3.5" /> Clean Spacing &amp; Purna Viram (।)
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setAnalysisText((t) => formatHindiText(t, { digits: "to-devanagari" }))}
              >
                Digits → ०१२३
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setAnalysisText((t) => formatHindiText(t, { digits: "to-western" }))}
              >
                Digits → 0123
              </Button>
              <Button type="button" size="sm" variant="secondary" onClick={() => copyText("analysis", analysisText, "hindi-word-counter")}>
                {copiedKey === "analysis" ? <Check className="mr-1.5 h-3.5 w-3.5" /> : <Copy className="mr-1.5 h-3.5 w-3.5" />}
                Copy Text
              </Button>
            </div>
            <div className="rounded-xl border bg-muted/20 p-4 space-y-2 text-xs">
              <p className="font-semibold">Grammar &amp; Style Hints (Rule-Based)</p>
              {grammarHints.length === 0 ? (
                <p className="text-emerald-600 dark:text-emerald-400">कोई सामान्य विराम या वर्तनी त्रुटि नहीं मिली।</p>
              ) : (
                <ul className="list-disc space-y-1 pl-5 text-muted-foreground">
                  {grammarHints.map((h, i) => <li key={i}>{h}</li>)}
                </ul>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {tab === "cheque" && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Number, Rupees &amp; Cheque Amount in Words (EN &amp; HI)</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <label className="block max-w-sm space-y-1.5 text-xs font-medium">
              <span>Enter Amount (₹)</span>
              <Input type="number" min="0" max="9999999999" step="0.01" value={chequeAmount} onChange={(e) => setChequeAmount(e.target.value)} />
            </label>
            <div className="grid gap-3 md:grid-cols-3 text-sm">
              <div className="rounded-lg border p-3.5 space-y-1">
                <p className="text-xs text-muted-foreground">Indian Comma Format</p>
                <p className="text-lg font-bold">{chequeInfo.formattedInr}</p>
              </div>
              <div className="rounded-lg border p-3.5 space-y-1">
                <p className="text-xs text-muted-foreground">Cheque Amount in English Words</p>
                <p className="font-semibold">{chequeInfo.englishCheque}</p>
                <Button type="button" size="sm" variant="ghost" className="h-7 px-2 text-xs" onClick={() => copyText("cheque-en", chequeInfo.englishCheque, "rupees-to-words")}>
                  {copiedKey === "cheque-en" ? "Copied" : "Copy English"}
                </Button>
              </div>
              <div className="rounded-lg border p-3.5 space-y-1">
                <p className="text-xs text-muted-foreground">Hindi Words (हिन्दी शब्दों में)</p>
                <p className="font-semibold">{chequeInfo.hindiWords}</p>
                <Button type="button" size="sm" variant="ghost" className="h-7 px-2 text-xs" onClick={() => copyText("cheque-hi", chequeInfo.hindiWords, "hindi-number-words")}>
                  {copiedKey === "cheque-hi" ? "Copied" : "Copy Hindi"}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {tab === "letters" && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <FileText className="h-5 w-5 text-primary" />
              Hindi Application, Letter, Complaint &amp; Caption Writer
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {(
                [
                  ["leave", "अवकाश पत्र (Leave)"],
                  ["formal", "औपचारिक पत्र (Formal)"],
                  ["resignation", "त्यागपत्र (Resignation)"],
                  ["complaint", "शिकायत पत्र (Complaint)"],
                  ["invitation", "निमंत्रण संदेश (Invitation)"],
                  ["caption", "सोशल मीडिया कैप्शन"],
                ] as Array<[HindiDocKind, string]>
              ).map(([kind, label]) => (
                <Button key={kind} type="button" size="sm" variant={docKind === kind ? "default" : "outline"} onClick={() => setDocKind(kind)}>
                  {label}
                </Button>
              ))}
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <label className="text-xs font-medium space-y-1"><span>प्राप्तकर्ता (To)</span><Input value={docTo} onChange={(e) => setDocTo(e.target.value)} /></label>
              <label className="text-xs font-medium space-y-1"><span>प्रेषक (From)</span><Input value={docFrom} onChange={(e) => setDocFrom(e.target.value)} /></label>
              <label className="text-xs font-medium space-y-1"><span>विषय (Subject)</span><Input value={docSubject} onChange={(e) => setDocSubject(e.target.value)} /></label>
              <label className="text-xs font-medium space-y-1"><span>दिनांक (Date)</span><Input type="date" value={docDate} onChange={(e) => setDocDate(e.target.value)} /></label>
            </div>
            <label className="block text-xs font-medium space-y-1">
              <span>मुख्य विवरण / कारण (Details)</span>
              <Textarea rows={3} value={docDetails} onChange={(e) => setDocDetails(e.target.value)} />
            </label>
            <Textarea rows={10} value={generatedDoc} readOnly className="text-sm leading-relaxed" />
            <div className="flex flex-wrap gap-2">
              <Button type="button" onClick={() => copyText("letter", generatedDoc, "hindi-application-writer")}>
                {copiedKey === "letter" ? <Check className="mr-1.5 h-4 w-4" /> : <Copy className="mr-1.5 h-4 w-4" />}
                {copiedKey === "letter" ? "Copied" : "Copy Draft"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  const blob = new Blob([generatedDoc], { type: "text/plain;charset=utf-8" });
                  void requestToolDownload(blob, `hindi-${docKind}-letter.txt`);
                }}
              >
                <Download className="mr-1.5 h-4 w-4" /> Download .TXT
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {tab === "voice" && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Mic className="h-5 w-5 text-primary" />
              Hindi &amp; English Voice Typing + Text-to-Speech
            </CardTitle>
          </CardHeader>
          <CardContent>
            <VoiceWorkspace defaultLanguage="hi-IN" />
          </CardContent>
        </Card>
      )}

      {tab === "krutidev" && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Kruti Dev 010 ↔ Unicode (Mangal) Converter</CardTitle>
          </CardHeader>
          <CardContent>
            <KrutiDevUnicodeTool />
          </CardContent>
        </Card>
      )}

      {tab === "regional" && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Extensible Indian Regional Language Architecture</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              LanguageVerse prioritizes verified Hindi and English utilities first. Additional Indian languages listed below are modeled in the extensible script registry and will only be enabled for typing/conversion once transliteration and rendering accuracy pass verification.
            </p>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {REGIONAL_LANGUAGES.map((lang) => (
                <div key={lang.code} className="rounded-xl border p-4 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-semibold">{lang.nameEn} ({lang.nativeName})</p>
                    <Badge variant={lang.readiness === "active" ? "default" : "secondary"}>
                      {lang.readiness === "active" ? "Active" : "Planned"}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">Script: {lang.script} · {lang.unicodeRange}</p>
                  <p className="text-base">{lang.sampleGreeting}</p>
                  <p className="text-xs text-muted-foreground">{lang.notes}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
