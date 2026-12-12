"use client";

import type { ComponentProps } from "react";
import { ComboBox, Input, ListBox, ListBoxItem, Popover } from "react-aria-components";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { inputClassName } from "./input";
import { OptionIcon } from "./option-icon";

type GlassSuggestionsProps = Pick<ComponentProps<"input">, "id" | "name" | "placeholder" | "autoComplete" | "required"> & {
  label: string;
  value: string;
  onChange: (value: string) => void;
  suggestions: readonly string[];
  icon: LucideIcon;
};

export function GlassSuggestions({
  label, value, onChange, suggestions, icon: Icon, name, required, ...inputProps
}: GlassSuggestionsProps) {
  return (
    <ComboBox
      aria-label={label}
      name={name}
      isRequired={required}
      allowsCustomValue
      menuTrigger="focus"
      inputValue={value}
      onInputChange={onChange}
      onSelectionChange={(key) => {
        if (typeof key === "string") onChange(key);
      }}
      defaultItems={Array.from(new Set(suggestions), (text) => ({ id: text }))}
      className="relative"
    >
      <Icon aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input {...inputProps} className={cn(inputClassName, "pl-9")} />
      <Popover
        className="glass-menu z-[70] max-h-64 w-[var(--trigger-width)] overflow-y-auto rounded-2xl p-1.5 text-popover-foreground"
        offset={6}
      >
        <ListBox<{ id: string }> className="outline-none">
          {(item) => (
            <ListBoxItem id={item.id} textValue={item.id} className="glass-menu-row flex cursor-default items-center gap-2 rounded-xl px-2 py-1.5 text-sm outline-none">
              <OptionIcon value={item.id} icon={Icon} />
              <span className="break-all">{item.id}</span>
            </ListBoxItem>
          )}
        </ListBox>
      </Popover>
    </ComboBox>
  );
}
