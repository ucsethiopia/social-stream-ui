"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useCompany, useUpdateCompany } from "@/hooks/use-company";
import { useRole } from "@/hooks/use-me";
import { errorMessage } from "@/lib/errors";
import { companyNameSchema, type CompanyNameValues } from "@/lib/validation/forms";

export function CompanyForm() {
  const { data: company, isPending } = useCompany();
  const { isAdmin } = useRole();
  const update = useUpdateCompany();
  const form = useForm<CompanyNameValues>({ resolver: zodResolver(companyNameSchema), defaultValues: { name: "" } });
  const { reset } = form;

  useEffect(() => {
    if (company) reset({ name: company.name });
  }, [company, reset]);

  const submit = form.handleSubmit(async (values) => {
    try {
      const saved = await update.mutateAsync({ name: values.name });
      reset({ name: saved.name });
      toast.success("Organisation updated");
    } catch (err) {
      toast.error(errorMessage(err));
    }
  });

  if (isPending) return <Skeleton className="h-36 rounded-xl" />;
  const { errors, isDirty } = form.formState;

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="company-name">Organisation name</Label>
          <Input id="company-name" readOnly={!isAdmin} aria-invalid={Boolean(errors.name)} {...form.register("name")} />
          <p className="text-xs text-muted-foreground">{errors.name?.message ?? "Shown on LinkedIn, Facebook and Telegram previews."}</p>
        </div>
      </div>
      {isAdmin ? (
        <div>
          <Button type="submit" disabled={!isDirty || update.isPending}>{update.isPending ? "Saving" : "Save changes"}</Button>
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">Only admins can change the organisation profile.</p>
      )}
    </form>
  );
}
