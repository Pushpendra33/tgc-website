"use client";

import { useState } from "react";
import { Tag } from "lucide-react";
import { couponLabel } from "@/lib/coupons";
import { inr, services } from "@/lib/services";

export interface AdminCouponRow {
  id: string;
  code: string;
  type: "percent" | "flat";
  value: number;
  maxDiscount?: number;
  minOrder?: number;
  services?: string[];
  maxUses?: number;
  expiresAt?: string;
  active: boolean;
  note?: string;
  usedCount: number;
  createdAt: string;
}

interface FormState {
  code: string;
  type: "percent" | "flat";
  value: number;
  maxDiscount: string;
  minOrder: string;
  services: string[];
  maxUses: string;
  expiresAt: string;
  active: boolean;
  note: string;
}

const EMPTY_FORM: FormState = {
  code: "",
  type: "percent",
  value: 20,
  maxDiscount: "",
  minOrder: "",
  services: [],
  maxUses: "",
  expiresAt: "",
  active: true,
  note: "",
};

export function AdminCoupons({
  coupons,
  authHeaders,
  onReload,
}: {
  coupons: AdminCouponRow[];
  authHeaders: () => { Authorization: string };
  onReload: () => Promise<void>;
}) {
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  function startEdit(c: AdminCouponRow) {
    setMsg(null);
    setEditingId(c.id);
    setForm({
      code: c.code,
      type: c.type,
      value: c.value,
      maxDiscount: c.maxDiscount != null ? String(c.maxDiscount) : "",
      minOrder: c.minOrder != null ? String(c.minOrder) : "",
      services: c.services ?? [],
      maxUses: c.maxUses != null ? String(c.maxUses) : "",
      expiresAt: c.expiresAt ?? "",
      active: c.active,
      note: c.note ?? "",
    });
  }

  function resetForm() {
    setEditingId(null);
    setForm(EMPTY_FORM);
  }

  function toggleService(id: string) {
    setForm((f) => ({
      ...f,
      services: f.services.includes(id)
        ? f.services.filter((s) => s !== id)
        : [...f.services, id],
    }));
  }

  async function saveCoupon(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    setBusy(true);
    const isEdit = Boolean(editingId);
    try {
      const res = await fetch("/api/admin/coupons", {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify({
          ...(isEdit ? { id: editingId } : {}),
          code: form.code.trim().toUpperCase(),
          type: form.type,
          value: Number(form.value) || 0,
          maxDiscount: form.type === "percent" ? form.maxDiscount.trim() : "",
          minOrder: form.minOrder.trim(),
          services: form.services,
          maxUses: form.maxUses.trim(),
          expiresAt: form.expiresAt.trim(),
          active: form.active,
          note: form.note.trim(),
        }),
      });
      const d = await res.json();
      if (!res.ok) {
        setMsg(
          d.error ||
            (isEdit ? "Could not update coupon." : "Could not create coupon."),
        );
        return;
      }
      setMsg(
        isEdit
          ? `Updated coupon ${d.coupon.code}.`
          : `Created coupon ${d.coupon.code}.`,
      );
      resetForm();
      await onReload();
    } catch {
      setMsg(isEdit ? "Could not update coupon." : "Could not create coupon.");
    } finally {
      setBusy(false);
    }
  }

  async function toggleActive(c: AdminCouponRow) {
    setMsg(null);
    try {
      const res = await fetch("/api/admin/coupons", {
        method: "PATCH",
        headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify({ id: c.id, toggleActive: !c.active }),
      });
      const d = await res.json();
      if (!res.ok) {
        setMsg(d.error || "Could not update coupon status.");
        return;
      }
      await onReload();
    } catch {
      setMsg("Could not update coupon status.");
    }
  }

  async function deleteCoupon(id: string) {
    setMsg(null);
    try {
      const res = await fetch(`/api/admin/coupons?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
        headers: authHeaders(),
      });
      const d = await res.json();
      if (!res.ok) {
        setMsg(d.error || "Could not remove coupon.");
        return;
      }
      if (editingId === id) resetForm();
      setMsg("Removed coupon.");
      await onReload();
    } catch {
      setMsg("Could not remove coupon.");
    }
  }

  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.2fr]">
      <form onSubmit={saveCoupon} className="panel p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="t-h3">
            {editingId ? "Edit discount coupon" : "Create discount coupon"}
          </h2>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                resetForm();
                setMsg(null);
              }}
              className="chip !py-1 text-xs"
            >
              Cancel edit
            </button>
          )}
        </div>
        <p className="mt-1 text-sm text-ink-muted">
          Guests can enter active coupon codes during checkout on `/book`. Use 100% (or flat off ≥ booking total) to waive the entire amount.
        </p>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label>
            <span className="label">Coupon code</span>
            <input
              className="input uppercase"
              required
              minLength={2}
              maxLength={24}
              placeholder="MARVEL20"
              value={form.code}
              onChange={(e) =>
                setForm({ ...form, code: e.target.value.toUpperCase() })
              }
            />
          </label>
          <label>
            <span className="label">Discount type</span>
            <select
              className="input"
              value={form.type}
              onChange={(e) =>
                setForm({
                  ...form,
                  type: e.target.value === "flat" ? "flat" : "percent",
                })
              }
            >
              <option value="percent">Percentage (% off)</option>
              <option value="flat">Flat amount (₹ off)</option>
            </select>
          </label>
          <label>
            <span className="label">
              {form.type === "percent" ? "Percentage (1–100%)" : "Flat off (₹)"}
            </span>
            <input
              type="number"
              className="input"
              required
              min={1}
              max={form.type === "percent" ? 100 : 50000}
              value={form.value}
              onChange={(e) =>
                setForm({ ...form, value: Number(e.target.value) || 1 })
              }
            />
          </label>
          {form.type === "percent" && (
            <label>
              <span className="label">Max discount cap (₹, optional)</span>
              <input
                type="number"
                className="input"
                min={1}
                placeholder="No cap"
                value={form.maxDiscount}
                onChange={(e) =>
                  setForm({ ...form, maxDiscount: e.target.value })
                }
              />
            </label>
          )}
          <label>
            <span className="label">Min booking amount (₹, optional)</span>
            <input
              type="number"
              className="input"
              min={1}
              placeholder="Any amount"
              value={form.minOrder}
              onChange={(e) => setForm({ ...form, minOrder: e.target.value })}
            />
          </label>
          <label>
            <span className="label">Usage limit (optional)</span>
            <input
              type="number"
              className="input"
              min={1}
              placeholder="Unlimited"
              value={form.maxUses}
              onChange={(e) => setForm({ ...form, maxUses: e.target.value })}
            />
          </label>
          <label>
            <span className="label">Valid until (optional)</span>
            <input
              type="date"
              className="input"
              value={form.expiresAt}
              onChange={(e) => setForm({ ...form, expiresAt: e.target.value })}
            />
          </label>
          <label className="sm:col-span-2">
            <span className="label">Description / note (optional)</span>
            <input
              className="input"
              maxLength={200}
              placeholder="Opening weekend offer"
              value={form.note}
              onChange={(e) => setForm({ ...form, note: e.target.value })}
            />
          </label>
        </div>

        <div className="mt-4">
          <span className="label">
            Valid spaces (leave unchecked for all spaces)
          </span>
          <div className="mt-1.5 flex flex-wrap gap-2">
            {services.map((s) => {
              const checked = form.services.includes(s.id);
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => toggleService(s.id)}
                  className={`chip text-xs ${
                    checked ? "!border-led bg-led/15 text-ink" : ""
                  }`}
                >
                  {s.emoji} {s.name}
                </button>
              );
            })}
          </div>
        </div>

        <label className="mt-4 inline-flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={form.active}
            onChange={(e) => setForm({ ...form, active: e.target.checked })}
            className="accent-led"
          />
          Coupon is active
        </label>

        {msg && <p className="mt-3 text-sm text-led">{msg}</p>}
        <div className="mt-4">
          <button
            type="submit"
            disabled={busy}
            className="btn btn-led disabled:opacity-50"
          >
            {busy
              ? editingId
                ? "Saving…"
                : "Creating…"
              : editingId
                ? "Save coupon"
                : "Create coupon"}
          </button>
        </div>
      </form>

      <div className="grid content-start gap-3">
        <h2 className="t-h3">Discount coupons ({coupons.length})</h2>
        {coupons.map((c) => {
          const scope =
            c.services && c.services.length > 0
              ? c.services
                  .map((id) => services.find((s) => s.id === id)?.name || id)
                  .join(", ")
              : "All spaces";
          return (
            <div
              key={c.id}
              className={`panel flex flex-wrap items-center justify-between gap-4 p-4 text-sm ${
                editingId === c.id ? "!border-led" : ""
              } ${!c.active ? "opacity-65" : ""}`}
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Tag className="size-4 text-led" aria-hidden />
                  <b className="font-mono text-base">{c.code}</b>
                  <span className="text-led font-medium">
                    {couponLabel(c)}
                  </span>
                  <span
                    className={`rounded px-1.5 py-0.5 text-[11px] uppercase ${
                      c.active
                        ? "bg-green-900/50 text-green-200"
                        : "bg-white/10 text-ink-muted"
                    }`}
                  >
                    {c.active ? "Active" : "Paused"}
                  </span>
                </div>
                <p className="mt-1 text-xs text-ink-muted">
                  {scope}
                  {c.minOrder ? ` · Min ${inr(c.minOrder)}` : ""}
                  {` · Used ${c.usedCount}${c.maxUses ? `/${c.maxUses}` : ""}`}
                  {c.expiresAt ? ` · Expires ${c.expiresAt}` : ""}
                </p>
                {c.note && (
                  <p className="mt-1 text-xs text-ink-muted">{c.note}</p>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => void toggleActive(c)}
                  className="chip text-xs hover:!border-led"
                >
                  {c.active ? "Pause" : "Activate"}
                </button>
                <button
                  type="button"
                  onClick={() => startEdit(c)}
                  className="chip text-xs hover:!border-led"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => void deleteCoupon(c.id)}
                  className="chip text-xs text-carrom hover:!border-carrom"
                >
                  Remove
                </button>
              </div>
            </div>
          );
        })}
        {!coupons.length && (
          <p className="rounded-xl border border-line p-4 text-sm text-ink-muted">
            No discount coupons created yet.
          </p>
        )}
      </div>
    </div>
  );
}
