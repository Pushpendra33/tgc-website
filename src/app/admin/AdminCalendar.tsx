"use client";

import { useMemo, useState } from "react";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  Film,
  LayoutGrid,
  List,
  Mail,
  Phone,
  Users,
  X,
} from "lucide-react";
import { VENUE_CLOSE, VENUE_OPEN, inr } from "@/lib/services";
import { addDays, formatDate, formatHour, formatRange, istNow, weekdayOf } from "@/lib/time";

export interface AdminBookingRow {
  id: string;
  status: string;
  serviceId?: string;
  serviceName: string;
  planLabel: string;
  mode?: "slot" | "package";
  movieTitle?: string;
  cancelReason?: string;
  date: string;
  startHour: number | null;
  hours: number;
  persons: number;
  subtotal?: number;
  discount?: number;
  couponCode?: string;
  amount: number;
  customer: {
    name: string;
    phone: string;
    email: string;
    organisation?: string;
    notes?: string;
  };
  razorpay?: { paymentId?: string };
  createdAt: string;
  notifications: { channel: string; ok: boolean; detail?: string }[];
}

export interface AdminMovieRow {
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

type RangeMode = "day" | "week" | "month";
type DisplayMode = "grid" | "list";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const HOURS = Array.from(
  { length: VENUE_CLOSE - VENUE_OPEN },
  (_, i) => VENUE_OPEN + i,
);

function shiftMonth(date: string, delta: number): string {
  const [y, m] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1 + delta, 1)).toISOString().slice(0, 10);
}

function shortDay(date: string): string {
  const [y, m, d] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
}

function monthTitle(date: string): string {
  const [y, m] = date.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

function bookingTone(b: AdminBookingRow): string {
  if (b.status === "cancelled" || b.status === "failed" || b.status === "expired") {
    return "border-carrom/40 bg-carrom/10 text-ink-muted";
  }
  if (b.status === "pending") {
    return "border-dashed border-led/65 bg-led/10 text-ink";
  }
  switch (b.serviceId) {
    case "movie":
      return "border-led/70 bg-led/15 text-ink";
    case "gaming":
      return "border-techeve/70 bg-techeve/15 text-ink";
    case "coworking":
      return "border-teak/70 bg-teak/20 text-ink";
    default:
      return "border-techeve-deep/80 bg-techeve-deep/20 text-ink";
  }
}

function statusPill(status: string): string {
  switch (status) {
    case "confirmed":
      return "bg-green-900/50 text-green-200";
    case "pending":
      return "bg-led/20 text-led";
    case "cancelled":
    case "failed":
      return "bg-carrom/25 text-red-200";
    default:
      return "bg-white/10 text-ink-muted";
  }
}

const coversHour = (b: { startHour: number | null; hours: number }, h: number) =>
  b.startHour != null && b.startHour <= h && h < b.startHour + b.hours;

export function AdminCalendar({
  bookings,
  movies,
  statusFilter,
  onStatusFilterChange,
  onSendReminders,
  reminderBusy,
  reminderMsg,
  onCancelBooking,
  onEditMovie,
}: {
  bookings: AdminBookingRow[];
  movies: AdminMovieRow[];
  statusFilter: string;
  onStatusFilterChange: (next: string) => void;
  onSendReminders: () => void;
  reminderBusy: boolean;
  reminderMsg: string | null;
  onCancelBooking: (b: AdminBookingRow) => void;
  onEditMovie: (m: AdminMovieRow) => void;
}) {
  const today = useMemo(() => istNow().date, []);
  const [range, setRange] = useState<RangeMode>("week");
  const [display, setDisplay] = useState<DisplayMode>("grid");
  const [anchor, setAnchor] = useState(today);
  const [showMovies, setShowMovies] = useState(true);
  const [selectedBookingId, setSelectedBookingId] = useState<string | null>(null);
  const [selectedMovieId, setSelectedMovieId] = useState<string | null>(null);

  const filteredBookings = useMemo(
    () =>
      bookings.filter(
        (b) => statusFilter === "all" || b.status === statusFilter,
      ),
    [bookings, statusFilter],
  );

  const byDateBookings = useMemo(() => {
    const map = new Map<string, AdminBookingRow[]>();
    for (const b of filteredBookings) {
      const list = map.get(b.date) ?? [];
      list.push(b);
      map.set(b.date, list);
    }
    for (const list of map.values()) {
      list.sort((a, b) => (a.startHour ?? -1) - (b.startHour ?? -1));
    }
    return map;
  }, [filteredBookings]);

  const byDateMovies = useMemo(() => {
    const map = new Map<string, AdminMovieRow[]>();
    if (!showMovies) return map;
    for (const m of movies) {
      const list = map.get(m.date) ?? [];
      list.push(m);
      map.set(m.date, list);
    }
    for (const list of map.values()) {
      list.sort((a, b) => a.startHour - b.startHour);
    }
    return map;
  }, [movies, showMovies]);

  // Date span for current range
  const { visibleDays, monthGridDays, heading } = useMemo(() => {
    if (range === "day") {
      return {
        visibleDays: [anchor],
        monthGridDays: [] as string[],
        heading: formatDate(anchor),
      };
    }
    if (range === "week") {
      const monOffset = (weekdayOf(anchor) + 6) % 7;
      const start = addDays(anchor, -monOffset);
      const days = Array.from({ length: 7 }, (_, i) => addDays(start, i));
      return {
        visibleDays: days,
        monthGridDays: [] as string[],
        heading: `${shortDay(days[0])} – ${shortDay(days[6])}`,
      };
    }
    const [y, m] = anchor.split("-").map(Number);
    const first = `${anchor.slice(0, 7)}-01`;
    const totalDays = new Date(Date.UTC(y, m, 0)).getUTCDate();
    const monthDays = Array.from({ length: totalDays }, (_, i) =>
      addDays(first, i),
    );
    const leadBlanks = (weekdayOf(first) + 6) % 7;
    const totalCells = Math.ceil((leadBlanks + totalDays) / 7) * 7;
    const gridStart = addDays(first, -leadBlanks);
    const gridDays = Array.from({ length: totalCells }, (_, i) =>
      addDays(gridStart, i),
    );
    return {
      visibleDays: monthDays,
      monthGridDays: gridDays,
      heading: monthTitle(anchor),
    };
  }, [range, anchor]);

  const rangeBookings = useMemo(() => {
    const out: AdminBookingRow[] = [];
    for (const d of visibleDays) {
      const rows = byDateBookings.get(d);
      if (rows) out.push(...rows);
    }
    return out;
  }, [visibleDays, byDateBookings]);

  const rangeConfirmedRevenue = useMemo(
    () =>
      rangeBookings
        .filter((b) => b.status === "confirmed")
        .reduce((sum, b) => sum + b.amount, 0),
    [rangeBookings],
  );

  const selectedBooking = useMemo(
    () =>
      selectedBookingId
        ? bookings.find((b) => b.id === selectedBookingId) ?? null
        : null,
    [bookings, selectedBookingId],
  );

  const selectedMovie = useMemo(
    () =>
      selectedMovieId
        ? movies.find((m) => m.id === selectedMovieId) ?? null
        : null,
    [movies, selectedMovieId],
  );

  function stepAnchor(dir: -1 | 1) {
    if (range === "day") setAnchor((d) => addDays(d, dir));
    else if (range === "week") setAnchor((d) => addDays(d, dir * 7));
    else setAnchor((d) => shiftMonth(d, dir));
  }

  function selectBooking(id: string) {
    setSelectedMovieId(null);
    setSelectedBookingId((prev) => (prev === id ? null : id));
  }

  function selectMovie(id: string) {
    setSelectedBookingId(null);
    setSelectedMovieId((prev) => (prev === id ? null : id));
  }

  const dayBookings = byDateBookings.get(anchor) ?? [];
  const dayMovies = byDateMovies.get(anchor) ?? [];

  return (
    <div className="mt-6 grid gap-5">
      {/* Calendar controls */}
      <div className="panel flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border border-line bg-graphite-deep p-0.5">
            {(["day", "week", "month"] as RangeMode[]).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRange(r)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold capitalize transition-colors ${
                  range === r
                    ? "bg-led text-ink-dark"
                    : "text-ink-muted hover:text-ink"
                }`}
              >
                {r}
              </button>
            ))}
          </div>

          <div className="inline-flex rounded-lg border border-line bg-graphite-deep p-0.5">
            <button
              type="button"
              onClick={() => setDisplay("grid")}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                display === "grid"
                  ? "bg-techeve text-ink-dark"
                  : "text-ink-muted hover:text-ink"
              }`}
            >
              <LayoutGrid className="size-3.5" aria-hidden />
              Calendar
            </button>
            <button
              type="button"
              onClick={() => setDisplay("list")}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                display === "list"
                  ? "bg-techeve text-ink-dark"
                  : "text-ink-muted hover:text-ink"
              }`}
            >
              <List className="size-3.5" aria-hidden />
              List
            </button>
          </div>

          <select
            aria-label="Filter status"
            className="input !w-auto !py-1.5 text-xs"
            value={statusFilter}
            onChange={(e) => onStatusFilterChange(e.target.value)}
          >
            {["confirmed", "pending", "cancelled", "failed", "expired", "all"].map(
              (s) => (
                <option key={s} value={s}>
                  Status: {s}
                </option>
              ),
            )}
          </select>

          <label className="chip cursor-pointer select-none text-xs">
            <input
              type="checkbox"
              checked={showMovies}
              onChange={(e) => setShowMovies(e.target.checked)}
              className="accent-led"
            />
            Show movies
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            className="chip !px-2 hover:!border-led"
            onClick={() => stepAnchor(-1)}
            aria-label={`Previous ${range}`}
          >
            <ChevronLeft className="size-4" aria-hidden />
          </button>
          <button
            type="button"
            className="chip hover:!border-led"
            onClick={() => setAnchor(today)}
          >
            Today
          </button>
          <button
            type="button"
            className="chip !px-2 hover:!border-led"
            onClick={() => stepAnchor(1)}
            aria-label={`Next ${range}`}
          >
            <ChevronRight className="size-4" aria-hidden />
          </button>
          <input
            type="date"
            aria-label="Jump to date"
            className="input !w-auto !py-1 text-xs"
            value={anchor}
            onChange={(e) => e.target.value && setAnchor(e.target.value)}
          />
        </div>
      </div>

      {/* Period heading & summary */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <CalendarDays className="size-5 text-led" aria-hidden />
          <h2 className="t-h3">{heading}</h2>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <p className="text-sm text-ink-muted">
            <b className="text-ink">{rangeBookings.length}</b> booking
            {rangeBookings.length === 1 ? "" : "s"} in view · Confirmed in range:{" "}
            <b className="text-led">{inr(rangeConfirmedRevenue)}</b>
          </p>
          <button
            type="button"
            disabled={reminderBusy}
            onClick={onSendReminders}
            className="chip text-xs hover:!border-led disabled:opacity-50"
          >
            {reminderBusy ? "Sending reminders…" : "Send today's reminders"}
          </button>
          {reminderMsg && (
            <span className="text-xs text-led">{reminderMsg}</span>
          )}
        </div>
      </div>

      {/* Details drawer/panel for clicked booking or movie */}
      {selectedBooking && (
        <article className="panel border-led/60 p-5 text-sm">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono font-semibold">
                  {selectedBooking.id}
                </span>
                <span
                  className={`rounded px-2 py-0.5 text-xs font-semibold uppercase ${statusPill(selectedBooking.status)}`}
                >
                  {selectedBooking.status}
                </span>
                <span className="text-led font-semibold">
                  {inr(selectedBooking.amount)}
                </span>
              </div>
              <h3 className="mt-1 font-display text-lg font-semibold">
                {selectedBooking.serviceName} — {selectedBooking.planLabel}
              </h3>
              {selectedBooking.movieTitle && (
                <p className="text-led">Movie: {selectedBooking.movieTitle}</p>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {(selectedBooking.status === "confirmed" ||
                selectedBooking.status === "pending") && (
                <button
                  type="button"
                  onClick={() => onCancelBooking(selectedBooking)}
                  className="chip text-xs text-carrom hover:!border-carrom"
                >
                  Cancel booking
                </button>
              )}
              <button
                type="button"
                onClick={() => setSelectedBookingId(null)}
                className="chip !px-2"
                aria-label="Close details"
              >
                <X className="size-4" aria-hidden />
              </button>
            </div>
          </div>

          <div className="mt-4 grid gap-3 border-t border-line pt-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <p className="text-xs text-ink-muted">Date & time</p>
              <p className="font-medium">
                {formatDate(selectedBooking.date)}
                <br />
                <span className="text-ink-muted">
                  {selectedBooking.startHour != null
                    ? formatRange(
                        selectedBooking.startHour,
                        selectedBooking.hours,
                      )
                    : "Monthly package"}
                </span>
              </p>
            </div>
            <div>
              <p className="text-xs text-ink-muted">Guest</p>
              <p className="font-medium">{selectedBooking.customer.name}</p>
              <p className="flex items-center gap-1.5 text-ink-muted">
                <Phone className="size-3.5" aria-hidden />
                <a className="link" href={`tel:${selectedBooking.customer.phone}`}>
                  {selectedBooking.customer.phone}
                </a>
              </p>
              <p className="flex items-center gap-1.5 text-xs text-ink-muted">
                <Mail className="size-3.5" aria-hidden />
                {selectedBooking.customer.email}
              </p>
            </div>
            <div>
              <p className="text-xs text-ink-muted">Guests / Payment</p>
              <p className="flex items-center gap-1.5 font-medium">
                <Users className="size-3.5" aria-hidden />
                {selectedBooking.persons}{" "}
                {selectedBooking.movieTitle ? "seat(s)" : "person/people"}
              </p>
              <p className="mt-1 text-xs text-ink-muted">
                Payment ID: {selectedBooking.razorpay?.paymentId || "—"}
              </p>
              {selectedBooking.couponCode && selectedBooking.discount ? (
                <p className="text-xs text-led">
                  Coupon: {selectedBooking.couponCode} (−
                  {inr(selectedBooking.discount)})
                </p>
              ) : null}
              {selectedBooking.customer.organisation && (
                <p className="text-xs text-ink-muted">
                  Org: {selectedBooking.customer.organisation}
                </p>
              )}
            </div>
            <div>
              <p className="text-xs text-ink-muted">Notes & notifications</p>
              {selectedBooking.customer.notes ? (
                <p className="text-xs">“{selectedBooking.customer.notes}”</p>
              ) : (
                <p className="text-xs text-ink-muted">No notes</p>
              )}
              {selectedBooking.cancelReason && (
                <p className="mt-1 text-xs text-carrom">
                  Cancelled: {selectedBooking.cancelReason}
                </p>
              )}
              <div className="mt-1.5 flex flex-wrap gap-1">
                {selectedBooking.notifications.map((n, i) => (
                  <span
                    key={i}
                    title={n.detail}
                    className={`rounded px-1.5 text-[11px] ${n.ok ? "bg-green-900/50" : "bg-red-900/50"}`}
                  >
                    {n.channel}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </article>
      )}

      {selectedMovie && (
        <article className="panel border-teak/70 p-5 text-sm">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Film className="size-4 text-led" aria-hidden />
                <span className="font-mono text-xs text-ink-muted">
                  {selectedMovie.id}
                </span>
                {selectedMovie.series && (
                  <span className="chip !py-0.5 text-xs">
                    {selectedMovie.series}
                  </span>
                )}
              </div>
              <h3 className="mt-1 font-display text-lg font-semibold">
                {selectedMovie.title}
              </h3>
              <p className="text-ink-muted">
                {formatDate(selectedMovie.date)} ·{" "}
                {formatRange(selectedMovie.startHour, selectedMovie.hours)} ·{" "}
                {inr(selectedMovie.price)}/seat · {selectedMovie.bookedSeats}/
                {selectedMovie.seats} seats booked
              </p>
              {selectedMovie.description && (
                <p className="mt-1 text-xs text-ink-muted">
                  {selectedMovie.description}
                </p>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onEditMovie(selectedMovie)}
                className="chip text-xs hover:!border-led"
              >
                Edit movie
              </button>
              <button
                type="button"
                onClick={() => setSelectedMovieId(null)}
                className="chip !px-2"
                aria-label="Close movie details"
              >
                <X className="size-4" aria-hidden />
              </button>
            </div>
          </div>
        </article>
      )}

      {/* Main view */}
      {display === "list" ? (
        <div className="grid gap-4">
          {visibleDays.map((d) => {
            const bList = byDateBookings.get(d) ?? [];
            const mList = byDateMovies.get(d) ?? [];
            if (range !== "day" && bList.length === 0 && mList.length === 0) {
              return null;
            }
            return (
              <section key={d} className="panel p-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-2">
                  <button
                    type="button"
                    onClick={() => {
                      setAnchor(d);
                      setRange("day");
                    }}
                    className="font-display text-base font-semibold hover:text-led"
                  >
                    {formatDate(d)} {d === today ? "· Today" : ""}
                  </button>
                  <span className="text-xs text-ink-muted">
                    {bList.length} booking{bList.length === 1 ? "" : "s"}
                    {mList.length > 0
                      ? ` · ${mList.length} movie${mList.length === 1 ? "" : "s"}`
                      : ""}
                  </span>
                </div>

                {bList.length === 0 && mList.length === 0 ? (
                  <p className="pt-3 text-sm text-ink-muted">
                    No bookings or movies on this day.
                  </p>
                ) : (
                  <ul className="mt-3 grid gap-2">
                    {mList.map((m) => (
                      <li key={m.id}>
                        <button
                          type="button"
                          onClick={() => selectMovie(m.id)}
                          className={`flex w-full flex-wrap items-center justify-between gap-3 rounded-xl border border-teak/60 bg-teak/15 p-3 text-left text-sm transition-colors hover:border-led ${
                            selectedMovieId === m.id ? "ring-1 ring-led" : ""
                          }`}
                        >
                          <div className="flex flex-wrap items-center gap-2">
                            <Film className="size-4 text-led" aria-hidden />
                            <span className="font-medium">
                              {formatRange(m.startHour, m.hours)}
                            </span>
                            <b>🎬 {m.title}</b>
                            {m.series && (
                              <span className="chip !py-0 text-[11px]">
                                {m.series}
                              </span>
                            )}
                          </div>
                          <span className="text-xs text-ink-muted">
                            {m.bookedSeats}/{m.seats} seats · {inr(m.price)}/seat
                          </span>
                        </button>
                      </li>
                    ))}
                    {bList.map((b) => (
                      <li key={b.id}>
                        <div
                          className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-3 text-sm transition-colors ${bookingTone(b)} ${
                            selectedBookingId === b.id ? "ring-1 ring-led" : ""
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => selectBooking(b.id)}
                            className="flex flex-1 flex-wrap items-center gap-x-3 gap-y-1 text-left"
                          >
                            <span className="inline-flex items-center gap-1 font-medium">
                              <Clock className="size-3.5" aria-hidden />
                              {b.startHour != null
                                ? formatRange(b.startHour, b.hours)
                                : "Package"}
                            </span>
                            <b>{b.serviceName}</b>
                            <span className="text-xs opacity-80">
                              {b.movieTitle || b.planLabel}
                            </span>
                            <span className="text-xs">
                              · {b.customer.name} ({b.customer.phone}) ·{" "}
                              {b.persons}p
                            </span>
                            <span
                              className={`rounded px-1.5 py-0.5 text-[11px] uppercase ${statusPill(b.status)}`}
                            >
                              {b.status}
                            </span>
                          </button>
                          <div className="flex items-center gap-2">
                            <span className="font-display font-semibold">
                              {inr(b.amount)}
                            </span>
                            {(b.status === "confirmed" ||
                              b.status === "pending") && (
                              <button
                                type="button"
                                onClick={() => onCancelBooking(b)}
                                className="chip !py-1 text-xs text-carrom hover:!border-carrom"
                              >
                                Cancel
                              </button>
                            )}
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            );
          })}
          {range !== "day" &&
            rangeBookings.length === 0 &&
            visibleDays.every((d) => (byDateMovies.get(d) ?? []).length === 0) && (
              <p className="panel p-6 text-center text-sm text-ink-muted">
                No {statusFilter === "all" ? "" : `${statusFilter} `}bookings in
                this {range}.
              </p>
            )}
        </div>
      ) : range === "day" ? (
        <div className="panel overflow-hidden">
          {dayBookings.some((b) => b.startHour == null) && (
            <div className="border-b border-line bg-slab/60 p-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Packages starting this day
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {dayBookings
                  .filter((b) => b.startHour == null)
                  .map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => selectBooking(b.id)}
                      className={`rounded-lg border px-3 py-1.5 text-left text-xs ${bookingTone(b)}`}
                    >
                      <b>{b.serviceName}</b> · {b.customer.name} ·{" "}
                      {inr(b.amount)}
                    </button>
                  ))}
              </div>
            </div>
          )}
          <div className="divide-y divide-line">
            {HOURS.map((hr) => {
              const hrBookings = dayBookings.filter((b) => coversHour(b, hr));
              const hrMovies = dayMovies.filter((m) =>
                coversHour({ startHour: m.startHour, hours: m.hours }, hr),
              );
              return (
                <div
                  key={hr}
                  className="grid min-h-[3.25rem] grid-cols-[5.5rem_1fr] items-stretch"
                >
                  <div className="border-r border-line px-3 py-2 text-xs font-medium text-ink-muted">
                    {formatHour(hr)}
                  </div>
                  <div className="flex flex-wrap items-center gap-2 p-2">
                    {hrMovies.map((m) => (
                      <button
                        key={`${m.id}-${hr}`}
                        type="button"
                        onClick={() => selectMovie(m.id)}
                        className="rounded-lg border border-teak/70 bg-teak/20 px-3 py-1.5 text-left text-xs hover:border-led"
                      >
                        <b>🎬 {m.title}</b> ({m.bookedSeats}/{m.seats} seats ·{" "}
                        {formatRange(m.startHour, m.hours)})
                      </button>
                    ))}
                    {hrBookings.map((b) => (
                      <button
                        key={`${b.id}-${hr}`}
                        type="button"
                        onClick={() => selectBooking(b.id)}
                        className={`rounded-lg border px-3 py-1.5 text-left text-xs transition-colors hover:border-led ${bookingTone(b)} ${
                          selectedBookingId === b.id ? "ring-1 ring-led" : ""
                        }`}
                      >
                        <b>{b.serviceName}</b> · {b.customer.name} ({b.persons}
                        p) ·{" "}
                        <span className="uppercase opacity-80">{b.status}</span>{" "}
                        · {inr(b.amount)}
                      </button>
                    ))}
                    {hrBookings.length === 0 && hrMovies.length === 0 && (
                      <span className="text-xs text-ink-muted/40">Open</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : range === "week" ? (
        <div className="panel overflow-x-auto">
          <div className="min-w-[920px]">
            <div className="grid grid-cols-[5rem_repeat(7,1fr)] border-b border-line bg-slab/70 text-xs">
              <div className="border-r border-line p-2 text-ink-muted">IST</div>
              {visibleDays.map((d) => {
                const count = (byDateBookings.get(d) ?? []).length;
                return (
                  <button
                    key={d}
                    type="button"
                    onClick={() => {
                      setAnchor(d);
                      setRange("day");
                    }}
                    className={`border-r border-line p-2 text-left last:border-r-0 hover:bg-white/[0.04] ${
                      d === today ? "text-led" : ""
                    }`}
                  >
                    <div className="font-display font-semibold">
                      {shortDay(d)}
                    </div>
                    <div className="text-[11px] text-ink-muted">
                      {count} booking{count === 1 ? "" : "s"}
                    </div>
                  </button>
                );
              })}
            </div>
            <div className="divide-y divide-line">
              {HOURS.map((hr) => (
                <div
                  key={hr}
                  className="grid min-h-[3rem] grid-cols-[5rem_repeat(7,1fr)]"
                >
                  <div className="border-r border-line px-2 py-1.5 text-[11px] text-ink-muted">
                    {formatHour(hr)}
                  </div>
                  {visibleDays.map((d) => {
                    const cellBookings = (byDateBookings.get(d) ?? []).filter(
                      (b) => coversHour(b, hr),
                    );
                    const cellMovies = (byDateMovies.get(d) ?? []).filter((m) =>
                      coversHour({ startHour: m.startHour, hours: m.hours }, hr),
                    );
                    return (
                      <div
                        key={`${d}-${hr}`}
                        className="flex flex-col gap-1 border-r border-line p-1 last:border-r-0"
                      >
                        {cellMovies.map((m) => (
                          <button
                            key={`${m.id}-${hr}`}
                            type="button"
                            onClick={() => selectMovie(m.id)}
                            className="truncate rounded border border-teak/70 bg-teak/20 px-1.5 py-0.5 text-left text-[11px] hover:border-led"
                            title={`${m.title} (${m.bookedSeats}/${m.seats} seats)`}
                          >
                            🎬 {m.title}
                          </button>
                        ))}
                        {cellBookings.map((b) => (
                          <button
                            key={`${b.id}-${hr}`}
                            type="button"
                            onClick={() => selectBooking(b.id)}
                            className={`truncate rounded border px-1.5 py-0.5 text-left text-[11px] hover:border-led ${bookingTone(b)} ${
                              selectedBookingId === b.id ? "ring-1 ring-led" : ""
                            }`}
                            title={`${b.serviceName} · ${b.customer.name} (${b.status})`}
                          >
                            {b.serviceName.split(" ")[0]} ·{" "}
                            {b.customer.name.split(" ")[0]}
                          </button>
                        ))}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="grid gap-4">
          <div className="panel overflow-x-auto">
            <div className="min-w-[760px]">
              <div className="grid grid-cols-7 border-b border-line bg-slab/70 text-center text-xs font-semibold text-ink-muted">
                {WEEKDAYS.map((w) => (
                  <div key={w} className="border-r border-line py-2 last:border-r-0">
                    {w}
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-7">
                {monthGridDays.map((d) => {
                  const inMonth = d.slice(0, 7) === anchor.slice(0, 7);
                  const bList = byDateBookings.get(d) ?? [];
                  const mList = byDateMovies.get(d) ?? [];
                  const dayNum = Number(d.slice(8, 10));
                  const isAnchor = d === anchor;
                  return (
                    <div
                      key={d}
                      className={`min-h-[6.8rem] border-b border-r border-line p-2 text-xs [&:nth-child(7n)]:border-r-0 ${
                        inMonth ? "" : "opacity-35"
                      } ${isAnchor ? "bg-led/[0.06]" : ""}`}
                    >
                      <div className="flex items-center justify-between">
                        <button
                          type="button"
                          onClick={() => setAnchor(d)}
                          className={`rounded px-1.5 py-0.5 font-display font-semibold hover:text-led ${
                            d === today
                              ? "bg-led text-ink-dark"
                              : isAnchor
                                ? "text-led underline"
                                : ""
                          }`}
                        >
                          {dayNum}
                        </button>
                        {(bList.length > 0 || mList.length > 0) && (
                          <button
                            type="button"
                            onClick={() => {
                              setAnchor(d);
                              setRange("day");
                            }}
                            className="text-[11px] text-ink-muted hover:text-led"
                            title="Open Day view"
                          >
                            {bList.length + mList.length} item
                            {bList.length + mList.length === 1 ? "" : "s"}
                          </button>
                        )}
                      </div>
                      <div className="mt-1.5 flex flex-col gap-1">
                        {mList.slice(0, 2).map((m) => (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => {
                              setAnchor(d);
                              selectMovie(m.id);
                            }}
                            className="truncate rounded border border-teak/70 bg-teak/20 px-1.5 py-0.5 text-left text-[11px] hover:border-led"
                          >
                            {formatHour(m.startHour).replace(":00 ", "")} 🎬{" "}
                            {m.title}
                          </button>
                        ))}
                        {bList.slice(0, 3).map((b) => (
                          <button
                            key={b.id}
                            type="button"
                            onClick={() => {
                              setAnchor(d);
                              selectBooking(b.id);
                            }}
                            className={`truncate rounded border px-1.5 py-0.5 text-left text-[11px] hover:border-led ${bookingTone(b)}`}
                          >
                            {b.startHour != null
                              ? formatHour(b.startHour).replace(":00 ", "")
                              : "Pkg"}{" "}
                            {b.serviceName.split(" ")[0]} ·{" "}
                            {b.customer.name.split(" ")[0]}
                          </button>
                        ))}
                        {bList.length + mList.length > 3 && (
                          <button
                            type="button"
                            onClick={() => {
                              setAnchor(d);
                              setRange("day");
                            }}
                            className="text-left text-[11px] text-led hover:underline"
                          >
                            +{bList.length + mList.length - 3} more →
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Selected day summary under Month view */}
          <div className="panel p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-base font-semibold">
                {formatDate(anchor)}
              </h3>
              <button
                type="button"
                onClick={() => setRange("day")}
                className="chip text-xs hover:!border-led"
              >
                Open full day schedule →
              </button>
            </div>
            {dayBookings.length === 0 && dayMovies.length === 0 ? (
              <p className="mt-2 text-sm text-ink-muted">
                No bookings on {shortDay(anchor)}.
              </p>
            ) : (
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {dayMovies.map((m) => (
                  <li key={m.id}>
                    <button
                      type="button"
                      onClick={() => selectMovie(m.id)}
                      className="w-full rounded-lg border border-teak/70 bg-teak/15 p-2.5 text-left text-xs hover:border-led"
                    >
                      <b>🎬 {m.title}</b> · {formatRange(m.startHour, m.hours)} ·{" "}
                      {m.bookedSeats}/{m.seats} seats
                    </button>
                  </li>
                ))}
                {dayBookings.map((b) => (
                  <li key={b.id}>
                    <button
                      type="button"
                      onClick={() => selectBooking(b.id)}
                      className={`w-full rounded-lg border p-2.5 text-left text-xs hover:border-led ${bookingTone(b)}`}
                    >
                      <b>{b.serviceName}</b> ·{" "}
                      {b.startHour != null
                        ? formatRange(b.startHour, b.hours)
                        : "Package"}{" "}
                      · {b.customer.name} · {inr(b.amount)} ({b.status})
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
