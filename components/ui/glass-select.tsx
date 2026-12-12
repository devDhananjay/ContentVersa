"use client";

import {
  Children, isValidElement, useEffect, useId, useRef, useState,
  type ChangeEvent, type ComponentPropsWithoutRef, type ReactNode,
} from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { OptionIcon } from "./option-icon";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./select";

type GlassSelectProps = Omit<ComponentPropsWithoutRef<"select">, "multiple" | "size" | "value" | "defaultValue"> & {
  value?: string | number;
  defaultValue?: string | number;
  getOptionIcon?: (value: string) => LucideIcon | undefined;
};

function readOptions(children: ReactNode) {
  return Children.toArray(children).flatMap((child) => {
    if (!isValidElement<ComponentPropsWithoutRef<"option">>(child) || child.type !== "option") return [];
    const { children, disabled, label, value } = child.props;
    const text = label ?? Children.toArray(children).join("");
    return [{ value: String(value ?? text), text, disabled }];
  });
}

export function GlassSelect({
  children, className, id, value, defaultValue, name, form, disabled, required,
  onChange, onInvalid, autoComplete, getOptionIcon, ...triggerProps
}: GlassSelectProps) {
  const nativeRef = useRef<HTMLSelectElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const errorId = useId();
  const [uncontrolled, setUncontrolled] = useState<string>();
  const [validationMessage, setValidationMessage] = useState("");
  const options = readOptions(children);
  const requested = value ?? uncontrolled ?? defaultValue;
  const selected = options.find((option) => option.value === String(requested))
    ?? options.find((option) => !option.disabled);

  useEffect(() => {
    const select = nativeRef.current;
    const owner = select?.form;
    if (!select || !owner) return;

    const reset = (event: Event) => {
      queueMicrotask(() => {
        if (event.defaultPrevented) return;
        setUncontrolled(select.value);
        setValidationMessage("");
      });
    };
    owner.addEventListener("reset", reset);
    return () => owner.removeEventListener("reset", reset);
  }, [form]);

  function handleChange(event: ChangeEvent<HTMLSelectElement>) {
    setUncontrolled(event.currentTarget.value);
    setValidationMessage("");
    onChange?.(event);
  }

  return (
    <>
      <Select
        value={selected ? `option:${selected.value}` : ""}
        disabled={disabled || !options.length}
        onValueChange={(key) => {
          const select = nativeRef.current;
          if (!select) return;
          select.value = key.slice("option:".length);
          select.dispatchEvent(new Event("change", { bubbles: true }));
        }}
      >
        <SelectTrigger
          {...triggerProps as ComponentPropsWithoutRef<typeof SelectTrigger>}
          ref={triggerRef}
          id={id}
          className={cn("w-auto max-w-full", className)}
          aria-describedby={validationMessage ? [triggerProps["aria-describedby"], errorId].filter(Boolean).join(" ") : triggerProps["aria-describedby"]}
          aria-required={required || undefined}
          aria-invalid={validationMessage ? true : triggerProps["aria-invalid"]}
        >
          <SelectValue>
            {selected && (
              <span className="glass-select-label">
                <OptionIcon value={selected.value} label={selected.text} icon={getOptionIcon?.(selected.value)} />
                <span>{selected.text}</span>
              </span>
            )}
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          {options.map((option, index) => (
            <SelectItem
              key={`${option.value}-${index}`}
              value={`option:${option.value}`}
              disabled={option.disabled}
              iconValue={option.value}
              icon={getOptionIcon?.(option.value)}
            >
              {option.text}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {/* Keep the original values, native form submission, reset and validation. */}
      <select
        ref={nativeRef}
        hidden
        aria-hidden="true"
        tabIndex={-1}
        name={name}
        form={form}
        autoComplete={autoComplete}
        value={value}
        defaultValue={value === undefined ? defaultValue : undefined}
        disabled={disabled}
        required={required}
        onChange={handleChange}
        onInvalid={(event) => {
          onInvalid?.(event);
          if (event.defaultPrevented) return;
          event.preventDefault();
          setValidationMessage(event.currentTarget.validationMessage);
          triggerRef.current?.focus();
        }}
      >
        {children}
      </select>
      {validationMessage && <span id={errorId} role="alert" className="block text-xs text-destructive">{validationMessage}</span>}
    </>
  );
}
