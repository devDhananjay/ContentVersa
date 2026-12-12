"use client";

import { GlassSelect } from "@/components/ui/glass-select";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

function safeEvalMath(expr: string): number {
  let pos = 0;
  const s = expr.replace(/\s+/g, "");
  if (!s) throw new Error("Enter a mathematical expression.");

  const peek = () => s[pos] ?? "";
  const eat = (ch: string) => {
    if (s[pos] === ch) { pos++; return true; }
    return false;
  };

  function parseNumberOrIdent(): number {
    if (eat("(")) {
      const val = parseExpr();
      if (!eat(")")) throw new Error("Missing closing parenthesis ')'.");
      return val;
    }
    const numMatch = /^[0-9]+(\.[0-9]+)?(e[+-]?[0-9]+)?/i.exec(s.slice(pos));
    if (numMatch) {
      pos += numMatch[0].length;
      return Number(numMatch[0]);
    }
    const idMatch = /^[a-zA-Z]+/.exec(s.slice(pos));
    if (idMatch) {
      const name = idMatch[0].toLowerCase();
      pos += name.length;
      if (name === "pi") return Math.PI;
      if (name === "e") return Math.E;
      if (!eat("(")) throw new Error(`Expected '(' after ${name}.`);
      const arg = parseExpr();
      if (!eat(")")) throw new Error(`Missing ')' after ${name}(...).`);
      if (name === "sin") return Math.sin((arg * Math.PI) / 180);
      if (name === "cos") return Math.cos((arg * Math.PI) / 180);
      if (name === "tan") return Math.tan((arg * Math.PI) / 180);
      if (name === "sqrt") return Math.sqrt(arg);
      if (name === "log") return Math.log10(arg);
      if (name === "ln") return Math.log(arg);
      if (name === "abs") return Math.abs(arg);
      throw new Error(`Unknown function: ${name}`);
    }
    throw new Error(`Unexpected character '${peek() || "EOF"}'.`);
  }

  function parseUnary(): number {
    if (eat("-")) return -parseUnary();
    if (eat("+")) return parseUnary();
    return parseNumberOrIdent();
  }

  function parsePower(): number {
    const base = parseUnary();
    if (eat("^")) return Math.pow(base, parsePower());
    return base;
  }

  function parseTerm(): number {
    let val = parsePower();
    while (peek() === "*" || peek() === "/" || peek() === "%") {
      const op = s[pos++];
      const rhs = parsePower();
      if (op === "*") val *= rhs;
      else if (op === "/") {
        if (rhs === 0) throw new Error("Cannot divide by zero.");
        val /= rhs;
      } else val %= rhs;
    }
    return val;
  }

  function parseExpr(): number {
    let val = parseTerm();
    while (peek() === "+" || peek() === "-") {
      const op = s[pos++];
      const rhs = parseTerm();
      val = op === "+" ? val + rhs : val - rhs;
    }
    return val;
  }

  const res = parseExpr();
  if (pos < s.length) throw new Error(`Unexpected trailing input '${s.slice(pos)}'.`);
  if (!Number.isFinite(res)) throw new Error("Result is undefined or out of range.");
  return res;
}

export function ScientificUnitCalc() {
  const [expr, setExpr] = useState("sin(30) + sqrt(144) * 2");
  const [unitKind, setUnitKind] = useState<"length" | "mass" | "temp">("length");
  const [val, setVal] = useState(100);

  let calcOut = "";
  let calcErr = "";
  try {
    calcOut = safeEvalMath(expr).toFixed(6).replace(/\.?0+$/, "");
  } catch (e) {
    calcErr = e instanceof Error ? e.message : "Invalid expression";
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="space-y-3 p-4 sm:p-6">
          <h2 className="font-semibold">Scientific Calculator (Degrees for sin/cos/tan)</h2>
          <Input value={expr} onChange={(e) => setExpr(e.target.value)} aria-label="Math expression" className="font-mono" />
          <div className="flex flex-wrap gap-2">
            {["sin(45)", "cos(60)", "sqrt(256)", "log(1000)", "pi * 5^2"].map((sample) => (
              <Button key={sample} type="button" size="sm" variant="outline" onClick={() => setExpr(sample)}>{sample}</Button>
            ))}
          </div>
          {calcErr ? <p className="text-sm text-destructive">{calcErr}</p> : <p className="text-2xl font-bold">= {calcOut}</p>}
        </CardContent>
      </Card>

      <Card>
        <CardContent className="space-y-3 p-4 sm:p-6">
          <h2 className="font-semibold">Quick Student Unit Converter</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <GlassSelect value={unitKind} onChange={(e) => setUnitKind(e.target.value as typeof unitKind)} className="h-10 px-3 text-sm">
              <option value="length">Length (cm / m / km / inch / ft)</option>
              <option value="mass">Mass (g / kg / lb / oz)</option>
              <option value="temp">Temperature (°C / °F / K)</option>
            </GlassSelect>
            <Input type="number" value={val} onChange={(e) => setVal(Number(e.target.value))} />
          </div>
          <div className="grid gap-2 text-sm sm:grid-cols-2">
            {unitKind === "length" && (
              <>
                <p className="rounded border p-2">{val} cm = {(val / 100).toFixed(4)} m · {(val / 2.54).toFixed(2)} in</p>
                <p className="rounded border p-2">{val} m = {(val * 3.28084).toFixed(2)} ft · {(val / 1000).toFixed(4)} km</p>
              </>
            )}
            {unitKind === "mass" && (
              <>
                <p className="rounded border p-2">{val} kg = {(val * 1000).toLocaleString()} g · {(val * 2.20462).toFixed(3)} lb</p>
                <p className="rounded border p-2">{val} g = {(val / 1000).toFixed(4)} kg · {(val * 0.035274).toFixed(3)} oz</p>
              </>
            )}
            {unitKind === "temp" && (
              <>
                <p className="rounded border p-2">{val} °C = {((val * 9) / 5 + 32).toFixed(2)} °F · {(val + 273.15).toFixed(2)} K</p>
                <p className="rounded border p-2">{val} °F = {(((val - 32) * 5) / 9).toFixed(2)} °C</p>
              </>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
