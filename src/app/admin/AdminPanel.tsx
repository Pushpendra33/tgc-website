"use client";

import { useCallback, useEffect, useState } from "react";
import { VENUE_CLOSE, VENUE_OPEN, inr } from "@/lib/services";
import { formatHour, formatRange, istNow } from "@/lib/time";

interface Row {
  id: string;
  status: string;
  serviceName: string;
  planLabel: string;
  movieTitle?: string;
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
interface AdminMovie {
  id: string;
  title: string;
  series?: string;
  description?: string;
  date: string;
  startHour: number;
  hours: number;
  price: number;
  seats: number;
  bookedSeats: number;
  seatsLeft: number;
  bookable: boolean;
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
  const [tab, setTab] = useState<"bookings" | "enquiries" | "movies">("bookings");
  const [filter, setFilter] = useState("confirmed");
  const [movies, setMovies] = useState<AdminMovie[]>([]);
  const [movieForm, setMovieForm] = useState(() => ({
    title: "",
    series: "Marvel",
    description: "",
    date: istNow().date,
    startHour: 19,
    hours: 3,
    price: 100,
    seats: 20,
  }));
  const [freeHours, setFreeHours] = useState<{ hour: number; available: boolean }[] | null>(null);
  const [movieBusy, setMovieBusy] = useState(false);
  const [movieMsg, setMovieMsg] = useState<string | null>(null);
  const [reminderBusy, setReminderBusy] = useState(false);
  const [reminderMsg, setReminderMsg] = useState<string | null>(null);

  const authHeaders = useCallback(() => {
    const token =
      pass ||
      (typeof window !== "undefined" ? sessionStorage.getItem("tgc_admin") || "" : "");
    return { Authorization: `Bearer ${token}` };
  }, [pass]);

  const loadMovies = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/movies", {
        headers: authHeaders(),
        cache: "no-store",
      });
      if (!res.ok) return;
      const d = await res.json();
      setMovies(d.movies ?? []);
    } catch {
      /* ignore transient fetch failure */
    }
  }, [authHeaders]);

  useEffect(() => {
    if (data) void loadMovies();
  }, [data, loadMovies]);

  useEffect(() => {
    if (tab !== "movies") return;
    const ctrl = new AbortController();
    fetch(
      `/api/slots?plan=movie-show&date=${movieForm.date}&hours=${movieForm.hours}&persons=1`,
      { cache: "no-store", signal: ctrl.signal },
    )
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.slots) setFreeHours(d.slots);
      })
      .catch(() => {});
    return () => ctrl.abort();
  }, [tab, movieForm.date, movieForm.hours]);

  async function createMovie(e: React.FormEvent) {
    e.preventDefault();
    setMovieMsg(null);
    setMovieBusy(true);
    try {
      const res = await fetch("/api/admin/movies", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify(movieForm),
      });
      const d = await res.json();
      if (!res.ok) {
        setMovieMsg(d.error || "Could not schedule movie.");
        return;
      }
      setMovieMsg(`Scheduled “${d.movie.title}” on ${d.movie.date}.`);
      setMovieForm((f) => ({ ...f, title: "", description: "" }));
      await loadMovies();
    } catch {
      setMovieMsg("Could not schedule movie.");
    } finally {
      setMovieBusy(false);
    }
  }

  async function deleteMovie(id: string) {
    setMovieMsg(null);
    try {
      const res = await fetch(`/api/admin/movies?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
        headers: authHeaders(),
      });
      const d = await res.json();
      if (!res.ok) {
        setMovieMsg(d.error || "Could not remove movie.");
        return;
      }
      await loadMovies();
    } catch {
      setMovieMsg("Could not remove movie.");
    }
  }

  async function sendTodayReminders() {
    setReminderBusy(true);
    setReminderMsg(null);
    try {
      const res = await fetch("/api/cron/reminders", {
        headers: authHeaders(),
        cache: "no-store",
      });
      const d = await res.json();
      if (!res.ok) {
        setReminderMsg(d.error || "Failed to send reminders.");
        return;
      }
      setReminderMsg(`Sent ${d.sent} reminder(s) for ${d.date} (${d.total} due).`);
    } catch {
      setReminderMsg("Failed to send reminders.");
    } finally {
      setReminderBusy(false);
    }
  }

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
        <button className={`chip ${tab === "movies" ? "!border-led" : ""}`} onClick={() => setTab("movies")}>
          Movies ({movies.length})
        </button>
        <button className={`chip ${tab === "enquiries" ? "!border-led" : ""}`} onClick={() => setTab("enquiries")}>
          Enquiries ({data.enquiries.length})
        </button>
        <button
          type="button"
          className="chip hover:!border-led disabled:opacity-50"
          disabled={reminderBusy}
          onClick={sendTodayReminders}
        >
          {reminderBusy ? "Sending reminders…" : "Send today's reminders"}
        </button>
        {reminderMsg && <span className="text-xs text-led">{reminderMsg}</span>}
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
                    {b.movieTitle && (
                      <>
                        <br />
                        <span className="text-led">{b.movieTitle}</span>
                      </>
                    )}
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
      ) : tab === "movies" ? (
        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.2fr]">
          <form onSubmit={createMovie} className="panel p-5">
            <h2 className="t-h3">Schedule a movie screening</h2>
            <p className="mt-1 text-sm text-ink-muted">
              Only open time slots for the screening room can be booked. Once added, guests can book seats from /book and get a reminder.
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <label className="sm:col-span-2">
                <span className="label">Movie title</span>
                <input
                  className="input"
                  required
                  placeholder="Avengers: Endgame"
                  value={movieForm.title}
                  onChange={(e) => setMovieForm({ ...movieForm, title: e.target.value })}
                />
              </label>
              <label>
                <span className="label">Series / tag</span>
                <input
                  className="input"
                  placeholder="Marvel"
                  value={movieForm.series}
                  onChange={(e) => setMovieForm({ ...movieForm, series: e.target.value })}
                />
              </label>
              <label>
                <span className="label">Date</span>
                <input
                  type="date"
                  className="input"
                  required
                  min={istNow().date}
                  value={movieForm.date}
                  onChange={(e) => setMovieForm({ ...movieForm, date: e.target.value })}
                />
              </label>
              <label>
                <span className="label">Duration (hours)</span>
                <input
                  type="number"
                  className="input"
                  min={1}
                  max={6}
                  required
                  value={movieForm.hours}
                  onChange={(e) => setMovieForm({ ...movieForm, hours: Number(e.target.value) || 3 })}
                />
              </label>
              <label>
                <span className="label">Price per seat (₹)</span>
                <input
                  type="number"
                  className="input"
                  min={1}
                  max={10000}
                  required
                  value={movieForm.price}
                  onChange={(e) => setMovieForm({ ...movieForm, price: Number(e.target.value) || 100 })}
                />
              </label>
              <label>
                <span className="label">Max seats</span>
                <input
                  type="number"
                  className="input"
                  min={1}
                  max={40}
                  required
                  value={movieForm.seats}
                  onChange={(e) => setMovieForm({ ...movieForm, seats: Number(e.target.value) || 20 })}
                />
              </label>
              <label className="sm:col-span-2">
                <span className="label">Notes (optional)</span>
                <input
                  className="input"
                  placeholder="Subtitles, Hindi/English audio, snacks note…"
                  value={movieForm.description}
                  onChange={(e) => setMovieForm({ ...movieForm, description: e.target.value })}
                />
              </label>
            </div>
            <div className="mt-4">
              <span className="label">Start time (green = slot free)</span>
              <div className="mt-2 grid grid-cols-3 gap-1.5 sm:grid-cols-5">
                {Array.from(
                  { length: VENUE_CLOSE - movieForm.hours - VENUE_OPEN + 1 },
                  (_, i) => VENUE_OPEN + i,
                ).map((hr) => {
                  const slotInfo = freeHours?.find((x) => x.hour === hr);
                  const available = slotInfo ? slotInfo.available : true;
                  const active = movieForm.startHour === hr;
                  return (
                    <button
                      key={hr}
                      type="button"
                      disabled={!available}
                      onClick={() => setMovieForm({ ...movieForm, startHour: hr })}
                      className={`rounded-lg border px-2 py-1.5 text-xs font-medium disabled:cursor-not-allowed disabled:line-through disabled:opacity-35 ${
                        active ? "border-led bg-led text-ink-dark" : "border-line hover:border-ink-muted"
                      }`}
                    >
                      {formatHour(hr)}
                    </button>
                  );
                })}
              </div>
            </div>
            {movieMsg && <p className="mt-3 text-sm text-led">{movieMsg}</p>}
            <button type="submit" disabled={movieBusy} className="btn btn-led mt-4 disabled:opacity-50">
              {movieBusy ? "Scheduling…" : "Add movie screening"}
            </button>
          </form>

          <div className="grid content-start gap-3">
            <h2 className="t-h3">Scheduled movies</h2>
            {movies.map((m) => (
              <div key={m.id} className="panel flex flex-wrap items-center justify-between gap-4 p-4 text-sm">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <b className="text-base">{m.title}</b>
                    {m.series && <span className="chip !py-0.5 text-xs">{m.series}</span>}
                    <span className="text-led">{inr(m.price)}/seat</span>
                  </div>
                  <p className="mt-1 text-ink-muted">
                    {m.date} · {formatRange(m.startHour, m.hours)} · {m.bookedSeats}/{m.seats} seats booked
                  </p>
                  {m.description && <p className="mt-1 text-xs text-ink-muted">{m.description}</p>}
                </div>
                <button
                  type="button"
                  onClick={() => deleteMovie(m.id)}
                  className="chip text-xs text-carrom hover:!border-carrom"
                >
                  Remove
                </button>
              </div>
            ))}
            {!movies.length && (
              <p className="rounded-xl border border-line p-4 text-sm text-ink-muted">
                No movies scheduled yet.
              </p>
            )}
          </div>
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
