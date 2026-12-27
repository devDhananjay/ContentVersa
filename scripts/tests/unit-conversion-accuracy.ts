import assert from "node:assert/strict";
import { test } from "node:test";
import { calc } from "../../lib/tools/packs/global3000/packs/life-units-8";

const vectors = [
  ["bits-to-kb-cross", 8_000, "8 Kilobits (kb)", 8, "8,000 Bits (b)"],
  ["bits-to-kb-cross", 1, "0.001 Kilobits (kb)", 0.001, "1 Bits (b)"],
  ["bytes-to-kb-cross", 1_000, "1 Kilobytes (KB)", 1, "1,000 Bytes (B)"],
  ["bytes-to-mb-cross", 1_000_000, "1 Megabytes (MB)", 1, "1,000,000 Bytes (B)"],
  ["hz-to-rpm-cross", 1, "60 RPM", 60, "1 Hertz (Hz)"],
] as const;

// NIST SI prefixes and IEC byte definition: https://pml.nist.gov/cuu/Units/binary.html
for (const [slug, input, expected, reverseInput, reverseExpected] of vectors) {
  test(`${slug}: ${input} forward and ${reverseInput} reverse`, () => {
    const tool = calc.find((candidate) => candidate.slug === slug);
    assert.ok(tool);
    assert.equal(tool.compute({ val: input, dir: "forward" }).metrics[0].value, expected);
    assert.equal(tool.compute({ val: reverseInput, dir: "reverse" }).metrics[0].value, reverseExpected);
  });
}
