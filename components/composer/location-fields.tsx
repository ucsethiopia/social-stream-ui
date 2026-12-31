"use client";

import { Globe, MapPin } from "lucide-react";
import { Controller, type UseFormReturn } from "react-hook-form";
import { CountryCombobox } from "@/components/composer/country-combobox";
import { FieldError } from "@/components/composer/field-error";
import { TagCombobox } from "@/components/composer/tag-combobox";
import { Label } from "@/components/ui/label";
import { SCOPE_LABELS, scopeFor } from "@/lib/location";
import type { PostDraft } from "@/lib/post-draft";

/** Local or Overseas follows from the country, so there's no separate switch to get wrong. */
function ScopeBadge({ country }: { country: string }) {
  if (!country) return null;
  const scope = scopeFor(country);
  const Icon = scope === "local" ? MapPin : Globe;
  return (
    <span aria-live="polite" className="inline-flex items-center gap-1 rounded-full bg-brand-soft px-2 py-0.5 text-xs font-medium text-brand-ink">
      <Icon className="size-3" aria-hidden />
      {SCOPE_LABELS[scope]}
    </span>
  );
}

interface LocationFieldsProps {
  form: UseFormReturn<PostDraft>;
  readOnly: boolean;
  citiesIn: (country: string) => string[];
}

export function LocationFields({ form, readOnly, citiesIn }: LocationFieldsProps) {
  const { control, watch, setValue, formState } = form;
  const country = watch("country");

  return (
    <>
      <div className="flex flex-col gap-2">
        <div className="flex min-h-5 items-center justify-between">
          <Label htmlFor="post-country">Country</Label>
          <ScopeBadge country={country} />
        </div>
        <Controller
          control={control}
          name="country"
          render={({ field }) => (
            <CountryCombobox
              id="post-country"
              value={field.value}
              disabled={readOnly}
              onChange={(code) => {
                // A city from the old country would be wrong in the new one.
                if (code !== field.value) setValue("city", "", { shouldDirty: true, shouldValidate: true });
                field.onChange(code);
              }}
            />
          )}
        />
        <FieldError id="post-country-error" message={formState.errors.country?.message} />
      </div>
      <div className="flex flex-col gap-2">
        <div className="flex min-h-5 items-center">
          <Label htmlFor="post-city">City</Label>
        </div>
        <Controller
          control={control}
          name="city"
          render={({ field }) => (
            <TagCombobox
              id="post-city"
              value={field.value}
              onChange={field.onChange}
              suggestions={citiesIn(country)}
              placeholder={country ? "Where did this happen?" : "Choose a country first"}
              disabled={readOnly || !country}
            />
          )}
        />
        <FieldError id="post-city-error" message={formState.errors.city?.message} />
      </div>
    </>
  );
}
