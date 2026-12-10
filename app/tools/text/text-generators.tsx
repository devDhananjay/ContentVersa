"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { TextResult } from "./text-result";

const sentences = [
  "Lorem ipsum dolor sit amet, consectetur adipiscing elit.",
  "Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.",
  "Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.",
  "Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.",
  "Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.",
];

export function PlaceholderText() {
  const [count, setCount] = useState("3");
  const [value, setValue] = useState("");
  return (
    <form className="space-y-4" onSubmit={(event) => {
      event.preventDefault();
      setValue(Array.from({ length: Number(count) }, (_, paragraph) => Array.from(
        { length: 4 }, (_, sentence) => sentences[(paragraph + sentence) % sentences.length]
      ).join(" ")).join("\n\n"));
    }}>
      <label className="block max-w-xs space-y-2 text-sm font-medium">
        <span>Paragraphs</span>
        <Input type="number" min="1" max="12" required value={count} onChange={(event) => { setCount(event.target.value); setValue(""); }} />
      </label>
      <div className="flex gap-2">
        <Button type="submit">Generate text</Button>
        <Button type="button" variant="outline" onClick={() => { setCount("3"); setValue(""); }}>Reset</Button>
      </div>
      {value && <TextResult value={value} />}
    </form>
  );
}

const groups = [
  { label: "Lowercase letters", alphabet: "abcdefghijklmnopqrstuvwxyz" },
  { label: "Uppercase letters", alphabet: "ABCDEFGHIJKLMNOPQRSTUVWXYZ" },
  { label: "Numbers", alphabet: "0123456789" },
  { label: "Symbols", alphabet: "!@#$%&*+-=?_~" },
];

function createPassword(length: number, alphabets: string[]) {
  const alphabet = alphabets.join("");
  const bound = 256 - (256 % alphabet.length);
  const bytes = new Uint8Array(128);
  for (;;) {
    let value = "";
    while (value.length < length) {
      globalThis.crypto.getRandomValues(bytes);
      for (const byte of bytes) {
        if (byte < bound) value += alphabet[byte % alphabet.length];
        if (value.length === length) break;
      }
    }
    // Rejection sampling keeps valid passwords equally likely.
    if (alphabets.every((group) => Array.from(value).some((character) => group.includes(character)))) return value;
  }
}

export function PasswordGenerator() {
  const [length, setLength] = useState("20");
  const [selected, setSelected] = useState(groups.map(({ label }) => label));
  const [value, setValue] = useState("");
  const [error, setError] = useState("");
  return (
    <form className="space-y-4" onChange={() => { setValue(""); setError(""); }} onSubmit={(event) => {
      event.preventDefault();
      const alphabets = groups.filter(({ label }) => selected.includes(label)).map(({ alphabet }) => alphabet);
      if (!alphabets.length) return setError("Select at least one character group.");
      try {
        setValue(createPassword(Number(length), alphabets));
      } catch {
        setError("Secure random generation is unavailable in this browser.");
      }
    }}>
      <label className="block max-w-xs space-y-2 text-sm font-medium">
        <span>Length</span>
        <Input type="number" min="8" max="128" required value={length} onChange={(event) => setLength(event.target.value)} />
      </label>
      <fieldset className="grid gap-3 sm:grid-cols-2">
        <legend className="mb-2 text-sm font-medium">Characters to include</legend>
        {groups.map(({ label }) => (
          <label key={label} className="flex items-center gap-2 text-sm">
            <input type="checkbox" className="size-4 accent-primary" checked={selected.includes(label)} onChange={(event) => {
              setSelected(event.target.checked ? [...selected, label] : selected.filter((item) => item !== label));
            }} />
            {label}
          </label>
        ))}
      </fieldset>
      <div className="flex gap-2">
        <Button type="submit">Generate password</Button>
        <Button type="button" variant="outline" onClick={() => { setLength("20"); setSelected(groups.map(({ label }) => label)); setValue(""); setError(""); }}>Reset</Button>
      </div>
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      {value && <TextResult value={value} />}
    </form>
  );
}
