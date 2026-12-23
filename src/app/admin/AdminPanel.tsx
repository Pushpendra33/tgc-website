"use client";

import { useCallback, useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import {
  AdminCalendar,
  type AdminBookingRow as Row,
  type AdminMovieRow as AdminMovie,
} from "./AdminCalendar";
import { AdminCoupons, type AdminCouponRow } from "./AdminCoupons";
import { VENUE_CLOSE, VENUE_OPEN, inr } from "@/lib/services";
import { formatHour, formatRange, istNow } from "@/lib/time";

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
  const [tab, setTab] = useState<"bookings" | "calendar" | "enquiries" | "movies" | "coupons">("bookings");
  const [filter, setFilter] = useState("confirmed");
  const [movies, setMovies] = useState<AdminMovie[]>([]);
  const [coupons, setCoupons] = useState<AdminCouponRow[]>([]);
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
  const [editingMovieId, setEditingMovieId] = useState<string | null>(null);
  const [movieBusy, setMovieBusy] = useState(false);
  const [movieMsg, setMovieMsg] = useState<string | null>(null);
  const [reminderBusy, setReminderBusy] = useState(false);
  const [reminderMsg, setReminderMsg] = useState<string | null>(null);
  const [cancelTarget, setCancelTarget] = useState<Row | null>(null);
  const [cancelReason, setCancelReason] = useState("");
  const [cancelBusy, setCancelBusy] = useState(false);
  const [bookingMsg, setBookingMsg] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [lastRefreshed, setLastRefreshed] = useState<string | null>(null);

  const authHeaders = useCallback(() => {
    const token =
      pass ||
      (typeof window !== "undefined" ? sessionStorage.getItem("tgc-admin") || "" : "");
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

  const loadCoupons = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/coupons", {
        headers: authHeaders(),
        cache: "no-store",
      });
      if (!res.ok) return;
      const d = await res.json();
      setCoupons(d.coupons ?? []);
    } catch {
      /* ignore transient fetch failure */
    }
  }, [authHeaders]);

  useEffect(() => {
    if (data) {
      void loadMovies();
      void loadCoupons();
    }
  }, [data, loadMovies, loadCoupons]);

  useEffect(() => {
    if (tab !== "movies") return;
    const ctrl = new AbortController();
    const qs = new URLSearchParams({
      slotsDate: movieForm.date,
      hours: String(movieForm.hours),
    });
    if (editingMovieId) qs.set("excludeId", editingMovieId);
    fetch(`/api/admin/movies?${qs.toString()}`, {
      headers: authHeaders(),
      cache: "no-store",
      signal: ctrl.signal,
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.slots) setFreeHours(d.slots);
      })
      .catch(() => {});
    return () => ctrl.abort();
  }, [tab, movieForm.date, movieForm.hours, editingMovieId, movies, authHeaders]);

  function startEditMovie(m: AdminMovie) {
    setMovieMsg(null);
    setEditingMovieId(m.id);
    setMovieForm({
      title: m.title,
      series: m.series || "",
      description: m.description || "",
      date: m.date,
      startHour: m.startHour,
      hours: m.hours,
      price: m.price,
      seats: m.seats,
    });
  }

  function resetMovieForm() {
    setEditingMovieId(null);
    setMovieForm((f) => ({
      ...f,
      title: "",
      series: "Marvel",
      description: "",
      date: istNow().date,
      startHour: 19,
      hours: 3,
      price: 100,
      seats: 20,
    }));
  }

  async function saveMovie(e: React.FormEvent) {
    e.preventDefault();
    setMovieMsg(null);
    setMovieBusy(true);
    const isEdit = Boolean(editingMovieId);
    try {
      const res = await fetch("/api/admin/movies", {
        method: isEdit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify(
          isEdit ? { id: editingMovieId, ...movieForm } : movieForm,
        ),
      });
      const d = await res.json();
      if (!res.ok) {
        setMovieMsg(
          d.error ||
            (isEdit ? "Could not update movie." : "Could not schedule movie."),
        );
        return;
      }
      setMovieMsg(
        isEdit
          ? `Updated “${d.movie.title}” on ${d.movie.date}.`
          : `Scheduled “${d.movie.title}” on ${d.movie.date}.`,
      );
      if (isEdit) {
        resetMovieForm();
      } else {
        setMovieForm((f) => ({ ...f, title: "", description: "" }));
      }
      await loadMovies();
    } catch {
      setMovieMsg(
        isEdit ? "Could not update movie." : "Could not schedule movie.",
      );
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
      if (editingMovieId === id) resetMovieForm();
      setMovieMsg("Removed scheduled movie.");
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

  async function confirmCancelBooking(e: React.FormEvent) {
    e.preventDefault();
    if (!cancelTarget) return;
    setCancelBusy(true);
    setBookingMsg(null);
    try {
      const res = await fetch("/api/admin/bookings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify({
          id: cancelTarget.id,
          reason: cancelReason.trim() || undefined,
        }),
      });
      const d = await res.json();
      if (!res.ok) {
        setBookingMsg(d.error || "Could not cancel booking.");
        return;
      }
      setBookingMsg(`Cancelled ${cancelTarget.id} and opened that time slot again.`);
      setCancelTarget(null);
      setCancelReason("");
      await load();
    } catch {
      setBookingMsg("Could not cancel booking.");
    } finally {
      setCancelBusy(false);
    }
  }

  async function load(p?: string) {
    const token =
      p ??
      (pass ||
        (typeof window !== "undefined" ? sessionStorage.getItem("tgc-admin") || "" : ""));
    setError(null);
    setRefreshing(true);
    try {
      const res = await fetch("/api/admin/bookings", {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(d.error || `Couldn't load (HTTP ${res.status}).`);
        return;
      }
      sessionStorage.setItem("tgc-admin", token);
      setData(d);
      setLastRefreshed(new Date().toLocaleTimeString("en-IN"));
      void loadMovies();
      void loadCoupons();
    } catch {
      setError("Network error while loading bookings.");
    } finally {
      setRefreshing(false);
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
        <button type="button" className={`chip ${tab === "bookings" ? "!border-led" : ""}`} onClick={() => setTab("bookings")}>
          Bookings ({data.bookings.length})
        </button>
        <button type="button" className={`chip ${tab === "calendar" ? "!border-led" : ""}`} onClick={() => setTab("calendar")}>
          Calendar
        </button>
        <button type="button" className={`chip ${tab === "movies" ? "!border-led" : ""}`} onClick={() => setTab("movies")}>
          Movies ({movies.length})
        </button>
        <button type="button" className={`chip ${tab === "coupons" ? "!border-led" : ""}`} onClick={() => setTab("coupons")}>
          Coupons ({coupons.length})
        </button>
        <button type="button" className={`chip ${tab === "enquiries" ? "!border-led" : ""}`} onClick={() => setTab("enquiries")}>
          Enquiries ({data.enquiries.length})
        </button>
        <button
          type="button"
          className="chip hover:!border-led disabled:opacity-50"
          disabled={refreshing}
          onClick={() => void load()}
        >
          <RefreshCw className={`size-3.5 ${refreshing ? "animate-spin" : ""}`} aria-hidden />
          {refreshing ? "Refreshing…" : "Refresh"}
        </button>
        {tab === "bookings" && (
          <>
            <select className="input !w-auto !py-1.5" value={filter} onChange={(e) => setFilter(e.target.value)}>
              {["confirmed", "pending", "cancelled", "failed", "expired", "all"].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
            <button
              type="button"
              className="chip hover:!border-led"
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
      {(error || lastRefreshed) && (
        <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
          {lastRefreshed && <span className="text-ink-muted">Updated {lastRefreshed}</span>}
          {error && <span className="text-carrom">{error}</span>}
        </div>
      )}

      {(tab === "bookings" || tab === "calendar") && (bookingMsg || cancelTarget) && (
        <div className="mt-6">
          {bookingMsg && <p className="mb-3 text-sm text-led">{bookingMsg}</p>}
          {cancelTarget && (
            <form
              onSubmit={confirmCancelBooking}
              className="panel flex flex-wrap items-center gap-3 border-carrom/50 p-4 text-sm"
            >
              <div>
                <p className="font-semibold">
                  Cancel {cancelTarget.id} · {cancelTarget.customer.name} ({cancelTarget.serviceName} on {cancelTarget.date})?
                </p>
                <p className="text-xs text-ink-muted">
                  This releases the time slot immediately for other activities
                  {cancelTarget.status === "confirmed" ? " and emails the customer." : "."}
                </p>
              </div>
              <input
                className="input !w-auto min-w-[220px] flex-1 !py-1.5"
                placeholder="Reason (optional, e.g. Slot unavailable)"
                maxLength={300}
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
              />
              <button
                type="submit"
                disabled={cancelBusy}
                className="chip !border-carrom text-carrom disabled:opacity-50"
              >
                {cancelBusy ? "Cancelling…" : "Confirm cancel"}
              </button>
              <button
                type="button"
                className="chip"
                onClick={() => {
                  setCancelTarget(null);
                  setCancelReason("");
                }}
              >
                Keep booking
              </button>
            </form>
          )}
        </div>
      )}

      {tab === "calendar" ? (
        <AdminCalendar
          bookings={data.bookings}
          movies={movies}
          statusFilter={filter}
          onStatusFilterChange={setFilter}
          onSendReminders={sendTodayReminders}
          reminderBusy={reminderBusy}
          reminderMsg={reminderMsg}
          onCancelBooking={(b) => {
            setCancelTarget(b);
            setCancelReason("");
            setBookingMsg(null);
          }}
          onEditMovie={(m) => {
            startEditMovie(m);
            setTab("movies");
          }}
        />
      ) : tab === "bookings" ? (
        <div className="mt-6">
          <div className="overflow-x-auto rounded-xl border border-line">
            <table className="w-full min-w-[1040px] text-left text-sm">
              <thead className="bg-slab text-ink-muted">
                <tr>
                  {["ID", "Status", "Space", "When", "People", "Amount", "Guest", "Notifications", "Actions"].map((h) => (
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
                    <td className="px-3 py-2">
                      {b.status}
                      {b.cancelReason && (
                        <p className="mt-1 text-xs text-ink-muted">{b.cancelReason}</p>
                      )}
                    </td>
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
                    <td className="px-3 py-2">
                      {inr(b.amount)}
                      {b.couponCode && b.discount ? (
                        <span className="block text-xs text-led">
                          {b.couponCode} (−{inr(b.discount)})
                        </span>
                      ) : null}
                    </td>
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
                    <td className="px-3 py-2">
                      {(b.status === "confirmed" || b.status === "pending") && (
                        <button
                          type="button"
                          onClick={() => {
                            setCancelTarget(b);
                            setCancelReason("");
                            setBookingMsg(null);
                          }}
                          className="chip !py-1 text-xs text-carrom hover:!border-carrom"
                        >
                          Cancel booking
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                {!rows.length && (
                  <tr>
                    <td colSpan={9} className="px-3 py-8 text-center text-ink-muted">
                      No {filter} bookings yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : tab === "movies" ? (
        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.2fr]">
          <form onSubmit={saveMovie} className="panel p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="t-h3">
                {editingMovieId
                  ? "Edit movie screening"
                  : "Schedule a movie screening"}
              </h2>
              {editingMovieId && (
                <button
                  type="button"
                  onClick={() => {
                    resetMovieForm();
                    setMovieMsg(null);
                  }}
                  className="chip !py-1 text-xs"
                >
                  Cancel edit
                </button>
              )}
            </div>
            <p className="mt-1 text-sm text-ink-muted">
              Only open time slots for the venue can be scheduled. Movie slots automatically lock out all other activities during that time.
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
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="submit"
                disabled={movieBusy}
                className="btn btn-led disabled:opacity-50"
              >
                {movieBusy
                  ? editingMovieId
                    ? "Saving…"
                    : "Scheduling…"
                  : editingMovieId
                    ? "Save changes"
                    : "Add movie screening"}
              </button>
            </div>
          </form>

          <div className="grid content-start gap-3">
            <h2 className="t-h3">Scheduled movies</h2>
            {movies.map((m) => (
              <div
                key={m.id}
                className={`panel flex flex-wrap items-center justify-between gap-4 p-4 text-sm ${
                  editingMovieId === m.id ? "!border-led" : ""
                }`}
              >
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
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => startEditMovie(m)}
                    className="chip text-xs hover:!border-led"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteMovie(m.id)}
                    className="chip text-xs text-carrom hover:!border-carrom"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
            {!movies.length && (
              <p className="rounded-xl border border-line p-4 text-sm text-ink-muted">
                No movies scheduled yet.
              </p>
            )}
          </div>
        </div>
      ) : tab === "coupons" ? (
        <AdminCoupons
          coupons={coupons}
          authHeaders={authHeaders}
          onReload={loadCoupons}
        />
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
