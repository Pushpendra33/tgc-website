import "server-only";
import { MongoClient, type Db } from "mongodb";
import type { Claim } from "./services";

export type BookingStatus =
  | "pending"
  | "confirmed"
  | "failed"
  | "cancelled"
  | "expired";

export interface NotificationLog {
  channel: "email" | "whatsapp" | "sms" | "admin-email";
  ok: boolean;
  at: string;
  detail?: string;
}

export interface Booking {
  id: string; // TGC-251119-AB12
  status: BookingStatus;
  serviceId: string;
  serviceName: string;
  planId: string;
  planLabel: string;
  mode: "slot" | "package";
  /** Parts of the room this booking uses (see services.ts). */
  claims: Claim[];
  date: string; // YYYY-MM-DD (start date for packages)
  startHour: number | null;
  hours: number;
  persons: number;
  months: number;
  lineLabel: string;
  subtotal: number;
  discount?: number;
  couponCode?: string;
  tax: number;
  amount: number; // INR, total
  customer: {
    name: string;
    email: string;
    phone: string;
    organisation?: string;
    notes?: string;
  };
  razorpay?: { orderId?: string; paymentId?: string; signature?: string };
  /** Secret token so only the customer can open the receipt link. */
  accessToken: string;
  holdUntil: string; // ISO; pending bookings stop blocking slots after this
  createdAt: string;
  confirmedAt?: string;
  cancelledAt?: string;
  cancelReason?: string;
  reminderSentAt?: string;
  movieId?: string;
  movieTitle?: string;
  notifications: NotificationLog[];
}

export interface MovieScreening {
  id: string; // MOV-261223-AB12
  title: string;
  series?: string;
  description?: string;
  date: string; // YYYY-MM-DD
  startHour: number;
  hours: number;
  price: number; // INR per seat
  seats: number;
  createdAt: string;
}

export interface Coupon {
  id: string; // CPN-261223-AB12
  code: string; // uppercase e.g. MARVEL20
  type: "percent" | "flat";
  value: number;
  maxDiscount?: number;
  minOrder?: number;
  services?: string[]; // empty/undefined = all spaces
  maxUses?: number;
  expiresAt?: string; // YYYY-MM-DD
  active: boolean;
  note?: string;
  createdAt: string;
}

export interface Enquiry {
  id: string;
  kind: string; // birthday | kitty | internship | startup | contact …
  name: string;
  email: string;
  phone: string;
  date?: string;
  guests?: number;
  message?: string;
  meta?: Record<string, string>;
  createdAt: string;
}

export interface Repo {
  insertBooking(b: Booking): Promise<void>;
  getBooking(id: string): Promise<Booking | null>;
  updateBooking(id: string, patch: Partial<Booking>): Promise<Booking | null>;
  /** Slot bookings on a date that are active or held and block overlapping times/activities. */
  activeOnDate(date: string): Promise<Booking[]>;
  findByOrderId(orderId: string): Promise<Booking | null>;
  listBookings(limit?: number): Promise<Booking[]>;
  insertEnquiry(e: Enquiry): Promise<void>;
  listEnquiries(limit?: number): Promise<Enquiry[]>;
  pushNotification(id: string, log: NotificationLog): Promise<void>;
  insertMovie(m: MovieScreening): Promise<void>;
  getMovie(id: string): Promise<MovieScreening | null>;
  updateMovie(id: string, patch: { title: string; series?: string; description?: string; date: string; startHour: number; hours: number; price: number; seats: number }): Promise<MovieScreening | null>;
  syncMovieBookings(movieId: string, patch: { date: string; startHour: number; hours: number; movieTitle: string; planLabel: string }): Promise<void>;
  listMovies(fromDate?: string): Promise<MovieScreening[]>;
  moviesOnDate(date: string): Promise<MovieScreening[]>;
  deleteMovie(id: string): Promise<boolean>;
  activeBookingsForMovie(movieId: string): Promise<Booking[]>;
  bookingsForReminderDate(date: string): Promise<Booking[]>;
  insertCoupon(c: Coupon): Promise<void>;
  getCoupon(id: string): Promise<Coupon | null>;
  getCouponByCode(code: string): Promise<Coupon | null>;
  updateCoupon(id: string, patch: { code: string; type: Coupon["type"]; value: number; maxDiscount?: number; minOrder?: number; services?: string[]; maxUses?: number; expiresAt?: string; active: boolean; note?: string }): Promise<Coupon | null>;
  deleteCoupon(id: string): Promise<boolean>;
  listCoupons(): Promise<Coupon[]>;
  countCouponUses(code: string): Promise<number>;
}

// ── MongoDB ──────────────────────────────────────────────────────────
const g = globalThis as unknown as {
  __tgcMongo?: Promise<MongoClient>;
  __tgcMem?: {
    bookings: Map<string, Booking>;
    enquiries: Enquiry[];
    movies: Map<string, MovieScreening>;
    coupons: Map<string, Coupon>;
  };
};

async function mongoDb(): Promise<Db> {
  const uri = process.env.MONGODB_URI!.trim().replace(/^["']|["']$/g, "");
  const dbName =
    (process.env.MONGODB_DB || "tgc").trim().replace(/^["']|["']$/g, "") ||
    "tgc";
  if (!g.__tgcMongo) {
    g.__tgcMongo = new MongoClient(uri, {
      maxPoolSize: 5,
      serverSelectionTimeoutMS: 8000,
      connectTimeoutMS: 8000,
    })
      .connect()
      .then(async (client) => {
        const db = client.db(dbName);
        await Promise.all([
          db.collection("bookings").createIndex({ id: 1 }, { unique: true }),
          db
            .collection("bookings")
            .createIndex({ date: 1, mode: 1, status: 1 }),
          db.collection("bookings").createIndex({ "razorpay.orderId": 1 }),
          db.collection("bookings").createIndex({ movieId: 1, status: 1 }),
          db.collection("enquiries").createIndex({ createdAt: -1 }),
          db.collection("movies").createIndex({ id: 1 }, { unique: true }),
          db.collection("movies").createIndex({ date: 1, startHour: 1 }),
          db.collection("coupons").createIndex({ id: 1 }, { unique: true }),
          db.collection("coupons").createIndex({ code: 1 }, { unique: true }),
          db.collection("bookings").createIndex({ couponCode: 1, status: 1 }),
        ]).catch(() => undefined);
        return client;
      })
      .catch((err) => {
        g.__tgcMongo = undefined;
        throw err;
      });
  }
  const client = await g.__tgcMongo;
  return client.db(dbName);
}

const noId = { projection: { _id: 0 } } as const;

const mongoRepo: Repo = {
  async insertBooking(b) {
    await (await mongoDb()).collection<Booking>("bookings").insertOne({ ...b });
  },
  async getBooking(id) {
    return (await mongoDb())
      .collection<Booking>("bookings")
      .findOne({ id }, noId);
  },
  async updateBooking(id, patch) {
    const col = (await mongoDb()).collection<Booking>("bookings");
    await col.updateOne({ id }, { $set: patch });
    return col.findOne({ id }, noId);
  },
  async activeOnDate(date) {
    const now = new Date().toISOString();
    return (await mongoDb())
      .collection<Booking>("bookings")
      .find(
        {
          date,
          mode: "slot",
          $or: [
            { status: "confirmed" },
            { status: "pending", holdUntil: { $gt: now } },
          ],
        },
        noId,
      )
      .toArray();
  },
  async findByOrderId(orderId) {
    return (await mongoDb())
      .collection<Booking>("bookings")
      .findOne({ "razorpay.orderId": orderId }, noId);
  },
  async listBookings(limit = 200) {
    return (await mongoDb())
      .collection<Booking>("bookings")
      .find({}, noId)
      .sort({ createdAt: -1 })
      .limit(limit)
      .toArray();
  },
  async insertEnquiry(e) {
    await (await mongoDb())
      .collection<Enquiry>("enquiries")
      .insertOne({ ...e });
  },
  async listEnquiries(limit = 200) {
    return (await mongoDb())
      .collection<Enquiry>("enquiries")
      .find({}, noId)
      .sort({ createdAt: -1 })
      .limit(limit)
      .toArray();
  },
  async pushNotification(id, log) {
    await (await mongoDb())
      .collection<Booking>("bookings")
      .updateOne({ id }, { $push: { notifications: log } });
  },
  async insertMovie(m) {
    await (await mongoDb())
      .collection<MovieScreening>("movies")
      .insertOne({ ...m });
  },
  async getMovie(id) {
    return (await mongoDb())
      .collection<MovieScreening>("movies")
      .findOne({ id }, noId);
  },
  async updateMovie(id, patch) {
    const col = (await mongoDb()).collection<MovieScreening>("movies");
    const set: Partial<MovieScreening> = {
      title: patch.title,
      date: patch.date,
      startHour: patch.startHour,
      hours: patch.hours,
      price: patch.price,
      seats: patch.seats,
    };
    const unset: Record<string, ""> = {};
    if (patch.series) set.series = patch.series;
    else unset.series = "";
    if (patch.description) set.description = patch.description;
    else unset.description = "";
    await col.updateOne(
      { id },
      Object.keys(unset).length ? { $set: set, $unset: unset } : { $set: set },
    );
    return col.findOne({ id }, noId);
  },
  async syncMovieBookings(movieId, patch) {
    await (await mongoDb())
      .collection<Booking>("bookings")
      .updateMany(
        { movieId, status: { $in: ["confirmed", "pending"] } },
        {
          $set: {
            date: patch.date,
            startHour: patch.startHour,
            hours: patch.hours,
            movieTitle: patch.movieTitle,
            planLabel: patch.planLabel,
          },
        },
      );
  },
  async listMovies(fromDate) {
    const query = fromDate ? { date: { $gte: fromDate } } : {};
    return (await mongoDb())
      .collection<MovieScreening>("movies")
      .find(query, noId)
      .sort({ date: 1, startHour: 1 })
      .limit(100)
      .toArray();
  },
  async moviesOnDate(date) {
    return (await mongoDb())
      .collection<MovieScreening>("movies")
      .find({ date }, noId)
      .sort({ startHour: 1 })
      .toArray();
  },
  async deleteMovie(id) {
    const res = await (await mongoDb())
      .collection<MovieScreening>("movies")
      .deleteOne({ id });
    return res.deletedCount > 0;
  },
  async activeBookingsForMovie(movieId) {
    const now = new Date().toISOString();
    return (await mongoDb())
      .collection<Booking>("bookings")
      .find(
        {
          movieId,
          $or: [
            { status: "confirmed" },
            { status: "pending", holdUntil: { $gt: now } },
          ],
        },
        noId,
      )
      .toArray();
  },
  async bookingsForReminderDate(date) {
    return (await mongoDb())
      .collection<Booking>("bookings")
      .find(
        { date, status: "confirmed", reminderSentAt: { $exists: false } },
        noId,
      )
      .toArray();
  },
  async insertCoupon(c) {
    await (await mongoDb()).collection<Coupon>("coupons").insertOne({ ...c });
  },
  async getCoupon(id) {
    return (await mongoDb())
      .collection<Coupon>("coupons")
      .findOne({ id }, noId);
  },
  async getCouponByCode(code) {
    return (await mongoDb())
      .collection<Coupon>("coupons")
      .findOne({ code: code.trim().toUpperCase() }, noId);
  },
  async updateCoupon(id, patch) {
    const col = (await mongoDb()).collection<Coupon>("coupons");
    const set: Partial<Coupon> = {
      code: patch.code,
      type: patch.type,
      value: patch.value,
      active: patch.active,
    };
    const unset: Record<string, ""> = {};
    if (patch.maxDiscount != null) set.maxDiscount = patch.maxDiscount;
    else unset.maxDiscount = "";
    if (patch.minOrder != null) set.minOrder = patch.minOrder;
    else unset.minOrder = "";
    if (patch.services && patch.services.length > 0) set.services = patch.services;
    else unset.services = "";
    if (patch.maxUses != null) set.maxUses = patch.maxUses;
    else unset.maxUses = "";
    if (patch.expiresAt) set.expiresAt = patch.expiresAt;
    else unset.expiresAt = "";
    if (patch.note) set.note = patch.note;
    else unset.note = "";
    await col.updateOne(
      { id },
      Object.keys(unset).length ? { $set: set, $unset: unset } : { $set: set },
    );
    return col.findOne({ id }, noId);
  },
  async deleteCoupon(id) {
    const res = await (await mongoDb())
      .collection<Coupon>("coupons")
      .deleteOne({ id });
    return res.deletedCount > 0;
  },
  async listCoupons() {
    return (await mongoDb())
      .collection<Coupon>("coupons")
      .find({}, noId)
      .sort({ createdAt: -1 })
      .limit(200)
      .toArray();
  },
  async countCouponUses(code) {
    const now = new Date().toISOString();
    return (await mongoDb())
      .collection<Booking>("bookings")
      .countDocuments({
        couponCode: code,
        $or: [
          { status: "confirmed" },
          { status: "pending", holdUntil: { $gt: now } },
        ],
      });
  },
};

// ── In-memory (local dev without MongoDB only) ───────────────────────
function mem() {
  if (!g.__tgcMem)
    g.__tgcMem = {
      bookings: new Map(),
      enquiries: [],
      movies: new Map(),
      coupons: new Map(),
    };
  return g.__tgcMem;
}

const memoryRepo: Repo = {
  async insertBooking(b) {
    mem().bookings.set(b.id, structuredClone(b));
  },
  async getBooking(id) {
    const b = mem().bookings.get(id);
    return b ? structuredClone(b) : null;
  },
  async updateBooking(id, patch) {
    const b = mem().bookings.get(id);
    if (!b) return null;
    Object.assign(b, patch);
    return structuredClone(b);
  },
  async activeOnDate(date) {
    const now = new Date().toISOString();
    return [...mem().bookings.values()].filter(
      (b) =>
        b.date === date &&
        b.mode === "slot" &&
        (b.status === "confirmed" ||
          (b.status === "pending" && b.holdUntil > now)),
    );
  },
  async findByOrderId(orderId) {
    return (
      [...mem().bookings.values()].find(
        (b) => b.razorpay?.orderId === orderId,
      ) ?? null
    );
  },
  async listBookings(limit = 200) {
    return [...mem().bookings.values()]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, limit);
  },
  async insertEnquiry(e) {
    mem().enquiries.unshift(e);
  },
  async listEnquiries(limit = 200) {
    return mem().enquiries.slice(0, limit);
  },
  async pushNotification(id, log) {
    mem().bookings.get(id)?.notifications.push(log);
  },
  async insertMovie(m) {
    mem().movies.set(m.id, structuredClone(m));
  },
  async getMovie(id) {
    const m = mem().movies.get(id);
    return m ? structuredClone(m) : null;
  },
  async updateMovie(id, patch) {
    const m = mem().movies.get(id);
    if (!m) return null;
    m.title = patch.title;
    m.date = patch.date;
    m.startHour = patch.startHour;
    m.hours = patch.hours;
    m.price = patch.price;
    m.seats = patch.seats;
    if (patch.series) m.series = patch.series;
    else delete m.series;
    if (patch.description) m.description = patch.description;
    else delete m.description;
    return structuredClone(m);
  },
  async syncMovieBookings(movieId, patch) {
    for (const b of mem().bookings.values()) {
      if (
        b.movieId === movieId &&
        (b.status === "confirmed" || b.status === "pending")
      ) {
        b.date = patch.date;
        b.startHour = patch.startHour;
        b.hours = patch.hours;
        b.movieTitle = patch.movieTitle;
        b.planLabel = patch.planLabel;
      }
    }
  },
  async listMovies(fromDate) {
    return [...mem().movies.values()]
      .filter((m) => !fromDate || m.date >= fromDate)
      .sort((a, b) => a.date.localeCompare(b.date) || a.startHour - b.startHour)
      .slice(0, 100)
      .map((m) => structuredClone(m));
  },
  async moviesOnDate(date) {
    return [...mem().movies.values()]
      .filter((m) => m.date === date)
      .sort((a, b) => a.startHour - b.startHour)
      .map((m) => structuredClone(m));
  },
  async deleteMovie(id) {
    return mem().movies.delete(id);
  },
  async activeBookingsForMovie(movieId) {
    const now = new Date().toISOString();
    return [...mem().bookings.values()].filter(
      (b) =>
        b.movieId === movieId &&
        (b.status === "confirmed" ||
          (b.status === "pending" && b.holdUntil > now)),
    );
  },
  async bookingsForReminderDate(date) {
    return [...mem().bookings.values()].filter(
      (b) => b.date === date && b.status === "confirmed" && !b.reminderSentAt,
    );
  },
  async insertCoupon(c) {
    mem().coupons.set(c.id, structuredClone(c));
  },
  async getCoupon(id) {
    const c = mem().coupons.get(id);
    return c ? structuredClone(c) : null;
  },
  async getCouponByCode(code) {
    const norm = code.trim().toUpperCase();
    for (const c of mem().coupons.values()) {
      if (c.code === norm) return structuredClone(c);
    }
    return null;
  },
  async updateCoupon(id, patch) {
    const c = mem().coupons.get(id);
    if (!c) return null;
    c.code = patch.code;
    c.type = patch.type;
    c.value = patch.value;
    c.active = patch.active;
    if (patch.maxDiscount != null) c.maxDiscount = patch.maxDiscount;
    else delete c.maxDiscount;
    if (patch.minOrder != null) c.minOrder = patch.minOrder;
    else delete c.minOrder;
    if (patch.services && patch.services.length > 0) c.services = [...patch.services];
    else delete c.services;
    if (patch.maxUses != null) c.maxUses = patch.maxUses;
    else delete c.maxUses;
    if (patch.expiresAt) c.expiresAt = patch.expiresAt;
    else delete c.expiresAt;
    if (patch.note) c.note = patch.note;
    else delete c.note;
    return structuredClone(c);
  },
  async deleteCoupon(id) {
    return mem().coupons.delete(id);
  },
  async listCoupons() {
    return [...mem().coupons.values()]
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((c) => structuredClone(c));
  },
  async countCouponUses(code) {
    const now = new Date().toISOString();
    let count = 0;
    for (const b of mem().bookings.values()) {
      if (
        b.couponCode === code &&
        (b.status === "confirmed" ||
          (b.status === "pending" && b.holdUntil > now))
      ) {
        count++;
      }
    }
    return count;
  },
};

export function repo(): Repo {
  if (process.env.MONGODB_URI) return mongoRepo;
  if (
    process.env.NODE_ENV === "production" &&
    process.env.ALLOW_MEMORY_DB !== "true"
  ) {
    throw new Error(
      "MONGODB_URI is not set. Add it in Vercel → Project → Settings → Environment Variables.",
    );
  }
  return memoryRepo;
}

export function safeDbErrorMessage(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err);
  return raw.replace(/mongodb(\+srv)?:\/\/\S+/gi, "mongodb://[redacted]");
}

export function classifyDbError(
  err: unknown,
):
  | "DB_ENV_MISSING"
  | "DB_URI_INVALID"
  | "DB_DNS_ERROR"
  | "DB_AUTH_ERROR"
  | "DB_PERMISSION_ERROR"
  | "DB_TIMEOUT"
  | "DB_ERROR" {
  const msg = err instanceof Error ? err.message : String(err);
  if (msg.includes("MONGODB_URI is not set")) return "DB_ENV_MISSING";
  if (
    /Invalid scheme|MongoParseError|unescaped|Invalid connection string/i.test(
      msg,
    )
  )
    return "DB_URI_INVALID";
  if (/ENOTFOUND|querySrv|EAI_AGAIN/i.test(msg)) return "DB_DNS_ERROR";
  if (/auth|Authentication failed|bad auth/i.test(msg)) return "DB_AUTH_ERROR";
  if (/not allowed|not authorized|unauthorized/i.test(msg))
    return "DB_PERMISSION_ERROR";
  if (
    /timed out|Server selection|ETIMEDOUT|ECONNREFUSED|tlsv1|SSL|ReplicaSetNoPrimary|closed/i.test(
      msg,
    )
  )
    return "DB_TIMEOUT";
  return "DB_ERROR";
}

export function newId(prefix: string): string {
  const d = new Date();
  const ymd = `${String(d.getUTCFullYear()).slice(2)}${String(d.getUTCMonth() + 1).padStart(2, "0")}${String(d.getUTCDate()).padStart(2, "0")}`;
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let rand = "";
  const bytes = crypto.getRandomValues(new Uint8Array(4));
  for (const b of bytes) rand += alphabet[b % alphabet.length];
  return `${prefix}-${ymd}-${rand}`;
}

export function newToken(): string {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) =>
    b.toString(16).padStart(2, "0"),
  ).join("");
}
