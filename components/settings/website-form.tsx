"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useUpdateCompany } from "@/hooks/use-company";
import { useRole } from "@/hooks/use-me";
import type { Company } from "@/lib/api/types";
import { errorMessage } from "@/lib/errors";
import { websiteSchema, type WebsiteValues } from "@/lib/validation/forms";

export function WebsiteForm({ company }: { company: Company }) {
  const { isAdmin } = useRole();
  const update = useUpdateCompany();
  const form = useForm<WebsiteValues>({ resolver: zodResolver(websiteSchema), values: { website_url: company.website_url ?? "" } });
  const { errors, isDirty } = form.formState;

  const submit = form.handleSubmit(async ({ website_url }) => {
    try {
      // An empty string clears the website; the API ignores null.
      await update.mutateAsync({ website_url });
      toast.success(website_url ? "Website saved" : "Website removed");
    } catch (err) {
      toast.error(errorMessage(err));
    }
  });

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-2">
      <Label htmlFor="company-url">Website address</Label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input
          id="company-url"
          type="url"
          readOnly={!isAdmin}
          placeholder="https://example.com"
          aria-invalid={Boolean(errors.website_url)}
          aria-describedby="company-url-help"
          className="sm:max-w-md"
          {...form.register("website_url")}
        />
        {isAdmin && <Button type="submit" disabled={!isDirty || update.isPending}>{update.isPending ? "Saving" : "Save"}</Button>}
      </div>
      <p id="company-url-help" className={errors.website_url ? "text-xs text-destructive" : "text-xs text-muted-foreground"}>
        {errors.website_url?.message ??
          (isAdmin
            ? "Use the exact address visitors see, including www if it has it. Only this address can load the feed in a browser."
            : "Only admins can change the website.")}
      </p>
    </form>
  );
}
