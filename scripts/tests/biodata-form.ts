import assert from "node:assert/strict";
import { test } from "node:test";
import { biodataFieldLimit, validateBiodataField } from "../../lib/tools/biodata-form";
import { biodataDraftSchema } from "../../lib/tools/biodata-draft";
import { BIODATA_TEMPLATES } from "../../lib/tools/biodata-templates";

test("full name is required and accepts multilingual names", () => {
  assert.ok(validateBiodataField("name", "   "));
  assert.ok(validateBiodataField("name", "Name123"));
  for (const name of ["अदिति शर्मा", "محمد علی", "D’Arcy-López", "M. S. Devi"]) {
    assert.equal(validateBiodataField("name", name), undefined);
  }
  assert.equal(validateBiodataField("contactName", ""), undefined);
});

test("birth date and time reject impossible and future values", () => {
  const options = { today: "2026-12-28" };
  assert.equal(validateBiodataField("birth", "2000-02-29", options), undefined);
  assert.ok(validateBiodataField("birth", "2001-02-29", options));
  assert.ok(validateBiodataField("birth", "2027-01-01", options));
  assert.equal(validateBiodataField("birthtime", "00:10"), undefined);
  assert.ok(validateBiodataField("birthtime", "25:00"));
});

test("height accepts metric and imperial entries; contact fields allow international numbers", () => {
  for (const height of ["165 cm", "165", "1.65 m", "5 ft 5 in", "5′5″"]) {
    assert.equal(validateBiodataField("height", height), undefined);
  }
  assert.ok(validateBiodataField("height", "5 ft 14 in"));
  assert.ok(validateBiodataField("height", "tall"));
  assert.equal(validateBiodataField("contact", "+44 (20) 7946-0958"), undefined);
  assert.ok(validateBiodataField("contact", "123"));
  assert.equal(validateBiodataField("contactEmail", "family+share@example.co.in"), undefined);
  assert.ok(validateBiodataField("contactEmail", "bad@email"));
});

test("free-text suggestions can be replaced with custom content", () => {
  assert.equal(validateBiodataField("location", "Udupi, Karnataka"), undefined);
  assert.equal(validateBiodataField("about", "Line one\nLine two", { multiline: true }), undefined);
  assert.ok(validateBiodataField("about", "a".repeat(biodataFieldLimit(true) + 1), { multiline: true }));
});

test("saved drafts accept editor fields and reject invalid templates, fields and photos", () => {
  const valid = { data: { name: "Aditi Sharma", about: "Optional\nsecond line" }, template: "rose", photo: "" };
  assert.equal(biodataDraftSchema.safeParse(valid).success, true);
  for (const { id } of BIODATA_TEMPLATES) {
    assert.equal(biodataDraftSchema.safeParse({ ...valid, template: id }).success, true, id);
  }
  for (const draft of [
    { ...valid, data: { ...valid.data, accountId: "other-user" } },
    { ...valid, data: { name: "Aditi 123" } },
    { ...valid, template: "other" },
    { ...valid, photo: "https://example.com/photo.jpg" },
  ]) {
    assert.equal(biodataDraftSchema.safeParse(draft).success, false);
  }
});
