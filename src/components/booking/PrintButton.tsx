"use client";

import { Download } from "lucide-react";

export function PrintButton() {
  return (
    <button type="button" onClick={() => window.print()} className="btn btn-primary">
      <Download className="size-4" aria-hidden /> Download receipt (PDF)
    </button>
  );
}
