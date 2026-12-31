import { WORDMARK_PATH } from "@/components/layout/logo-paths";
import { ProductMark, ProductMarkArt } from "@/components/layout/product-mark";
import { cn } from "@/lib/utils";

/**
 * The full logo. The wordmark takes the surrounding text colour, so it's Mocha
 * Green on light surfaces and sand on dark ones (including the preview stage).
 */
export function BrandMark({ className, compact = false }: { className?: string; compact?: boolean }) {
  if (compact) return <ProductMark className={className} />;
  return (
    <svg viewBox="0 0 306 64" role="img" aria-label="Social Stream" className={cn("h-9 w-auto shrink-0", className)}>
      <ProductMarkArt />
      <path d={WORDMARK_PATH} fill="currentColor" />
    </svg>
  );
}
