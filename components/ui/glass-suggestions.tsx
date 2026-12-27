"use client";

import type { ComponentProps } from "react";
import { Button, ComboBox, Input, ListBox, ListBoxItem, Popover } from "react-aria-components";
import { ChevronDown, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { inputClassName } from "./input";
import { OptionIcon } from "./option-icon";

type GlassSuggestionsProps = Pick<ComponentProps<"input">, "id" | "name" | "placeholder" | "autoComplete" | "required" | "maxLength" | "onBlur" | "aria-describedby"> & {
  label: string;
  value: string;
  onChange: (value: string) => void;
  suggestions: readonly string[];
  icon: LucideIcon;
  inputStyle?: string;
  invalid?: boolean;
  showTrigger?: boolean;
};

export function GlassSuggestions({
  label, value, onChange, suggestions, icon: Icon, name, required, inputStyle, invalid, showTrigger, ...inputProps
}: GlassSuggestionsProps) {
  return (
    <ComboBox
      aria-label={label}
      name={name}
      isRequired={required}
      isInvalid={invalid}
      allowsCustomValue
      menuTrigger={showTrigger ? "input" : "focus"}
      inputValue={value}
      onInputChange={onChange}
      onSelectionChange={(key) => {
        if (typeof key === "string") onChange(key);
      }}
      defaultItems={Array.from(new Set(suggestions), (text) => ({ id: text }))}
      className="relative"
    >
      <Icon aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input {...inputProps} className={cn(inputStyle ?? inputClassName, "pl-9", showTrigger && "pr-10")} />
      {showTrigger && (
        <Button type="button" aria-label={`Suggestions for ${label}`}
          className="absolute inset-y-0 right-0 grid w-10 place-items-center rounded-r-xl text-muted-foreground hover:bg-muted/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring">
          <ChevronDown className="size-4" aria-hidden="true" />
        </Button>
      )}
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
