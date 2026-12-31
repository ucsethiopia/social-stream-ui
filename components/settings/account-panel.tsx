"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useSession } from "@/lib/auth/session";
import { initials } from "@/lib/format";

/** The signed-in person. Editing happens in Clerk's profile window, which owns these details. */
export function AccountPanel() {
  const { user, openAccount } = useSession();
  if (!user) return null;

  return (
    <div className="flex flex-wrap items-center gap-4">
      <Avatar className="size-11 border border-border">
        {user.imageUrl && <AvatarImage src={user.imageUrl} alt="" />}
        <AvatarFallback aria-hidden className="bg-primary text-sm font-semibold text-primary-foreground">{initials(user.name)}</AvatarFallback>
      </Avatar>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold">{user.name}</p>
        <p className="truncate text-sm text-muted-foreground">{user.email}</p>
      </div>
      {openAccount ? (
        <Button type="button" variant="outline" onClick={openAccount}>Manage account</Button>
      ) : (
        <p className="basis-full text-xs text-muted-foreground">Account editing isn&apos;t available with sample data.</p>
      )}
    </div>
  );
}
