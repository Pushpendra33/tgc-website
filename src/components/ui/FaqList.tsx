import { Plus } from "lucide-react";
import type { Faq } from "@/content/faqs";
import { faqSchema } from "@/lib/schema";
import { JsonLd } from "./JsonLd";

export function FaqList({ items, schema = true }: { items: Faq[]; schema?: boolean }) {
  return (
    <div className="divide-y divide-line border-y border-line">
      {schema && <JsonLd data={faqSchema(items)} />}
      {items.map((f) => (
        <details key={f.q} className="group py-5">
          <summary className="flex cursor-pointer list-none items-start justify-between gap-6 font-display text-lg font-semibold [&::-webkit-details-marker]:hidden">
            {f.q}
            <Plus className="mt-1 size-5 shrink-0 text-led transition-transform group-open:rotate-45" aria-hidden />
          </summary>
          <p className="measure mt-3 text-ink-muted">{f.a}</p>
        </details>
      ))}
    </div>
  );
}
