import assert from "node:assert/strict";
import { getUnifiedToolCatalog, searchToolCatalog } from "../../lib/tools/catalog";

const cases = [
  ["PNG to JPG", "/tools/docverse/png-to-jpg"],
  ["PNG into JPEG", "/tools/docverse/png-to-jpg"],
  ["JPG to PNG", "/tools/docverse/jpg-to-png"],
  ["JPG → PNG", "/tools/docverse/jpg-to-png"],
  ["JPEG to PDF", "/tools/images-to-pdf"],
  ["PNG to PDF", "/tools/images-to-pdf"],
  ["HEIC to JPG", "/tools/docverse/heic-to-jpg"],
  ["WebP to JPG", "/tools/docverse/webp-to-jpg"],
  ["JPG to WebP", "/tools/docverse/jpg-to-webp"],
  ["merge two PDF files", "/tools/merge-pdf"],
  ["two PDFs merge", "/tools/merge-pdf"],
  ["PDF under 200 KB", "/tools/compress-pdf"],
  ["pdf to 1 mb", "/tools/compress-pdf"],
  ["pdff compress", "/tools/compress-pdf"],
  ["20 kb photo", "/tools/docverse/compress-image-20kb"],
  ["फ़ोटो २०केबी", "/tools/docverse/compress-image-20kb"],
  ["पीडीएफ जोड़ना", "/tools/merge-pdf"],
  ["pdf jodna", "/tools/merge-pdf"],
  ["पीडीएफ पेज अलग करना", "/tools/split-pdf"],
  ["photo se pdf banana", "/tools/images-to-pdf"],
  ["आधार मास्क", "/tools/docverse/aadhaar-masking"],
  ["सिग्नेचर साइज", "/tools/docverse/resize-signature"],
  ["पासपोर्ट साइज फोटो", "/tools/docverse/passport-photo"],
  ["gst bill banana", "/tools/business/invoice-generator"],
  ["जीएसटी कैलकुलेटर", "/tools/gst-calculator"],
  ["सेलर पेआउट", "/tools/business/marketplace-seller-payout"],
  ["amazon settlement audit", "/tools/business/marketplace-seller-payout"],
  ["अटेंडेंस कैलकुलेटर", "/tools/education/attendance-calculator"],
  ["सीजीपीए से प्रतिशत", "/tools/education/cgpa-percentage"],
  ["कैंपेन लिंक", "/tools/seo/utm-builder"],
  ["hindi typing test", "/jobs/tools/typing-speed-test"],
  ["JSON Tools", "/tools/developer/json-tools"],
  ["salary tax", "/tools/salary-tax-calculator"],
  ["Photo 20 KB karni hai", "/tools/docverse/compress-image-20kb"],
  ["फोटो 20 केबी करनी है", "/tools/docverse/compress-image-20kb"],
  ["PDF ka size kam karo", "/tools/compress-pdf"],
  ["pdf compress karo", "/tools/compress-pdf"],
  ["Meesho payment check karna hai", "/tools/business/marketplace-seller-payout"],
  ["Meesho payment check karna hai,", "/tools/business/marketplace-seller-payout"],
  ["How to compress a PDF to 200 KB?", "/tools/compress-pdf"],
  ["Salary calculate karo", "/tools/finance/ctc-salary-breakup"],
  ["salary tax calculate", "/tools/salary-tax-calculator"],
  ["salary hike calculate", "/tools/finance/salary-hike"],
] as const;

const catalog = getUnifiedToolCatalog();
for (const [query, expected] of cases) {
  assert.equal(searchToolCatalog(query, catalog.length, catalog)[0]?.path, expected, query);
}

const enabled = catalog.filter(({ path }) => path !== "/tools/docverse/png-to-jpg");
assert.deepEqual(searchToolCatalog("PNG to JPG", enabled.length, enabled), []);
assert.deepEqual(searchToolCatalog("zqx unmatched query"), []);
assert.ok(searchToolCatalog("20 KB photo").every(({ path }) => !path.endsWith("200kb")));
console.log(`Verified ${cases.length} catalog queries, disabled tools, and empty results.`);
