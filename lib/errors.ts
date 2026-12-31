import { ApiError } from "@/lib/api/client";

export const DATE_NOT_SAVED = "Everything was saved except the date. The server refused the new date, so it keeps the old one.";

export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error) return error.message;
  return "Something went wrong.";
}
