"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Loader2, Minus, Plus } from "lucide-react";
import {
  findPlan,
  inr,
  quote,
  services,
  unitLabel,
  type Plan,
} from "@/lib/services";
import {
  addDays,
  formatHour,
  formatRange,
  istNow,
  weekdayOf,
} from "@/lib/time";

interface Slot {
  hour: number;
  available: boolean;
  remaining: number;
}

declare global {
  interface Window {
    Razorpay?: new (opts: Record<string, unknown>) => {
      open: () => void;
      on: (ev: string, cb: (r: unknown) => void) => void;
    };
  }
}

function loadRazorpay(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}

const DAY = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function Stepper({
  label,
  value,
  min,
  max,
  onChange,
  suffix,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (n: number) => void;
  suffix: string;
}) {
  return (
    <div>
      <span className="label">{label}</span>
      <div className="inline-flex items-center rounded-lg border border-line bg-graphite-deep">
        <button
          type="button"
          className="grid size-11 place-items-center text-ink-muted hover:text-ink disabled:opacity-30"
          onClick={() => onChange(value - 1)}
          disabled={value <= min}
          aria-label={`Fewer ${suffix}`}
        >
          <Minus className="size-4" aria-hidden />
        </button>
        <output
          className="min-w-[5.5rem] text-center font-display text-lg font-semibold"
          aria-live="polite"
        >
          {value} {suffix}
        </output>
        <button
          type="button"
          className="grid size-11 place-items-center text-ink-muted hover:text-ink disabled:opacity-30"
          onClick={() => onChange(value + 1)}
          disabled={value >= max}
          aria-label={`More ${suffix}`}
        >
          <Plus className="size-4" aria-hidden />
        </button>
      </div>
    </div>
  );
}

export function BookingWidget({ initialPlan }: { initialPlan?: string }) {
  const router = useRouter();
  const start = findPlan(initialPlan || "") ?? findPlan("cowork-hourly")!;
  const [serviceId, setServiceId] = useState(start.service.id);
  const [planId, setPlanId] = useState(start.plan.id);
  const plan = findPlan(planId)!.plan as Plan;
  const service = services.find((s) => s.id === serviceId)!;

  const today = useMemo(() => istNow().date, []);
  const [date, setDate] = useState(today);
  const [hours, setHours] = useState(plan.minHours ?? 1);
  const [persons, setPersons] = useState(plan.minPersons ?? 1);
  const [months, setMonths] = useState(1);
  const [slot, setSlot] = useState<number | null>(null);
  const [slots, setSlots] = useState<Slot[] | null>(null);
  const [slotNote, setSlotNote] = useState<string | null>(null);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    organisation: "",
    notes: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [paying, setPaying] = useState(false);

  const days = useMemo(
    () => Array.from({ length: 14 }, (_, i) => addDays(today, i)),
    [today],
  );
  const allowed = (d: string) => !plan.days || plan.days.includes(weekdayOf(d));

  const selectPlan = (nextPlanId: string) => {
    const next = findPlan(nextPlanId)?.plan;
    setPlanId(nextPlanId);
    if (!next) return;
    setHours(next.fixedHours ?? next.minHours ?? 1);
    setPersons((p) =>
      Math.min(next.maxPersons ?? 20, Math.max(next.minPersons ?? 1, p)),
    );
    setSlot(null);
    const nextAllowed = (d: string) =>
      !next.days || next.days.includes(weekdayOf(d));
    if (!nextAllowed(date)) {
      const first = days.find(nextAllowed);
      if (first) setDate(first);
    }
  };

  const q = quote(plan, { hours, persons, months });

  const [slotError, setSlotError] = useState(false);
  const slotCtrl = useRef<AbortController | null>(null);

  const loadSlots = useCallback(
    (signal?: AbortSignal) => {
      if (plan.mode !== "slot") {
        setSlots(null);
        setSlotError(false);
        setSlotNote(null);
        setLoadingSlots(false);
        return;
      }
      setLoadingSlots(true);
      setSlotNote(null);
      setSlotError(false);
      fetch(
        `/api/slots?plan=${plan.id}&date=${date}&hours=${q.hours}&persons=${q.persons}`,
        { signal },
      )
        .then((r) => r.json().then((d) => ({ ok: r.ok, d })))
        .then(({ ok, d }) => {
          if (signal?.aborted) return;
          setSlots(d.slots ?? []);
          if (!ok) setSlotError(true);
          if (d.closed) setSlotNote(d.reason);
          else if (d.error) setSlotNote(d.error);
          setSlot((s) =>
            s != null && d.slots?.some((x: Slot) => x.hour === s && x.available)
              ? s
              : null,
          );
        })
        .catch((e) => {
          if (e.name !== "AbortError") {
            setSlotError(true);
            setSlotNote(
              "Couldn't load slots. Check your connection and try again.",
            );
          }
        })
        .finally(() => {
          if (!signal?.aborted) setLoadingSlots(false);
        });
    },
    [plan.id, plan.mode, date, q.hours, q.persons],
  );

  useEffect(() => {
    if (plan.mode !== "slot") {
      setSlots(null);
      setSlotError(false);
      setSlotNote(null);
      setLoadingSlots(false);
      return;
    }
    setLoadingSlots(true);
    const timer = setTimeout(() => {
      slotCtrl.current?.abort();
      const ctrl = new AbortController();
      slotCtrl.current = ctrl;
      loadSlots(ctrl.signal);
    }, 80);
    return () => {
      clearTimeout(timer);
      slotCtrl.current?.abort();
      slotCtrl.current = null;
    };
  }, [plan.mode, loadSlots]);

  const ready =
    form.name.trim().length > 1 &&
    /\S+@\S+\.\S+/.test(form.email) &&
    form.phone.replace(/\D/g, "").length >= 10 &&
    (plan.mode === "package" || slot != null);

  async function pay(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!ready) {
      setError(
        plan.mode === "slot" && slot == null
          ? "Pick a start time first."
          : "Fill in your name, email and a 10-digit mobile number.",
      );
      return;
    }
    setPaying(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planId: plan.id,
          date,
          startHour: slot,
          hours: q.hours,
          persons: q.persons,
          months,
          customer: form,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Couldn't start the booking.");

      const finish = async (payload: Record<string, unknown>) => {
        const v = await fetch("/api/bookings/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            bookingId: data.bookingId,
            token: data.token,
            ...payload,
          }),
        });
        const vd = await v.json();
        if (!v.ok) throw new Error(vd.error || "Payment couldn't be verified.");
        router.push(`/booking/${data.bookingId}?t=${data.token}&new=1`);
      };

      if (data.demo) {
        await finish({ demo: true });
        return;
      }

      if (!(await loadRazorpay()) || !window.Razorpay)
        throw new Error(
          "Razorpay checkout didn't load. Disable any ad blocker and try again.",
        );
      const rzp = new window.Razorpay({
        key: data.keyId,
        order_id: data.order.id,
        amount: data.order.amount,
        currency: "INR",
        name: "TGC Jaipur",
        description: `${service.name} - ${plan.label}`,
        prefill: { name: form.name, email: form.email, contact: form.phone },
        notes: { booking_id: data.bookingId },
        theme: { color: "#24d2f8" },
        handler: async (r: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          try {
            await finish(r);
          } catch (err) {
            setError(err instanceof Error ? err.message : String(err));
            setPaying(false);
          }
        },
        modal: {
          ondismiss: () => {
            setPaying(false);
            loadSlots();
          },
        },
      });
      rzp.on("payment.failed", (resp: unknown) => {
        const reason = (
          resp as { error?: { description?: string } } | undefined
        )?.error?.description;
        setError(
          reason
            ? `Payment failed: ${reason}. You haven't been charged - try again or use another method.`
            : "The payment didn't go through. You haven't been charged - try again or use another method.",
        );
        setPaying(false);
        fetch("/api/bookings/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            bookingId: data.bookingId,
            token: data.token,
            failed: true,
            reason,
          }),
        })
          .catch(() => undefined)
          .finally(() => loadSlots());
      });
      rzp.open();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
      setPaying(false);
    }
  }

  const persLabel =
    plan.unit === "per_hour" || plan.unit === "per_booking"
      ? "Guests"
      : "People";

  return (
    <form
      onSubmit={pay}
      className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start"
    >
      <div className="grid min-w-0 gap-8">
        {/* 1 - space */}
        <fieldset className="panel p-5 md:p-7">
          <legend className="sr-only">Space</legend>
          <h2 className="t-h3">Which space?</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            {services.map((s) => (
              <button
                key={s.id}
                type="button"
                aria-pressed={s.id === serviceId}
                onClick={() => {
                  setServiceId(s.id);
                  selectPlan(s.plans[0].id);
                }}
                className={`chip !px-3 !py-2 text-[0.95rem] ${s.id === serviceId ? "!border-led text-ink" : "text-ink-muted hover:text-ink"}`}
              >
                <span aria-hidden>{s.emoji}</span> {s.name}
              </button>
            ))}
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            {service.plans.map((p) => (
              <label
                key={p.id}
                className={`cursor-pointer rounded-xl border p-4 transition-colors ${p.id === planId ? "border-led bg-led/[0.06]" : "border-line hover:border-ink-muted"}`}
              >
                <input
                  type="radio"
                  name="plan"
                  value={p.id}
                  checked={p.id === planId}
                  onChange={() => selectPlan(p.id)}
                  className="sr-only"
                />
                <span className="flex items-baseline justify-between gap-3">
                  <span className="font-display font-semibold">{p.label}</span>
                  <span className="font-display font-semibold text-led">
                    {inr(p.price)}
                  </span>
                </span>
                <span className="mt-1 block text-sm text-ink-muted">
                  {unitLabel(p)}
                </span>
              </label>
            ))}
          </div>
          {plan.note && (
            <p className="mt-4 text-sm text-ink-muted">{plan.note}</p>
          )}
        </fieldset>

        {/* 2 - when */}
        <fieldset className="panel min-w-0 p-5 md:p-7">
          <legend className="sr-only">Date and time</legend>
          <h2 className="t-h3">
            {plan.mode === "package" ? "When do you want to start?" : "When?"}
          </h2>
          <div
            className="mt-4 flex gap-2 overflow-x-auto pb-2"
            role="listbox"
            aria-label="Date"
          >
            {days.map((d) => {
              const ok = allowed(d);
              const [, m, dd] = d.split("-");
              return (
                <button
                  key={d}
                  type="button"
                  role="option"
                  aria-selected={d === date}
                  disabled={!ok}
                  onClick={() => setDate(d)}
                  className={`grid min-w-[4.2rem] shrink-0 place-items-center rounded-lg border px-2 py-2 transition-colors disabled:cursor-not-allowed disabled:opacity-30 ${
                    d === date
                      ? "border-led bg-led/[0.08]"
                      : "border-line hover:border-ink-muted"
                  }`}
                >
                  <span className="text-xs text-ink-muted">
                    {d === today ? "Today" : DAY[weekdayOf(d)]}
                  </span>
                  <span className="font-display text-lg font-semibold">
                    {Number(dd)}
                  </span>
                  <span className="text-xs text-ink-muted">
                    {new Date(2000, Number(m) - 1, 1).toLocaleString("en-IN", {
                      month: "short",
                    })}
                  </span>
                </button>
              );
            })}
          </div>
          <label className="mt-3 inline-flex items-center gap-3 text-sm text-ink-muted">
            Another date
            <input
              type="date"
              className="input !w-auto !py-1.5"
              min={today}
              max={addDays(today, 90)}
              value={date}
              onChange={(e) => e.target.value && setDate(e.target.value)}
            />
          </label>

          <div className="mt-6 flex flex-wrap gap-6">
            {plan.unit !== "per_hour" && plan.unit !== "per_booking" ? (
              <Stepper
                label={persLabel}
                value={persons}
                min={plan.minPersons ?? 1}
                max={plan.maxPersons ?? 20}
                onChange={setPersons}
                suffix={persons === 1 ? "person" : "people"}
              />
            ) : (
              <Stepper
                label="Guests (for our prep)"
                value={persons}
                min={plan.minPersons ?? 1}
                max={plan.maxPersons ?? 20}
                onChange={setPersons}
                suffix={persons === 1 ? "guest" : "guests"}
              />
            )}
            {plan.mode === "slot" && !plan.fixedHours && (
              <Stepper
                label="Duration"
                value={hours}
                min={plan.minHours ?? 1}
                max={plan.maxHours ?? 8}
                onChange={setHours}
                suffix={hours === 1 ? "hour" : "hours"}
              />
            )}
            {plan.unit === "per_person_month" && (
              <Stepper
                label="Months"
                value={months}
                min={1}
                max={12}
                onChange={setMonths}
                suffix={months === 1 ? "month" : "months"}
              />
            )}
          </div>

          {plan.mode === "slot" && (
            <div className="mt-7">
              <h3 className="label flex items-center gap-2">
                Start time{" "}
                {plan.fixedHours ? `(${plan.fixedHours}-hour slot)` : ""}
                {loadingSlots && (
                  <Loader2
                    className="size-4 animate-spin text-ink-muted"
                    aria-label="Loading slots"
                  />
                )}
              </h3>
              {slotNote && (
                <div className="mt-2 flex flex-wrap items-center gap-3">
                  <p className="text-sm text-led">{slotNote}</p>
                  {slotError && (
                    <button
                      type="button"
                      onClick={() => loadSlots()}
                      className="chip !py-1 text-xs hover:border-led"
                    >
                      Retry
                    </button>
                  )}
                </div>
              )}
              {slots && slots.length > 0 && (
                <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-5">
                  {slots.map((s) => (
                    <button
                      key={s.hour}
                      type="button"
                      disabled={!s.available}
                      aria-pressed={slot === s.hour}
                      onClick={() => setSlot(s.hour)}
                      className={`rounded-lg border px-2 py-2.5 text-center text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:line-through disabled:opacity-35 ${
                        slot === s.hour
                          ? "border-led bg-led text-ink-dark"
                          : "border-line hover:border-ink-muted"
                      }`}
                    >
                      {formatHour(s.hour)}
                    </button>
                  ))}
                </div>
              )}
              {slots &&
                slots.length > 0 &&
                slots.every((s) => !s.available) &&
                !slotNote && (
                  <p className="mt-3 text-sm text-ink-muted">
                    No free slots left on this day. Try the next date.
                  </p>
                )}
            </div>
          )}
        </fieldset>

        {/* 3 - details */}
        <fieldset className="panel p-5 md:p-7">
          <legend className="sr-only">Your details</legend>
          <h2 className="t-h3">Your details</h2>
          <p className="mt-1 text-sm text-ink-muted">
            We send your bill, time slot and directions here.
          </p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <label>
              <span className="label">Full name</span>
              <input
                className="input"
                required
                autoComplete="name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </label>
            <label>
              <span className="label">Mobile (WhatsApp)</span>
              <input
                className="input"
                required
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="98XXXXXXXX"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </label>
            <label>
              <span className="label">Email</span>
              <input
                className="input"
                required
                type="email"
                autoComplete="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </label>
            <label>
              <span className="label">College or company (optional)</span>
              <input
                className="input"
                autoComplete="organization"
                value={form.organisation}
                onChange={(e) =>
                  setForm({ ...form, organisation: e.target.value })
                }
              />
            </label>
            <label className="sm:col-span-2">
              <span className="label">
                Anything we should set up? (optional)
              </span>
              <textarea
                className="input min-h-24"
                maxLength={500}
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
              />
            </label>
          </div>
        </fieldset>
      </div>

      {/* summary */}
      <aside
        className="panel sticky top-24 overflow-hidden"
        aria-label="Booking summary"
      >
        <div className="led-strip" aria-hidden />
        <div className="p-6">
          <p className="text-2xl" aria-hidden>
            {service.emoji}
          </p>
          <h2 className="t-h3 mt-1">{service.name}</h2>
          <p className="text-ink-muted">{plan.label}</p>
          <dl className="mt-5 grid gap-2 text-[0.95rem]">
            <div className="flex justify-between gap-4">
              <dt className="text-ink-muted">
                {plan.mode === "package" ? "Starts" : "Date"}
              </dt>
              <dd>
                {new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
                  weekday: "short",
                  day: "numeric",
                  month: "short",
                })}
              </dd>
            </div>
            {plan.mode === "slot" && (
              <div className="flex justify-between gap-4">
                <dt className="text-ink-muted">Time</dt>
                <dd>
                  {slot != null ? formatRange(slot, q.hours) : "Pick a slot"}
                </dd>
              </div>
            )}
            <div className="flex justify-between gap-4">
              <dt className="text-ink-muted">{persLabel}</dt>
              <dd>{q.persons}</dd>
            </div>
          </dl>
          <div className="mt-5 border-t border-line pt-4 text-[0.95rem]">
            <div className="flex justify-between gap-4 text-ink-muted">
              <span>{q.lineLabel}</span>
              <span>{inr(q.subtotal)}</span>
            </div>
            {q.tax > 0 && (
              <div className="mt-1 flex justify-between gap-4 text-ink-muted">
                <span>GST</span>
                <span>{inr(q.tax)}</span>
              </div>
            )}
            <div className="mt-3 flex items-baseline justify-between gap-4">
              <span className="font-display text-lg">Total</span>
              <span className="font-display text-3xl font-bold">
                {inr(q.total)}
              </span>
            </div>
          </div>
          {error && (
            <p
              role="alert"
              className="mt-4 rounded-lg border border-carrom/50 bg-carrom/10 p-3 text-sm"
            >
              {error}
            </p>
          )}
          <button
            type="submit"
            disabled={paying}
            className="btn btn-led mt-5 w-full disabled:opacity-60"
          >
            {paying ? (
              <Loader2 className="size-5 animate-spin" aria-hidden />
            ) : null}
            {paying ? "Opening payment…" : `Pay ${inr(q.total)}`}
          </button>
          <p className="mt-3 text-center text-xs text-ink-muted">
            UPI, cards and netbanking via Razorpay. Your slot is held for 15
            minutes while you pay.
          </p>
        </div>
      </aside>
    </form>
  );
}
