"use client";

import { useEffect, useState } from "react";
import { inr } from "@/lib/services";
import { formatRange } from "@/lib/time";

interface Row {
  id: string;
  status: string;
  serviceName: string;
  planLabel: string;
  date: string;
  startHour: number | null;
  hours: number;
  persons: number;
  amount: number;
  customer: { name: string; phone: string; email: string; notes?: string };
  razorpay?: { paymentId?: string };
  createdAt: string;
  notifications: { channel: string; ok: boolean; detail?: string }[];
}
interface Enq {
  id: string;
  kind: string;
  name: string;
  phone: string;
  email: string;
  date?: string;
  guests?: number;
  message?: string;
  meta?: Record<string, string>;
  createdAt: string;
}

function toCsv(rows: Row[]) {
  const head = ["id", "status", "service", "plan", "date", "time", "people", "amount", "name", "phone", "email", "payment_id", "created_at"];
  const lines = rows.map((r) =>
    [r.id, r.status, r.serviceName, r.planLabel, r.date, r.startHour != null ? formatRange(r.startHour, r.hours) : "package", r.persons, r.amount, r.customer.name, r.customer.phone, r.customer.email, r.razorpay?.paymentId ?? "", r.createdAt]
      .map((v) => `"${String(v).replace(/"/g, '""')}"`)
      .join(","),
  );
  return [head.join(","), ...lines].join("\n");
}

export function AdminPanel() {
  const [pass, setPass] = useState("");
  const [data, setData] = useState<{ bookings: Row[]; enquiries: Enq[] } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<"bookings" | "enquiries">("bookings");
  const [filter, setFilter] = useState("confirmed");

  async function load(p = pass) {
    setError(null);
    try {
      const res = await fetch("/api/admin/bookings", { headers: { Authorization: `Bearer ${p}` } });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(d.error || `Couldn't load (HTTP ${res.status}).`);
        return;
      }
      sessionStorage.setItem("tgc-admin", p);
      setData(d);
    } catch {
      setError("Network error while loading bookings.");
    }
  }

  useEffect(() => {
    const saved = sessionStorage.getItem("tgc-admin");
    if (saved) {
      setPass(saved);
      load(saved);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!data) {
    return (
      <section className="wrap grid min-h-[60vh] max-w-md place-items-center py-16">
        <form
          className="panel grid w-full gap-4 p-6"
          onSubmit={(e) => {
            e.preventDefault();
            load();
          }}
        >
          <h1 className="t-h3">TGC bookings</h1>
          <label>
            <span className="label">Admin password</span>
            <input type="password" className="input" value={pass} onChange={(e) => setPass(e.target.value)} autoFocus />
          </label>
          {error && <p className="text-sm text-led">{error}</p>}
          <button className="btn btn-primary">Open dashboard</button>
        </form>
      </section>
    );
  }

  const rows = data.bookings.filter((b) => filter === "all" || b.status === filter);
  const revenue = data.bookings.filter((b) => b.status === "confirmed").reduce((n, b) => n + b.amount, 0);

  return (
    <section className="wrap py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="t-h2">TGC dashboard</h1>
        <p className="text-ink-muted">
          Confirmed revenue: <b className="text-ink">{inr(revenue)}</b>
        </p>
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-2">
        <button className={`chip ${tab === "bookings" ? "!border-led" : ""}`} onClick={() => setTab("bookings")}>
          Bookings ({data.bookings.length})
        </button>
        <button className={`chip ${tab === "enquiries" ? "!border-led" : ""}`} onClick={() => setTab("enquiries")}>
          Enquiries ({data.enquiries.length})
        </button>
        <button className="chip" onClick={() => load()}>
          Refresh
        </button>
        {tab === "bookings" && (
          <>
            <select className="input !w-auto !py-1.5" value={filter} onChange={(e) => setFilter(e.target.value)}>
              {["confirmed", "pending", "failed", "expired", "all"].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
            <button
              className="chip"
              onClick={() => {
                const url = URL.createObjectURL(new Blob([toCsv(rows)], { type: "text/csv" }));
                const a = document.createElement("a");
                a.href = url;
                a.download = `tgc-bookings-${new Date().toISOString().slice(0, 10)}.csv`;
                a.click();
              }}
            >
              Download CSV
            </button>
          </>
        )}
      </div>

      {tab === "bookings" ? (
        <div className="mt-6 overflow-x-auto rounded-xl border border-line">
          <table className="w-full min-w-[960px] text-left text-sm">
            <thead className="bg-slab text-ink-muted">
              <tr>
                {["ID", "Status", "Space", "When", "People", "Amount", "Guest", "Notifications"].map((h) => (
                  <th key={h} className="px-3 py-2 font-medium">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((b) => (
                <tr key={b.id} className="border-t border-line align-top">
                  <td className="px-3 py-2 font-mono">{b.id}</td>
                  <td className="px-3 py-2">{b.status}</td>
                  <td className="px-3 py-2">
                    {b.serviceName}
                    <br />
                    <span className="text-ink-muted">{b.planLabel}</span>
                  </td>
                  <td className="px-3 py-2">
                    {b.date}
                    <br />
                    <span className="text-ink-muted">{b.startHour != null ? formatRange(b.startHour, b.hours) : "Package"}</span>
                  </td>
                  <td className="px-3 py-2">{b.persons}</td>
                  <td className="px-3 py-2">{inr(b.amount)}</td>
                  <td className="px-3 py-2">
                    {b.customer.name}
                    <br />
                    <a className="link" href={`tel:${b.customer.phone}`}>
                      {b.customer.phone}
                    </a>
                    <br />
                    <span className="text-ink-muted">{b.customer.email}</span>
                    {b.customer.notes && <p className="mt-1 text-ink-muted">“{b.customer.notes}”</p>}
                  </td>
                  <td className="px-3 py-2">
                    {b.notifications.map((n, i) => (
                      <span key={i} title={n.detail} className={`mr-1 inline-block rounded px-1.5 ${n.ok ? "bg-green-900/50" : "bg-red-900/50"}`}>
                        {n.channel}
                      </span>
                    ))}
                  </td>
                </tr>
              ))}
              {!rows.length && (
                <tr>
                  <td colSpan={8} className="px-3 py-8 text-center text-ink-muted">
                    No {filter} bookings yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <ul className="mt-6 grid gap-3">
          {data.enquiries.map((e) => (
            <li key={e.id} className="panel p-4 text-sm">
              <div className="flex flex-wrap justify-between gap-2">
                <b>
                  {e.kind}: {e.name}
                </b>
                <span className="text-ink-muted">{new Date(e.createdAt).toLocaleString("en-IN")}</span>
              </div>
              <p className="mt-1">
                <a className="link" href={`tel:${e.phone}`}>
                  {e.phone}
                </a>{" "}
                {e.email} {e.date && `| ${e.date}`} {e.guests && `| ${e.guests} people`}
              </p>
              {e.meta && Object.entries(e.meta).map(([k, v]) => <p key={k} className="text-ink-muted">{k}: {v}</p>)}
              {e.message && <p className="mt-2 whitespace-pre-wrap text-ink-muted">{e.message}</p>}
            </li>
          ))}
          {!data.enquiries.length && <li className="text-ink-muted">No enquiries yet.</li>}
        </ul>
      )}
    </section>
  );
}
