import { buildUrl } from "@/lib/api/client";
import { publicFeedPath } from "@/lib/api/endpoints";

const EXAMPLE_PAGE_SIZE = 10;

export function feedUrl(slug: string): string {
  return buildUrl(publicFeedPath(slug));
}

/** Field names match PublicNewsItem in the backend (app/schemas/public_news.py). */
export function feedExample(slug: string): string {
  return `const res = await fetch("${feedUrl(slug)}?page=1&page_size=${EXAMPLE_PAGE_SIZE}");
if (!res.ok) throw new Error(\`Feed error \${res.status}\`);
const { items, total } = await res.json();

// Each item has: public_id, title, subtitle, body, date,
// tags, main_image, extra_images, location, published_at`;
}
