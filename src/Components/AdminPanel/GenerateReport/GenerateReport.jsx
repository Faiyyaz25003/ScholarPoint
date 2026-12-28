"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Users,
  IndianRupee,
  Wallet,
  TrendingUp,
  CalendarCheck,
  UserPlus,
  Download,
  Printer,
  Search,
  FileBarChart,
  CheckCircle2,
  XCircle,
  Clock3,
  AlertCircle,
  Percent,
  RefreshCw,
  FileSpreadsheet,
  ArrowUpRight,
} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const getStudentName = (student) =>
  student?.name ||
  student?.studentName ||
  student?.fullName ||
  "Unnamed Student";
const getStudentClass = (student) =>
  student?.cls ||
  student?.class ||
  student?.standard ||
  student?.className ||
  "—";
const getStudentId = (student) =>
  String(student?._id || student?.id || student?.studentId || "");
const getMonthlyFee = (student) =>
  Number(student?.monthlyFee ?? student?.fee ?? student?.fees ?? 0) || 0;
const getPaymentStudentId = (payment) => {
  const value = payment?.student || payment?.studentId;
  return String(
    typeof value === "object" && value
      ? value._id || value.id || ""
      : value || "",
  );
};
const dateKey = (value) => (value ? String(value).slice(0, 10) : "");
const monthKey = (value) => dateKey(value).slice(0, 7);
const monthName = (key) => {
  const [y, m] = key.split("-").map(Number);
  return new Date(y, m - 1, 1).toLocaleString("en-IN", { month: "short" });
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
const listFrom = (result, key) =>
  Array.isArray(result?.[key])
    ? result[key]
    : Array.isArray(result?.data)
      ? result.data
      : [];

export default function GenerateReport() {
  const [students, setStudents] = useState([]);
  const [payments, setPayments] = useState([]);
  const [attendance, setAttendance] = useState({});
  const [year, setYear] = useState("2026");
  const [month, setMonth] = useState("all");
  const [classFilter, setClassFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const loadData = async () => {
    setLoading(true);
    setError("");
    const token = sessionStorage.getItem("scholarpoint_token");
    try {
      const [studentResult, paymentResult, attendanceResult] =
        await Promise.all([
          getJSON("/api/students", token),
          getJSON("/api/payments", token),
          getJSON("/api/attendance", token).catch(() => ({ attendance: {} })),
        ]);
      setStudents(listFrom(studentResult, "students"));
      setPayments(listFrom(paymentResult, "payments"));
      setAttendance(
        attendanceResult?.attendance ?? attendanceResult?.data ?? {},
      );
      setLoaded(true);
    } catch (err) {
      setError(err.message || "Report data could not be loaded from API.");
      setStudents([]);
      setPayments([]);
      setAttendance({});
      setLoaded(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (sessionStorage.getItem("scholarpoint_admin") !== "true") {
      window.location.href = "/adminlogin";
      return;
    }
    loadData();
    const refresh = () => loadData();
    window.addEventListener("scholarpoint-data-change", refresh);
    return () =>
      window.removeEventListener("scholarpoint-data-change", refresh);
  }, []);

  const activeStudents = useMemo(
    () =>
      students.filter((student) => {
        const status = String(
          student.status || student.studentStatus || "Active",
        ).toLowerCase();

        return (
          student.active !== false &&
          !["left", "inactive", "discontinued"].includes(status)
        );
      }),
    [students],
  );

  const yearOptions = useMemo(() => {
    const values = new Set(["2026", year]);
    [
      ...students.map(
        (student) =>
          student.admissionDate || student.joiningDate || student.createdAt,
      ),
      ...payments.map((payment) => payment.paymentDate || payment.month),
    ].forEach((value) => {
      if (!value) return;
      const parsed = new Date(value);
      if (!Number.isNaN(parsed.getTime()))
        values.add(String(parsed.getFullYear()));
    });
    return [...values].sort((a, b) => Number(b) - Number(a));
  }, [students, payments, year]);

  const classOptions = useMemo(
    () =>
      [
        ...new Set(
          students.map(getStudentClass).filter((item) => item !== "—"),
        ),
      ].sort(),
    [students],
  );

  const visibleStudents = useMemo(() => {
    const term = search.trim().toLowerCase();

    return students.filter((student, index) => {
      const id = getStudentId(student, index);

      const matchesClass =
        classFilter === "all" || getStudentClass(student) === classFilter;

      const matchesSearch =
        !term ||
        getStudentName(student).toLowerCase().includes(term) ||
        id.toLowerCase().includes(term);

      return matchesClass && matchesSearch;
    });
  }, [students, classFilter, search]);

  const report = useMemo(() => {
    const selectedYear = Number(year);
    const selectedMonths =
      month === "all"
        ? Array.from({ length: 12 }, (_, i) => i + 1)
        : [Number(month)];
    let due = 0,
      received = 0,
      cash = 0,
      upi = 0,
      bank = 0;
    let present = 0,
      absent = 0,
      leave = 0,
      attendanceMarked = 0;
    const monthRows = [],
      paymentRows = [],
      classTotals = {};
    const paidStudentIds = new Set();
    const studentById = new Map(
      students.map((student) => [getStudentId(student), student]),
    );

    selectedMonths.forEach((monthNumber) => {
      const key = `${selectedYear}-${String(monthNumber).padStart(2, "0")}`;
      let monthDue = 0,
        monthReceived = 0;
      activeStudents.forEach((student) => {
        const fee = getMonthlyFee(student);
        monthDue += fee;
        const cls = getStudentClass(student);
        classTotals[cls] ||= { due: 0, received: 0 };
        classTotals[cls].due += fee;
      });
      payments
        .filter(
          (payment) => monthKey(payment.month || payment.paymentDate) === key,
        )
        .forEach((payment) => {
          const studentId = getPaymentStudentId(payment);
          const student =
            studentById.get(studentId) ||
            (typeof payment.student === "object" ? payment.student : null);
          const amount = Number(payment.amount || payment.paidAmount || 0);
          if (!Number.isFinite(amount)) return;
          monthReceived += amount;
          received += amount;
          if (studentId) paidStudentIds.add(studentId);
          const mode = String(payment.mode || payment.paymentMode || "Other");
          const lowerMode = mode.toLowerCase();
          if (lowerMode.includes("upi") || lowerMode.includes("google"))
            upi += amount;
          else if (lowerMode.includes("bank") || lowerMode.includes("transfer"))
            bank += amount;
          else if (lowerMode.includes("cash")) cash += amount;
          const cls = getStudentClass(student || {});
          classTotals[cls] ||= { due: 0, received: 0 };
          classTotals[cls].received += amount;
          paymentRows.push({
            month: key,
            id: studentId || "—",
            name: getStudentName(student || {}),
            cls,
            amount,
            mode,
            date: dateKey(payment.paymentDate) || "—",
          });
        });
      due += monthDue;
      monthRows.push({
        month: monthName(key),
        due: monthDue,
        received: monthReceived,
        pending: Math.max(0, monthDue - monthReceived),
      });
    });

    Object.entries(attendance || {})
      .filter(([date]) => {
        const [entryYear, entryMonth] = date.split("-");
        return (
          Number(entryYear) === selectedYear &&
          (month === "all" || Number(entryMonth) === Number(month))
        );
      })
      .forEach(([, records]) =>
        Object.values(records || {}).forEach((value) => {
          const status = String(
            typeof value === "string" ? value : value?.status || "",
          ).toLowerCase();
          if (!status) return;
          attendanceMarked += 1;
          if (status === "present") present += 1;
          else if (status === "absent") absent += 1;
          else if (status === "leave") leave += 1;
        }),
      );

    const admissions = students.filter((student) => {
      const rawDate =
        student.admissionDate || student.joiningDate || student.createdAt;
      if (!rawDate) return false;
      const date = new Date(rawDate);
      return (
        !Number.isNaN(date.getTime()) &&
        date.getFullYear() === selectedYear &&
        (month === "all" || date.getMonth() + 1 === Number(month))
      );
    }).length;
    const left = students.filter((student) =>
      ["left", "inactive", "discontinued"].includes(
        String(student.status || student.studentStatus || "").toLowerCase(),
      ),
    ).length;

    const selectedPaymentRows = payments.filter((payment) => {
      const paymentMonth = monthKey(payment.month || payment.paymentDate);
      return (
        paymentMonth.startsWith(`${selectedYear}-`) &&
        (month === "all" || Number(paymentMonth.slice(5, 7)) === Number(month))
      );
    });
    const studentPaidMap = new Map();
    selectedPaymentRows.forEach((payment) => {
      const id = getPaymentStudentId(payment);
      if (!id) return;
      studentPaidMap.set(
        id,
        (studentPaidMap.get(id) || 0) +
          (Number(payment.amount || payment.paidAmount) || 0),
      );
    });
    const defaulterRows = activeStudents
      .map((student) => {
        const id = getStudentId(student);
        const monthlyFee = getMonthlyFee(student);
        const expected = monthlyFee * selectedMonths.length;
        const paid = studentPaidMap.get(id) || 0;
        return {
          id,
          name: getStudentName(student),
          cls: getStudentClass(student),
          due: expected,
          paid,
          pending: Math.max(0, expected - paid),
        };
      })
      .filter((row) => row.pending > 0)
      .sort((a, b) => b.pending - a.pending);

    return {
      due,
      received,
      pending: Math.max(0, due - received),
      cash,
      upi,
      bank,
      monthRows,
      paymentRows,
      classTotals,
      present,
      absent,
      leave,
      attendanceMarked,
      admissions,
      left,
      activeCount: activeStudents.length,
      paidCount: paidStudentIds.size,
      defaulterRows,
      selectedPaymentCount: selectedPaymentRows.length,
    };
  }, [students, payments, attendance, year, month, activeStudents]);
  const filteredPayments = useMemo(() => {
    const term = search.trim().toLowerCase();

    return report.paymentRows.filter((row) => {
      const matchesClass = classFilter === "all" || row.cls === classFilter;

      const matchesSearch =
        !term ||
        row.name.toLowerCase().includes(term) ||
        row.id.toLowerCase().includes(term);

      return matchesClass && matchesSearch;
    });
  }, [report.paymentRows, classFilter, search]);

  const collectionPercent = report.due
    ? Math.min(100, (report.received / report.due) * 100)
    : 0;

  const maxMonthValue = Math.max(1, ...report.monthRows.map((row) => row.due));

  const downloadCSV = () => {
    const rows = [
      [
        "ScholarPoint Complete Report",
        year,
        month === "all" ? "All Months" : month,
      ],
      [],
      ["Financial Summary", "Amount"],
      ["Total Fee Due", report.due],
      ["Total Received", report.received],
      ["Pending Fees", report.pending],
      ["Cash", report.cash],
      ["UPI", report.upi],
      ["Bank Transfer", report.bank],
      [],
      ["Month", "Fee Due", "Received", "Pending"],
      ...report.monthRows.map((row) => [
        row.month,
        row.due,
        row.received,
        row.pending,
      ]),
      [],
      [
        "Payment Date",
        "Month",
        "Student ID",
        "Student Name",
        "Class",
        "Amount",
        "Mode",
      ],
      ...filteredPayments.map((row) => [
        row.date,
        row.month,
        row.id,
        row.name,
        row.cls,
        row.amount,
        row.mode,
      ]),
      [],
      ["Attendance Summary", "Count"],
      ["Present", report.present],
      ["Absent", report.absent],
      ["Leave", report.leave],
      ["Admissions in Selected Period", report.admissions],
      ["Left Students", report.left],
      [],
      [
        "Fee Follow-up",
        "Student ID",
        "Student Name",
        "Class",
        "Expected",
        "Paid",
        "Pending",
      ],
      ...report.defaulterRows.map((row) => [
        row.id,
        row.name,
        row.cls,
        row.due,
        row.paid,
        row.pending,
      ]),
    ];

    const csv = rows
      .map((row) =>
        row
          .map((cell) => `"${String(cell ?? "").replace(/"/g, '""')}"`)
          .join(","),
      )
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `ScholarPoint-Advanced-Report-${year}-${month}.csv`;
    link.click();

    URL.revokeObjectURL(url);
  };

  const handlePrint = () => window.print();

  if (!loaded) {
    return (
      <div className="min-h-screen bg-slate-50 p-8 text-slate-600">
        Loading report...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100">
      <main className="mx-auto max-w-[1600px] space-y-6 p-4 sm:p-6 lg:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
          <div className="text-xs text-slate-500">
            {loading
              ? "Refreshing report data..."
              : "Report data loaded from API"}
          </div>
          <button
            onClick={loadData}
            disabled={loading}
            className="rounded-lg border border-[#082B4C] px-3 py-2 text-xs font-semibold text-[#082B4C] disabled:opacity-50"
          >
            {loading ? "Loading..." : "Refresh Report"}
          </button>
        </div>
        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
            {error}
          </div>
        )}

        <section className="flex flex-col gap-4 rounded-2xl bg-[#082B4C] p-6 text-white shadow-lg sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#E5A000]">
              <FileBarChart size={18} /> SCHOLARPOINT ADMIN REPORTS
            </div>

            <h1 className="text-2xl font-bold sm:text-3xl">Complete Report</h1>

            <p className="mt-1 text-sm text-blue-100">
              Fees, attendance and admissions overview
            </p>
          </div>

          <div className="flex flex-wrap gap-2 print:hidden">
            <button
              onClick={downloadCSV}
              className="inline-flex items-center gap-2 rounded-lg bg-[#E5A000] px-4 py-2.5 text-sm font-bold text-[#082B4C] hover:bg-amber-400"
            >
              <FileSpreadsheet size={17} /> Export Full Report (CSV)
            </button>

            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-2 rounded-lg border border-white/40 px-4 py-2.5 text-sm font-semibold hover:bg-white/10"
            >
              <Printer size={17} /> Print / Save PDF
            </button>
          </div>
        </section>

        {/* Filters */}
        <section className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm md:flex-row md:items-end print:hidden">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              Academic / Calendar Year
            </label>

            <select
              value={year}
              onChange={(e) => setYear(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#E5A000] md:w-40"
            >
              {yearOptions.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              Month
            </label>

            <select
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#E5A000] md:w-44"
            >
              <option value="all">All Months</option>

              {[
                "January",
                "February",
                "March",
                "April",
                "May",
                "June",
                "July",
                "August",
                "September",
                "October",
                "November",
                "December",
              ].map((name, i) => (
                <option key={i + 1} value={String(i + 1)}>
                  {name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              Class
            </label>

            <select
              value={classFilter}
              onChange={(e) => setClassFilter(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-[#E5A000] md:w-44"
            >
              <option value="all">All Classes</option>

              {classOptions.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div className="relative flex-1">
            <label className="mb-1 block text-xs font-semibold uppercase tracking-wide text-slate-500">
              Search student
            </label>

            <Search
              className="absolute left-3 top-9 text-slate-400"
              size={16}
            />

            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Name or student ID"
              className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm outline-none focus:border-[#E5A000]"
            />
          </div>
        </section>

        {/* Financial Summary */}
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <SummaryCard
            title="Total Fee Due"
            value={money(report.due)}
            icon={<Wallet />}
            detail="For selected period"
          />

          <SummaryCard
            title="Total Collection"
            value={money(report.received)}
            icon={<IndianRupee />}
            detail={`${collectionPercent.toFixed(1)}% collection`}
          />

          <SummaryCard
            title="Pending Fees"
            value={money(report.pending)}
            icon={<TrendingUp />}
            detail="Due less received"
          />

          <SummaryCard
            title="Active Students"
            value={report.activeCount}
            icon={<Users />}
            detail={`${report.left} left / inactive`}
          />
        </section>

        {/* Advanced performance indicators */}
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <InsightCard
            title="Collection Efficiency"
            value={`${collectionPercent.toFixed(1)}%`}
            detail="Received against calculated fee due"
            icon={<Percent />}
            tone="blue"
          />
          <InsightCard
            title="Average Collection"
            value={money(
              report.activeCount ? report.received / report.activeCount : 0,
            )}
            detail="Collection per active student"
            icon={<TrendingUp />}
            tone="green"
          />
          <InsightCard
            title="Students With Payments"
            value={report.paidCount}
            detail={`Across ${report.selectedPaymentCount} payment entries`}
            icon={<CheckCircle2 />}
            tone="gold"
          />
          <InsightCard
            title="Fee Defaulters"
            value={report.defaulterRows.length}
            detail="Students with calculated pending fees"
            icon={<AlertCircle />}
            tone="rose"
          />
        </section>

        {/* Fee Collection */}
        <section className="grid gap-4 lg:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-2">
            <SectionTitle
              title="Fee Collection Overview"
              subtitle="Monthly due, received and pending amount"
            />

            <div className="mt-6 space-y-4">
              {report.monthRows.map((row) => (
                <div
                  key={row.month}
                  className="grid grid-cols-[42px_1fr_105px] items-center gap-3"
                >
                  <span className="text-xs font-semibold text-slate-500">
                    {row.month}
                  </span>

                  <div className="h-5 overflow-hidden rounded-full bg-slate-100">
                    <div className="flex h-full">
                      <div
                        className="h-full bg-emerald-500"
                        style={{
                          width: `${(row.received / maxMonthValue) * 100}%`,
                        }}
                      />

                      <div
                        className="h-full bg-amber-400"
                        style={{
                          width: `${(row.pending / maxMonthValue) * 100}%`,
                        }}
                      />
                    </div>
                  </div>

                  <span className="text-right text-xs font-semibold text-slate-700">
                    {money(row.received)}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-5 flex flex-wrap gap-4 text-xs text-slate-500">
              <Legend color="bg-emerald-500" label="Received" />
              <Legend color="bg-amber-400" label="Pending" />
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <SectionTitle title="Payment Mode" subtitle="Collection split" />

            <div className="mt-6 space-y-5">
              <ModeBar
                label="Cash"
                amount={report.cash}
                total={report.received}
                color="bg-blue-600"
              />

              <ModeBar
                label="UPI"
                amount={report.upi}
                total={report.received}
                color="bg-violet-500"
              />

              <ModeBar
                label="Bank Transfer"
                amount={report.bank}
                total={report.received}
                color="bg-emerald-500"
              />

              <div className="border-t border-slate-100 pt-4">
                <p className="text-xs text-slate-500">
                  Total recorded collection
                </p>

                <p className="mt-1 text-xl font-bold text-[#082B4C]">
                  {money(report.received)}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Attendance Summary */}
        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <SmallStat
            icon={<CheckCircle2 />}
            label="Present"
            value={report.present}
            color="text-emerald-600"
          />

          <SmallStat
            icon={<XCircle />}
            label="Absent"
            value={report.absent}
            color="text-rose-600"
          />

          <SmallStat
            icon={<Clock3 />}
            label="Leave"
            value={report.leave}
            color="text-amber-600"
          />

          <SmallStat
            icon={<CalendarCheck />}
            label="Attendance Entries"
            value={report.attendanceMarked}
            color="text-blue-700"
          />
        </section>

        {/* Admissions and Class-wise Collection */}
        <section className="grid gap-4 lg:grid-cols-2">
          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <SectionTitle
              title="Admissions Summary"
              subtitle={`Admission activity in ${
                month === "all" ? year : `${month}/${year}`
              }`}
            />

            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-blue-50 p-4">
                <UserPlus className="mb-2 text-blue-700" size={22} />

                <p className="text-xs text-slate-500">New Admissions</p>

                <p className="mt-1 text-2xl font-bold text-[#082B4C]">
                  {report.admissions}
                </p>
              </div>

              <div className="rounded-xl bg-amber-50 p-4">
                <Users className="mb-2 text-amber-700" size={22} />

                <p className="text-xs text-slate-500">
                  Left / Inactive Students
                </p>

                <p className="mt-1 text-2xl font-bold text-[#082B4C]">
                  {report.left}
                </p>
              </div>
            </div>

            <p className="mt-4 text-xs text-slate-500">
              Admission count uses the student's admission/joining date when
              that field is available.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <SectionTitle
              title="Class-wise Fee Collection"
              subtitle="Received amount by class"
            />

            <div className="mt-5 space-y-4">
              {Object.entries(report.classTotals).length === 0 && (
                <p className="text-sm text-slate-500">
                  No class-wise fee data available.
                </p>
              )}

              {Object.entries(report.classTotals)
                .sort(([a], [b]) => a.localeCompare(b))
                .map(([className, totals]) => {
                  const percent = totals.due
                    ? Math.min(100, (totals.received / totals.due) * 100)
                    : 0;

                  return (
                    <div key={className}>
                      <div className="mb-1 flex justify-between gap-3 text-xs">
                        <span className="font-semibold text-slate-700">
                          Class {className}
                        </span>

                        <span className="text-slate-500">
                          {money(totals.received)} / {money(totals.due)}
                        </span>
                      </div>

                      <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-[#E5A000]"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        </section>

        {/* Fee defaulters */}
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
            <SectionTitle
              title="Pending Fee Follow-up"
              subtitle={`${report.defaulterRows.length} students have calculated pending fees`}
            />
            <span className="rounded-full bg-rose-50 px-3 py-1 text-xs font-bold text-rose-700">
              {money(
                report.defaulterRows.reduce((sum, row) => sum + row.pending, 0),
              )}{" "}
              outstanding
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3">Student</th>
                  <th className="px-5 py-3">Class</th>
                  <th className="px-5 py-3 text-right">Expected</th>
                  <th className="px-5 py-3 text-right">Paid</th>
                  <th className="px-5 py-3 text-right">Pending</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {report.defaulterRows
                  .filter(
                    (row) => classFilter === "all" || row.cls === classFilter,
                  )
                  .filter(
                    (row) =>
                      !search.trim() ||
                      row.name
                        .toLowerCase()
                        .includes(search.trim().toLowerCase()) ||
                      row.id
                        .toLowerCase()
                        .includes(search.trim().toLowerCase()),
                  )
                  .slice(0, 12)
                  .map((row) => (
                    <tr key={row.id} className="hover:bg-rose-50/40">
                      <td className="px-5 py-3">
                        <p className="font-semibold text-slate-800">
                          {row.name}
                        </p>
                        <p className="text-xs text-slate-400">
                          ID: {row.id || "—"}
                        </p>
                      </td>
                      <td className="px-5 py-3 text-slate-600">{row.cls}</td>
                      <td className="px-5 py-3 text-right text-slate-600">
                        {money(row.due)}
                      </td>
                      <td className="px-5 py-3 text-right text-emerald-700">
                        {money(row.paid)}
                      </td>
                      <td className="px-5 py-3 text-right font-bold text-rose-700">
                        {money(row.pending)}
                      </td>
                    </tr>
                  ))}
                {report.defaulterRows.length === 0 && (
                  <tr>
                    <td
                      colSpan="5"
                      className="px-5 py-8 text-center text-slate-500"
                    >
                      No calculated pending fees for this period.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <p className="px-5 py-3 text-[11px] text-slate-400">
            Showing up to 12 students. Pending is estimated from each active
            student's monthly fee multiplied by the selected months, less
            payments recorded for that student.
          </p>
        </section>

        {/* Payment History */}
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
            <SectionTitle
              title="Student Payment History"
              subtitle={`${filteredPayments.length} payment record(s) in selected period`}
            />

            <button
              onClick={downloadCSV}
              className="print:hidden inline-flex items-center justify-center gap-2 rounded-lg border border-[#082B4C] px-3 py-2 text-xs font-bold text-[#082B4C] hover:bg-blue-50"
            >
              <Download size={15} /> Export Report
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Student</th>
                  <th className="px-5 py-3">Class</th>
                  <th className="px-5 py-3">Month</th>
                  <th className="px-5 py-3">Payment Mode</th>
                  <th className="px-5 py-3 text-right">Amount</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredPayments.map((row, index) => (
                  <tr
                    key={`${row.month}-${row.id}-${index}`}
                    className="hover:bg-slate-50"
                  >
                    <td className="px-5 py-3 text-slate-500">{row.date}</td>

                    <td className="px-5 py-3">
                      <p className="font-semibold text-slate-800">{row.name}</p>

                      <p className="text-xs text-slate-400">ID: {row.id}</p>
                    </td>

                    <td className="px-5 py-3 text-slate-600">{row.cls}</td>

                    <td className="px-5 py-3 text-slate-600">{row.month}</td>

                    <td className="px-5 py-3">
                      <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700">
                        {row.mode}
                      </span>
                    </td>

                    <td className="px-5 py-3 text-right font-bold text-[#082B4C]">
                      {money(row.amount)}
                    </td>
                  </tr>
                ))}

                {filteredPayments.length === 0 && (
                  <tr>
                    <td
                      colSpan="6"
                      className="px-5 py-10 text-center text-slate-500"
                    >
                      No payment records found for this filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <p className="pb-4 text-xs text-slate-500">
          Report source: Live records fetched from ScholarPoint backend APIs.
          Attendance is shown only when the attendance API returns records.
          Confirm totals against your official accounts before final accounting.
        </p>
      </main>

      <style jsx global>{`
        @media print {
          body {
            background: white !important;
          }

          aside,
          nav,
          button,
          input,
          select {
            display: none !important;
          }

          main {
            max-width: none !important;
            padding: 0 !important;
          }

          section,
          .shadow-sm,
          .shadow-lg {
            break-inside: avoid;
            box-shadow: none !important;
          }
        }
      `}</style>
    </div>
  );
}

function InsightCard({ title, value, detail, icon, tone = "blue" }) {
  const tones = {
    blue: "bg-blue-50 text-blue-700",
    green: "bg-emerald-50 text-emerald-700",
    gold: "bg-amber-50 text-amber-700",
    rose: "bg-rose-50 text-rose-700",
  };
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-semibold text-slate-500">{title}</p>
        <span className={`rounded-lg p-2 ${tones[tone]}`}>{icon}</span>
      </div>
      <p className="mt-4 text-2xl font-bold text-[#082B4C]">{value}</p>
      <p className="mt-1 text-xs text-slate-400">{detail}</p>
    </div>
  );
}

function SummaryCard({ title, value, icon, detail }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-slate-500">{title}</p>

        <span className="rounded-lg bg-amber-50 p-2 text-[#B77900]">
          {icon}
        </span>
      </div>

      <p className="mt-4 text-2xl font-bold text-[#082B4C]">{value}</p>
      <p className="mt-1 text-xs text-slate-400">{detail}</p>
    </div>
  );
}

function SectionTitle({ title, subtitle }) {
  return (
    <div>
      <h2 className="text-base font-bold text-[#082B4C]">{title}</h2>
      <p className="mt-1 text-xs text-slate-500">{subtitle}</p>
    </div>
  );
}

function Legend({ color, label }) {
  return (
    <span className="inline-flex items-center gap-2">
      <span className={`h-2.5 w-2.5 rounded-full ${color}`} />
      {label}
    </span>
  );
}

function ModeBar({ label, amount, total, color }) {
  const percent = total ? (amount / total) * 100 : 0;

  return (
    <div>
      <div className="mb-1 flex justify-between text-xs">
        <span className="font-semibold text-slate-600">{label}</span>
        <span className="font-semibold text-slate-800">{money(amount)}</span>
      </div>

      <div className="h-2 overflow-hidden rounded-full bg-slate-100">
        <div
          className={`h-full rounded-full ${color}`}
          style={{ width: `${percent}%` }}
        />
      </div>

      <p className="mt-1 text-right text-[11px] text-slate-400">
        {percent.toFixed(1)}%
      </p>
    </div>
  );
}

function SmallStat({ icon, label, value, color }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <span className={color}>{icon}</span>

      <div>
        <p className="text-xs text-slate-500">{label}</p>
        <p className="text-xl font-bold text-[#082B4C]">{value}</p>
      </div>
    </div>
  );
}
