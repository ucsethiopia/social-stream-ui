"use client";

import { Check, ChevronsUpDown } from "lucide-react";
import { useState } from "react";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { config } from "@/lib/config";
import { COUNTRIES, countryName } from "@/lib/countries";
import { cn } from "@/lib/utils";

/** The home country first, then the rest by name. */
const OPTIONS = [...COUNTRIES].sort((a, b) => Number(b.code === config.homeCountry) - Number(a.code === config.homeCountry));

interface CountryComboboxProps {
  id: string;
  /** ISO alpha-2, or "" when none is set. */
  value: string;
  onChange: (code: string) => void;
  disabled?: boolean;
}

export function CountryCombobox({ id, value, onChange, disabled }: CountryComboboxProps) {
  const [open, setOpen] = useState(false);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        id={id}
        disabled={disabled}
        role="combobox"
        aria-expanded={open}
        className={cn(
          "flex h-10 w-full items-center justify-between gap-2 rounded-md border bg-background px-3 text-left text-sm transition-shadow",
          "focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/30 focus-visible:outline-none disabled:opacity-60",
          !value && "text-muted-foreground",
        )}
      >
        <span className="truncate">{value ? countryName(value) : "Choose a country"}</span>
        <ChevronsUpDown className="size-4 shrink-0 opacity-50" />
      </PopoverTrigger>
      <PopoverContent className="w-(--radix-popover-trigger-width) min-w-56 p-0" align="start">
        <Command>
          <CommandInput placeholder="Search countries" />
          <CommandList>
            <CommandEmpty className="py-3 text-center text-sm text-muted-foreground">No country by that name.</CommandEmpty>
            <CommandGroup>
              {OPTIONS.map(({ code, name }) => (
                <CommandItem
                  key={code}
                  value={name}
                  onSelect={() => {
                    onChange(code);
                    setOpen(false);
                  }}
                >
                  <Check className={cn("size-4", code === value ? "opacity-100" : "opacity-0")} />
                  {name}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}
