"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Users,
  UserCheck,
  UserPlus,
  Wallet,
  IndianRupee,
  TrendingUp,
  TrendingDown,
  CalendarCheck,
  ClipboardList,
  BookOpen,
  RefreshCw,
  ArrowUpRight,
  Clock3,
  AlertCircle,
  GraduationCap,
  CreditCard,
  CheckCircle2,
  XCircle,
  BarChart3,
  Search,
  Sparkles,
  School,
  Banknote,
  Activity,
  CalendarDays,
  Layers3,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
  AreaChart,
  Area,
} from "recharts";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
const NAVY = "#082B4C";
const GOLD = "#E5A000";
const COLORS = ["#0D9488", "#E5A000", "#DC6B57", "#64748B"];

const inr = (value) =>
  `₹${Number(value || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;
const idOf = (item) => String(item?._id || item?.id || item?.studentId || "");
const nameOf = (item) =>
  item?.name || item?.studentName || item?.fullName || "Unnamed Student";
const classOf = (item) => item?.cls || item?.class || item?.standard || "-";
const activeOf = (s) =>
  s?.active !== false &&
  !["left", "inactive", "discontinued"].includes(
    String(s?.status || s?.studentStatus || "active").toLowerCase(),
  );
const studentOfPayment = (p) => {
  const student = p?.student || p?.studentId;
  return String(
    typeof student === "object" && student
      ? student._id || student.id
      : student || "",
  );
};
const dateKey = (value) => (value ? String(value).slice(0, 10) : "");
const monthKey = (value) => dateKey(value).slice(0, 7);
const todayIST = () =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
const monthName = (key) => {
  const [year, month] = key.split("-").map(Number);
  return new Date(year, month - 1, 1).toLocaleDateString("en-IN", {
    month: "short",
  });
};
const dateLabel = (value) => {
  if (!value) return "Date not available";
  const d = new Date(`${dateKey(value)}T00:00:00`);
  return Number.isNaN(d.getTime())
    ? dateKey(value)
    : d.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
};

async function getJSON(path, token) {
  const response = await fetch(`${API_URL}${path}`, {
    cache: "no-store",
    headers: {
      Accept: "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || data?.success === false) {
    throw new Error(data?.message || `Request failed (${response.status})`);
  }
  return data;
}

function StatCard({ title, value, note, icon: Icon, tone = "blue", href }) {
  const tones = {
    blue: "bg-blue-50 text-blue-700",
    green: "bg-emerald-50 text-emerald-700",
    gold: "bg-amber-50 text-amber-700",
    purple: "bg-violet-50 text-violet-700",
    red: "bg-rose-50 text-rose-700",
    teal: "bg-teal-50 text-teal-700",
  };
  const content = (
    <div className="h-full rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-500">{title}</p>
          <p className="mt-2 break-words text-2xl font-extrabold tracking-tight text-[#082B4C]">
            {value}
          </p>
          <p className="mt-1 text-xs text-slate-400">{note}</p>
        </div>
        <span className={`rounded-xl p-3 ${tones[tone] || tones.blue}`}>
          <Icon size={22} />
        </span>
      </div>
      {href && (
        <div className="mt-3 flex items-center gap-1 text-xs font-semibold text-[#082B4C]">
          View details <ArrowUpRight size={14} />
        </div>
      )}
    </div>
  );
  return href ? (
    <Link href={href} className="block">
      {content}
    </Link>
  ) : (
    content
  );
}

function SectionTitle({ title, subtitle, href, linkText = "View all" }) {
  return (
    <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
      <div>
        <h2 className="text-base font-bold text-[#082B4C]">{title}</h2>
        {subtitle && <p className="mt-1 text-xs text-slate-500">{subtitle}</p>}
      </div>
      {href && (
        <Link
          href={href}
          className="text-xs font-semibold text-[#082B4C] hover:text-[#E5A000]"
        >
          {linkText} →
        </Link>
      )}
    </div>
  );
}

export default function Dashboard() {
  const router = useRouter();
  const [authChecked, setAuthChecked] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [students, setStudents] = useState([]);
  const [payments, setPayments] = useState([]);
  const [tests, setTests] = useState([]);
  const [today, setToday] = useState("");
  const [lastUpdated, setLastUpdated] = useState("");
  const [admissionSearch, setAdmissionSearch] = useState("");
  const [chartRange, setChartRange] = useState(6);

  const loadDashboard = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const token = sessionStorage.getItem("scholarpoint_token");
      const [studentResult, paymentResult, testResult] = await Promise.all([
        getJSON("/api/students", token),
        getJSON("/api/payments", token),
        getJSON("/api/maths-tests", token).catch(() => ({ tests: [] })),
      ]);
      setStudents(
        Array.isArray(studentResult.students)
          ? studentResult.students
          : Array.isArray(studentResult.data)
            ? studentResult.data
            : [],
      );
      setPayments(
        Array.isArray(paymentResult.payments)
          ? paymentResult.payments
          : Array.isArray(paymentResult.data)
            ? paymentResult.data
            : [],
      );
      setTests(Array.isArray(testResult.tests) ? testResult.tests : []);
      setLastUpdated(
        new Date().toLocaleTimeString("en-IN", {
          hour: "2-digit",
          minute: "2-digit",
        }),
      );
    } catch (err) {
      setError(err.message || "Dashboard data could not be loaded.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (sessionStorage.getItem("scholarpoint_admin") !== "true") {
      router.replace("/adminlogin");
      return;
    }
    setToday(todayIST());
    setAuthChecked(true);
  }, [router]);

  useEffect(() => {
    if (!authChecked) return;
    loadDashboard();
    const refresh = () => loadDashboard();
    window.addEventListener("scholarpoint-data-change", refresh);
    return () =>
      window.removeEventListener("scholarpoint-data-change", refresh);
  }, [authChecked, loadDashboard]);

  const metrics = useMemo(() => {
    const active = students.filter(activeOf);
    const inactive = students.length - active.length;
    const currentMonth = today.slice(0, 7);
    const currentPayments = payments.filter(
      (p) => monthKey(p.month || p.paymentDate) === currentMonth,
    );
    const collected = currentPayments.reduce(
      (sum, p) => sum + Number(p.amount || 0),
      0,
    );
    const todayAdmissions = active.filter(
      (s) => dateKey(s.admissionDate || s.createdAt) === today,
    ).length;
    const monthAdmissions = students.filter(
      (s) => monthKey(s.admissionDate || s.createdAt) === currentMonth,
    ).length;
    const paidStudentIds = new Set(
      currentPayments.map(studentOfPayment).filter(Boolean),
    );
    const monthlyFeeDue = active.reduce((sum, s) => {
      const type = String(s.feeType || "").toLowerCase();
      const isYearly = type.includes("year");
      const fee = Number(
        isYearly
          ? s.yearlyFee || s.annualFee || s.fee
          : s.monthlyFee || s.fee || 0,
      );
      if (isYearly) return sum;
      return sum + Math.max(0, fee - Number(s.discount || 0));
    }, 0);
    const currentMonthMonthlyPaid = currentPayments
      .filter(
        (p) =>
          !String(p.feeType || "")
            .toLowerCase()
            .includes("year"),
      )
      .reduce((sum, p) => sum + Number(p.amount || 0), 0);
    const pendingEstimate = Math.max(
      0,
      monthlyFeeDue - currentMonthMonthlyPaid,
    );
    return {
      active: active.length,
      inactive,
      collected,
      todayAdmissions,
      monthAdmissions,
      pendingEstimate,
      paidCount: paidStudentIds.size,
    };
  }, [students, payments, today]);

  const feeChart = useMemo(() => {
    // `today` is populated in useEffect after the browser mounts.
    // Do not call todayIST() / new Date() without arguments during render:
    // Next.js prerenders Client Components and treats that as an unstable value.
    if (!today) return [];

    const [year, month] = today.split("-").map(Number);
    const currentMonthStart = new Date(year, month - 1, 1);

    return Array.from({ length: chartRange }, (_, index) => {
      const d = new Date(
        currentMonthStart.getFullYear(),
        currentMonthStart.getMonth() - (chartRange - 1 - index),
        1,
      );
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      const total = payments
        .filter((p) => monthKey(p.month || p.paymentDate) === key)
        .reduce((sum, p) => sum + Number(p.amount || 0), 0);
      return { month: monthName(key), collection: total };
    });
  }, [payments, today, chartRange]);

  const classChart = useMemo(() => {
    const order = [
      "KG",
      "1st",
      "2nd",
      "3rd",
      "4th",
      "5th",
      "6th",
      "7th",
      "8th",
      "9th",
      "10th",
    ];
    const counts = new Map();
    students.filter(activeOf).forEach((s) => {
      const cls = classOf(s);
      counts.set(cls, (counts.get(cls) || 0) + 1);
    });
    return order
      .filter((cls) => counts.has(cls))
      .map((cls) => ({ name: cls, students: counts.get(cls) }));
  }, [students]);

  const recentAdmissions = useMemo(
    () =>
      [...students]
        .sort(
          (a, b) =>
            new Date(b.admissionDate || b.createdAt || 0) -
            new Date(a.admissionDate || a.createdAt || 0),
        )
        .slice(0, 6),
    [students],
  );

  const recentPayments = useMemo(
    () =>
      [...payments]
        .sort(
          (a, b) =>
            new Date(b.paymentDate || b.createdAt || 0) -
            new Date(a.paymentDate || a.createdAt || 0),
        )
        .slice(0, 6),
    [payments],
  );

  const filteredAdmissions = useMemo(
    () =>
      recentAdmissions.filter((student) => {
        const q = admissionSearch.trim().toLowerCase();
        if (!q) return true;
        return [
          nameOf(student),
          classOf(student),
          student.phone,
          student.parentPhone,
          student.medium,
        ].some((value) =>
          String(value || "")
            .toLowerCase()
            .includes(q),
        );
      }),
    [recentAdmissions, admissionSearch],
  );

  const mediumChart = useMemo(() => {
    const counts = new Map();
    students.filter(activeOf).forEach((student) => {
      const medium =
        String(student.medium || "Not specified").trim() || "Not specified";
      counts.set(medium, (counts.get(medium) || 0) + 1);
    });
    return [...counts.entries()].map(([name, value]) => ({ name, value }));
  }, [students]);

  const paymentModeChart = useMemo(() => {
    const counts = new Map();
    payments
      .filter(
        (payment) =>
          monthKey(payment.month || payment.paymentDate) === today.slice(0, 7),
      )
      .forEach((payment) => {
        const mode = String(payment.mode || "Not specified");
        counts.set(mode, (counts.get(mode) || 0) + Number(payment.amount || 0));
      });
    return [...counts.entries()].map(([name, value]) => ({ name, value }));
  }, [payments, today]);

  const collectionRate =
    metrics.collected + metrics.pendingEstimate > 0
      ? Math.round(
          (metrics.collected / (metrics.collected + metrics.pendingEstimate)) *
            100,
        )
      : 0;

  const feeStatus = [
    { name: "Collected this month", value: metrics.collected },
    { name: "Estimated monthly due", value: metrics.pendingEstimate },
  ].filter((x) => x.value > 0);

  if (!authChecked) return null;

  return (
    <div className="min-h-screen space-y-6 bg-slate-100 p-4 sm:p-6 lg:p-8">
      <div className="flex flex-col justify-between gap-4 rounded-2xl bg-[#082B4C] p-6 text-white shadow-sm sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-blue-100">
            SCHOLARPOINT • ADMIN PANEL
          </p>
          <h1 className="mt-1 text-2xl font-extrabold sm:text-3xl">
            Dashboard
          </h1>
          <p className="mt-2 text-sm text-blue-100">
            Institute overview, student activity and fee collection at a glance.
          </p>
          <p className="mt-2 text-xs text-blue-200">
            {today ? dateLabel(today) : "Loading date"} ·{" "}
            {lastUpdated
              ? `Last updated ${lastUpdated}`
              : "Loading latest records"}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs text-blue-50">
              <Activity size={13} /> Live institute overview
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs text-blue-50">
              <School size={13} /> SSC State Board
            </span>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/students"
            className="inline-flex items-center gap-2 rounded-xl bg-[#E5A000] px-4 py-2.5 text-sm font-bold text-[#082B4C] hover:bg-amber-400"
          >
            <UserPlus size={17} /> Add / View Fees
          </Link>
          <button
            onClick={loadDashboard}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/15 disabled:opacity-60"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} />{" "}
            Refresh
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <div className="flex-1">
            <p className="font-semibold">Dashboard data error</p>
            <p className="mt-1">{error}</p>
          </div>
          <button onClick={loadDashboard} className="font-semibold underline">
            Retry
          </button>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Students"
          value={loading ? "—" : students.length.toLocaleString("en-IN")}
          note="All registered student records"
          icon={Users}
          tone="blue"
          href="/admin/students"
        />
        <StatCard
          title="Active Students"
          value={loading ? "—" : metrics.active.toLocaleString("en-IN")}
          note={`${metrics.inactive} inactive / left records`}
          icon={UserCheck}
          tone="green"
          href="/admin/admissions"
        />
        <StatCard
          title="Fee Collection This Month"
          value={loading ? "—" : inr(metrics.collected)}
          note={`${metrics.paidCount} students with payment records`}
          icon={Wallet}
          tone="gold"
          href="/admin/regularfees"
        />
        <StatCard
          title="Estimated Monthly Fee Due"
          value={loading ? "—" : inr(metrics.pendingEstimate)}
          note="Active monthly-fee students; estimate"
          icon={IndianRupee}
          tone="red"
          href="/admin/monthlyfees"
        />
        <StatCard
          title="New Admissions This Month"
          value={loading ? "—" : metrics.monthAdmissions}
          note={`${metrics.todayAdmissions} admissions today`}
          icon={UserPlus}
          tone="purple"
          href="/admin/admissions"
        />
        <StatCard
          title="Maths Tests"
          value={loading ? "—" : tests.length}
          note="Tests created in the system"
          icon={BookOpen}
          tone="teal"
          href="/admin/mathstestmarks"
        />
        <StatCard
          title="Payment Records"
          value={loading ? "—" : payments.length}
          note="Total fee transactions recorded"
          icon={CreditCard}
          tone="blue"
          href="/admin/regularfees"
        />
        <StatCard
          title="Inactive / Left Students"
          value={loading ? "—" : metrics.inactive}
          note="Records not currently active"
          icon={UserCheck}
          tone="red"
          href="/admin/admissions"
        />
      </div>

      <section className="grid gap-4 lg:grid-cols-[1.3fr_1fr]">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-sm font-bold text-[#082B4C]">
                Monthly collection progress
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Collected compared with the estimated monthly fee due.
              </p>
            </div>
            <span className="rounded-xl bg-amber-50 p-3 text-amber-700">
              <TrendingUp size={20} />
            </span>
          </div>
          <div className="mt-5 flex items-end justify-between gap-3">
            <p className="text-2xl font-extrabold text-[#082B4C]">
              {loading ? "—" : `${collectionRate}%`}
            </p>
            <p className="text-right text-xs text-slate-500">
              {inr(metrics.collected)} collected
            </p>
          </div>
          <div className="mt-2 h-3 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#082B4C] to-[#E5A000] transition-all"
              style={{
                width: `${loading ? 0 : Math.min(100, collectionRate)}%`,
              }}
            />
          </div>
          <div className="mt-3 flex flex-wrap justify-between gap-2 text-xs text-slate-500">
            <span>Estimated due: {inr(metrics.pendingEstimate)}</span>
            <span>Estimate only · excludes yearly fee dues</span>
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-gradient-to-br from-white to-amber-50/60 p-5 shadow-sm">
          <div className="flex items-center gap-2 text-[#082B4C]">
            <Sparkles size={18} />
            <p className="text-sm font-bold">Today at ScholarPoint</p>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="rounded-xl bg-white/90 p-3">
              <p className="text-xs text-slate-500">New admissions</p>
              <p className="mt-1 text-2xl font-extrabold text-[#082B4C]">
                {loading ? "—" : metrics.todayAdmissions}
              </p>
            </div>
            <div className="rounded-xl bg-white/90 p-3">
              <p className="text-xs text-slate-500">Active learners</p>
              <p className="mt-1 text-2xl font-extrabold text-[#082B4C]">
                {loading ? "—" : metrics.active}
              </p>
            </div>
          </div>
          <p className="mt-3 text-xs leading-5 text-slate-500">
            Use Quick Access below to manage attendance, fees, admissions and
            student records.
          </p>
        </div>
      </section>

      <div className="grid gap-5 xl:grid-cols-[1.55fr_1fr]">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-[#082B4C]">
                Fee Collection Trend
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Recorded payments over time
              </p>
            </div>
            <div className="flex rounded-lg border border-slate-200 bg-slate-50 p-1">
              {[6, 12].map((range) => (
                <button
                  key={range}
                  onClick={() => setChartRange(range)}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold ${chartRange === range ? "bg-[#082B4C] text-white shadow-sm" : "text-slate-600 hover:bg-white"}`}
                >
                  {range} months
                </button>
              ))}
            </div>
          </div>
          <div className="h-[280px] w-full">
            {feeChart.length && feeChart.some((x) => x.collection > 0) ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={feeChart}
                  margin={{ top: 10, right: 8, left: 0, bottom: 0 }}
                >
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis
                    dataKey="month"
                    tick={{ fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) =>
                      v >= 1000 ? `₹${Math.round(v / 1000)}k` : `₹${v}`
                    }
                  />
                  <Tooltip formatter={(value) => inr(value)} />
                  <Bar
                    dataKey="collection"
                    name="Collection"
                    fill={GOLD}
                    radius={[7, 7, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-slate-400">
                No payment collection data available yet.
              </div>
            )}
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <SectionTitle
            title="Student Distribution"
            subtitle="Active students by class"
            href="/admin/students"
          />
          <div className="h-[280px] w-full">
            {classChart.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={classChart}
                    dataKey="students"
                    nameKey="name"
                    innerRadius={62}
                    outerRadius={96}
                    paddingAngle={3}
                  >
                    {classChart.map((entry, index) => (
                      <Cell
                        key={entry.name}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend verticalAlign="bottom" height={42} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-slate-400">
                No active student records available.
              </div>
            )}
          </div>
        </section>
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="p-5 pb-3">
            <SectionTitle
              title="Recent Admissions"
              subtitle="Latest student records by admission date"
              href="/admin/admissions"
            />
            <div className="relative mt-3">
              <Search
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                value={admissionSearch}
                onChange={(event) => setAdmissionSearch(event.target.value)}
                placeholder="Search recent students..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm outline-none transition focus:border-[#E5A000] focus:bg-white"
              />
            </div>
          </div>
          {filteredAdmissions.length ? (
            <div className="divide-y divide-slate-100">
              {filteredAdmissions.map((student) => (
                <div
                  key={idOf(student)}
                  className="flex items-center justify-between gap-3 px-5 py-3.5"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-50 text-sm font-bold text-[#082B4C]">
                      {nameOf(student).slice(0, 1).toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-800">
                        {nameOf(student)}
                      </p>
                      <p className="text-xs text-slate-500">
                        Class {classOf(student)} ·{" "}
                        {student.phone || student.parentPhone || "No phone"}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 text-xs text-slate-500">
                    {dateLabel(student.admissionDate || student.createdAt)}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="px-5 pb-5 text-sm text-slate-400">
              {admissionSearch
                ? "No matching recent students."
                : "No student admissions found."}
            </p>
          )}
        </section>

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="p-5">
            <SectionTitle
              title="Recent Fee Payments"
              subtitle="Latest recorded fee transactions"
              href="/admin/regularfees"
            />
          </div>
          {recentPayments.length ? (
            <div className="divide-y divide-slate-100">
              {recentPayments.map((payment, index) => {
                const student =
                  typeof payment.student === "object" ? payment.student : null;
                return (
                  <div
                    key={
                      payment._id ||
                      payment.id ||
                      `${studentOfPayment(payment)}-${index}`
                    }
                    className="flex items-center justify-between gap-3 px-5 py-3.5"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
                        <IndianRupee size={18} />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-800">
                          {student ? nameOf(student) : "Student payment"}
                        </p>
                        <p className="text-xs text-slate-500">
                          {payment.mode || "Payment"} ·{" "}
                          {payment.feeType || "Fee"} ·{" "}
                          {dateLabel(payment.paymentDate || payment.createdAt)}
                        </p>
                      </div>
                    </div>
                    <span className="shrink-0 text-sm font-bold text-emerald-700">
                      {inr(payment.amount)}
                    </span>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="px-5 pb-5 text-sm text-slate-400">
              No payment records found.
            </p>
          )}
        </section>
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <SectionTitle
            title="Students by Medium"
            subtitle="Active student distribution by teaching medium"
            href="/admin/students"
          />
          <div className="h-[250px] w-full">
            {mediumChart.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={mediumChart}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={58}
                    outerRadius={88}
                    paddingAngle={3}
                  >
                    {mediumChart.map((entry, index) => (
                      <Cell
                        key={entry.name}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend verticalAlign="bottom" />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-slate-400">
                Medium details are not available in student records.
              </div>
            )}
          </div>
        </section>
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <SectionTitle
            title="Payment Mode Analysis"
            subtitle="Current month collection by payment method"
            href="/admin/regularfees"
          />
          <div className="h-[250px] w-full">
            {paymentModeChart.length ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={paymentModeChart}
                  layout="vertical"
                  margin={{ top: 4, right: 12, left: 12, bottom: 4 }}
                >
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                  <XAxis
                    type="number"
                    tick={{ fontSize: 11 }}
                    tickFormatter={(v) =>
                      v >= 1000 ? `₹${Math.round(v / 1000)}k` : `₹${v}`
                    }
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={95}
                    tick={{ fontSize: 11 }}
                  />
                  <Tooltip formatter={(value) => inr(value)} />
                  <Bar
                    dataKey="value"
                    name="Collection"
                    fill={NAVY}
                    radius={[0, 7, 7, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-slate-400">
                No payment records for the current month.
              </div>
            )}
          </div>
        </section>
      </div>

      <section>
        <SectionTitle
          title="Quick Access"
          subtitle="Open a ScholarPoint management section"
        />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["/admin/students", "Students", "Manage student records", Users],
            [
              "/admin/admissions",
              "Admissions",
              "View and update admissions",
              UserPlus,
            ],
            [
              "/admin/attendance",
              "Attendance",
              "Daily attendance and history",
              CalendarCheck,
            ],
            [
              "/admin/regularfees",
              "Regular Fees",
              "Collect and review payments",
              Wallet,
            ],
            [
              "/admin/monthlyfees",
              "Monthly Fees",
              "Monthly fee status and dues",
              IndianRupee,
            ],
            [
              "/admin/yearlyfees",
              "Yearly Fees",
              "Annual fee records",
              CreditCard,
            ],
            [
              "/admin/mathstestmarks",
              "Maths Test Marks",
              "Tests, marks and rankings",
              ClipboardList,
            ],
            ["/admin/calender", "Calendar", "Events and fee due dates", Clock3],
          ].map(([href, title, desc, Icon]) => (
            <Link
              key={href}
              href={href}
              className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-[#E5A000] hover:shadow-md"
            >
              <span className="rounded-xl bg-[#082B4C]/5 p-3 text-[#082B4C]">
                <Icon size={20} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-bold text-[#082B4C]">
                  {title}
                </span>
                <span className="mt-1 block text-xs text-slate-500">
                  {desc}
                </span>
              </span>
              <ArrowUpRight size={16} className="shrink-0 text-slate-400" />
            </Link>
          ))}
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 border-t border-slate-200 pt-5 text-center text-xs text-slate-400">
        <span className="font-semibold text-[#082B4C]">SCHOLARPOINT</span>
        <span>Admin Analytics Dashboard</span>
        <span>·</span>
        <span>Figures are based on records available in the system.</span>
      </div>
    </div>
  );
}

// "use client";

// import { useEffect, useState } from "react";
// import { useRouter } from "next/navigation";
// import {
//   ResponsiveContainer,
//   BarChart,
//   Bar,
//   AreaChart,
//   Area,
//   PieChart,
//   Pie,
//   Cell,
//   XAxis,
//   YAxis,
//   CartesianGrid,
//   Tooltip,
//   Legend,
// } from "recharts";
// import {
//   Users,
//   UserCheck,
//   UserX,
//   TrendingUp,
//   TrendingDown,
// } from "lucide-react";

// // Demo values
// const students = { total: 250, active: 220, left: 30 };
// const fees = {
//   yearly: 1200000,
//   revenue: 850000,
//   monthPaid: 75000,
//   monthUnpaid: 25000,
// };

// const monthlyFees = [
//   ["January", 25000, 18000, 5000],
//   ["February", 22000, 20000, 4000],
//   ["March", 28000, 15000, 6000],
//   ["April", 20000, 22000, 3500],
//   ["May", 24000, 19000, 4500],
//   ["June", 26000, 21000, 5000],
//   ["July", 23000, 24000, 4000],
//   ["August", 27000, 18000, 5500],
//   ["September", 21000, 23000, 3000],
//   ["October", 25000, 20000, 4500],
//   ["November", 22000, 25000, 4000],
//   ["December", 30000, 25000, 5000],
// ].map(([month, cash, upi, unpaid]) => ({
//   month,
//   short: month.slice(0, 3),
//   cash,
//   upi,
//   unpaid,
//   rate: Number(
//     (((cash + upi) / (cash + upi + unpaid)) * 100).toFixed(1)
//   ),
// }));

// const sum = (key) =>
//   monthlyFees.reduce((total, month) => total + month[key], 0);

// const inr = (number) => `₹${number.toLocaleString("en-IN")}`;
// const inrShort = (number) => `₹${number / 1000}k`;

// const COLORS = {
//   cash: "#082B4C",
//   upi: "#E5A000",
//   unpaid: "#E5533D",
//   active: "#15936B",
// };

// function Panel({ title, note, className = "", children }) {
//   return (
//     <div
//       className={`min-w-0 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 ${className}`}
//     >
//       <h3 className="text-lg font-bold text-[#082B4C]">{title}</h3>
//       <p className="mb-4 mt-1 text-sm text-slate-500">{note}</p>
//       {children}
//     </div>
//   );
// }

// function Donut({ data, center, label, format }) {
//   return (
//     <>
//       <div className="relative h-52">
//         <ResponsiveContainer>
//           <PieChart>
//             <Pie
//               data={data}
//               dataKey="value"
//               innerRadius={68}
//               outerRadius={92}
//               paddingAngle={3}
//             >
//               {data.map((item) => (
//                 <Cell key={item.name} fill={item.color} />
//               ))}
//             </Pie>
//             <Tooltip formatter={(value) => format(value)} />
//           </PieChart>
//         </ResponsiveContainer>

//         <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
//           <span className="text-2xl font-extrabold text-[#082B4C]">
//             {center}
//           </span>
//           <span className="text-xs text-slate-500">{label}</span>
//         </div>
//       </div>

//       <ul className="mt-3 space-y-2 text-sm">
//         {data.map((item) => (
//           <li
//             key={item.name}
//             className="flex items-center justify-between"
//           >
//             <span className="flex items-center gap-2 text-slate-600">
//               <span
//                 className="h-3 w-3 rounded-sm"
//                 style={{ background: item.color }}
//               />
//               {item.name}
//             </span>

//             <span className="font-bold text-[#082B4C]">
//               {format(item.value)}
//             </span>
//           </li>
//         ))}
//       </ul>
//     </>
//   );
// }

// export default function Dashboard() {
//   const router = useRouter();
//   const [authChecked, setAuthChecked] = useState(false);

//   useEffect(() => {
//     if (sessionStorage.getItem("scholarpoint_admin") !== "true") {
//       router.replace("/adminlogin");
//     } else {
//       setAuthChecked(true);
//     }
//   }, [router]);

//   if (!authChecked) {
//     return (
//       <div className="flex min-h-screen items-center justify-center bg-slate-100">
//         <div className="h-10 w-10 animate-spin rounded-full border-4 border-slate-300 border-t-[#E5A000]" />
//         <span className="sr-only">Loading dashboard</span>
//       </div>
//     );
//   }

//   const totalCash = sum("cash");
//   const totalUPI = sum("upi");
//   const totalUnpaid = sum("unpaid");

//   const collected = Math.round((fees.revenue / fees.yearly) * 100);

//   const cards = [
//     {
//       title: "Total admissions",
//       value: students.total,
//       icon: Users,
//       color: "bg-blue-50 text-blue-700",
//     },
//     {
//       title: "Active students",
//       value: students.active,
//       icon: UserCheck,
//       color: "bg-emerald-50 text-emerald-700",
//     },
//     {
//       title: "Left students",
//       value: students.left,
//       icon: UserX,
//       color: "bg-red-50 text-red-700",
//     },
//     {
//       title: "Paid this month",
//       value: inr(fees.monthPaid),
//       icon: TrendingUp,
//       color: "bg-emerald-50 text-emerald-700",
//     },
//     {
//       title: "Unpaid this month",
//       value: inr(fees.monthUnpaid),
//       icon: TrendingDown,
//       color: "bg-orange-50 text-orange-700",
//     },
//   ];

//   return (
//     <div className="min-h-screen bg-slate-100">
//       <section className="space-y-6 p-4 sm:p-6 lg:p-8">

//         {/* Fee Collection Banner */}
//         <div className="rounded-2xl bg-[#082B4C] p-6 text-white sm:p-8">
//           <h2 className="text-xl font-extrabold sm:text-2xl">
//             Welcome, Admin!
//           </h2>

//           <p className="mt-1 text-sm text-blue-100">
//             ScholarPoint fee collection for the year
//           </p>

//           <div className="mt-6 flex flex-wrap items-end justify-between gap-3">
//             <p className="text-3xl font-extrabold sm:text-5xl">
//               {inr(fees.revenue)}
//             </p>

//             <p className="text-sm text-blue-100">
//               {collected}% of {inr(fees.yearly)} total yearly fees
//             </p>
//           </div>

//           <div
//             role="progressbar"
//             aria-label="Yearly fees collected"
//             aria-valuenow={collected}
//             aria-valuemin={0}
//             aria-valuemax={100}
//             className="mt-3 h-3 overflow-hidden rounded-full bg-white/15"
//           >
//             <div
//               className="h-full rounded-full bg-[#E5A000]"
//               style={{ width: `${collected}%` }}
//             />
//           </div>
//         </div>

//         {/* Stat Cards */}
//         <div className="grid grid-cols-2 gap-4 lg:grid-cols-3 2xl:grid-cols-5">
//           {cards.map(({ title, value, icon: Icon, color }) => (
//             <div
//               key={title}
//               className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5"
//             >
//               <div className={`inline-flex rounded-lg p-2 ${color}`}>
//                 <Icon size={20} />
//               </div>

//               <p className="mt-3 break-words text-2xl font-extrabold text-[#082B4C]">
//                 {value}
//               </p>

//               <p className="mt-1 text-sm text-slate-500">{title}</p>
//             </div>
//           ))}
//         </div>

//         {/* Charts */}
//         <div className="grid gap-6 xl:grid-cols-3">
//           <Panel
//             title="Monthly fees"
//             note="Cash, UPI and unpaid amount per month"
//             className="xl:col-span-2"
//           >
//             <div className="h-80">
//               <ResponsiveContainer>
//                 <BarChart data={monthlyFees}>
//                   <CartesianGrid
//                     strokeDasharray="3 3"
//                     vertical={false}
//                   />
//                   <XAxis
//                     dataKey="short"
//                     tickLine={false}
//                     fontSize={12}
//                   />
//                   <YAxis
//                     tickFormatter={inrShort}
//                     tickLine={false}
//                     axisLine={false}
//                     fontSize={12}
//                     width={45}
//                   />
//                   <Tooltip formatter={(value) => inr(value)} />
//                   <Legend />

//                   <Bar
//                     dataKey="cash"
//                     name="Cash"
//                     stackId="a"
//                     fill={COLORS.cash}
//                   />
//                   <Bar
//                     dataKey="upi"
//                     name="UPI"
//                     stackId="a"
//                     fill={COLORS.upi}
//                   />
//                   <Bar
//                     dataKey="unpaid"
//                     name="Unpaid"
//                     stackId="a"
//                     fill={COLORS.unpaid}
//                     radius={[4, 4, 0, 0]}
//                   />
//                 </BarChart>
//               </ResponsiveContainer>
//             </div>
//           </Panel>

//           <Panel
//             title="Payment split"
//             note="Yearly total from monthly records"
//           >
//             <Donut
//               format={inr}
//               center={inr(totalCash + totalUPI)}
//               label="Total paid"
//               data={[
//                 {
//                   name: "Cash",
//                   value: totalCash,
//                   color: COLORS.cash,
//                 },
//                 {
//                   name: "UPI",
//                   value: totalUPI,
//                   color: COLORS.upi,
//                 },
//                 {
//                   name: "Unpaid",
//                   value: totalUnpaid,
//                   color: COLORS.unpaid,
//                 },
//               ]}
//             />
//           </Panel>

//           <Panel
//             title="Collection rate"
//             note="Share of each month's fees that was paid"
//             className="xl:col-span-2"
//           >
//             <div className="h-64">
//               <ResponsiveContainer>
//                 <AreaChart data={monthlyFees}>
//                   <CartesianGrid
//                     strokeDasharray="3 3"
//                     vertical={false}
//                   />
//                   <XAxis
//                     dataKey="short"
//                     tickLine={false}
//                     fontSize={12}
//                   />
//                   <YAxis
//                     domain={[80, 100]}
//                     unit="%"
//                     tickLine={false}
//                     axisLine={false}
//                     fontSize={12}
//                     width={45}
//                   />
//                   <Tooltip
//                     formatter={(value) => [`${value}%`, "Collected"]}
//                   />
//                   <Area
//                     type="monotone"
//                     dataKey="rate"
//                     stroke={COLORS.active}
//                     fill={COLORS.active}
//                     fillOpacity={0.15}
//                     strokeWidth={3}
//                   />
//                 </AreaChart>
//               </ResponsiveContainer>
//             </div>
//           </Panel>

//           <Panel
//             title="Student status"
//             note="Active and left students"
//           >
//             <Donut
//               format={(value) => value}
//               center={students.total}
//               label="Admissions"
//               data={[
//                 {
//                   name: "Active",
//                   value: students.active,
//                   color: COLORS.active,
//                 },
//                 {
//                   name: "Left",
//                   value: students.left,
//                   color: COLORS.unpaid,
//                 },
//               ]}
//             />
//           </Panel>
//         </div>

//         {/* Monthly Fees Table */}
//         <Panel
//           title="Monthly fees report"
//           note="Month-wise cash, UPI and unpaid fees"
//         >
//           <div className="overflow-x-auto">
//             <table className="w-full min-w-[520px] text-sm tabular-nums">
//               <thead>
//                 <tr className="border-b-2 border-slate-200 text-slate-500">
//                   {["Month", "Cash", "UPI", "Unpaid"].map((heading) => (
//                     <th
//                       key={heading}
//                       className="px-4 py-3 text-right font-semibold first:text-left"
//                     >
//                       {heading}
//                     </th>
//                   ))}
//                 </tr>
//               </thead>

//               <tbody>
//                 {monthlyFees.map((month) => (
//                   <tr
//                     key={month.month}
//                     className="border-b border-slate-100 hover:bg-amber-50"
//                   >
//                     <td className="px-4 py-3 font-semibold text-slate-700">
//                       {month.month}
//                     </td>

//                     <td className="px-4 py-3 text-right">
//                       {inr(month.cash)}
//                     </td>

//                     <td className="px-4 py-3 text-right">
//                       {inr(month.upi)}
//                     </td>

//                     <td className="px-4 py-3 text-right font-semibold text-red-600">
//                       {inr(month.unpaid)}
//                     </td>
//                   </tr>
//                 ))}
//               </tbody>

//               <tfoot>
//                 <tr className="bg-[#082B4C] font-bold text-white">
//                   <td className="px-4 py-3">Total</td>

//                   <td className="px-4 py-3 text-right">
//                     {inr(totalCash)}
//                   </td>

//                   <td className="px-4 py-3 text-right">
//                     {inr(totalUPI)}
//                   </td>

//                   <td className="px-4 py-3 text-right text-orange-300">
//                     {inr(totalUnpaid)}
//                   </td>
//                 </tr>
//               </tfoot>
//             </table>
//           </div>
//         </Panel>

//         <p className="text-xs text-slate-500">
//           Note: Currently displaying sample data. Actual figures will be
//           calculated after connecting student and fee records.
//         </p>

//       </section>
//     </div>
//   );
// }
