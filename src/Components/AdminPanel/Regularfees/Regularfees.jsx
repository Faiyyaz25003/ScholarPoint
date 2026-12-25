
"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  FileDown,
  IndianRupee,
  Users,
  Wallet,
  Clock3,
  CreditCard,
  Banknote,
  Smartphone,
  Plus,
  X,
  Save,
} from "lucide-react";

const STUDENTS_KEY = "scholarpoint_students_v1";
const PAYMENTS_KEY = "scholarpoint_payments_v1";

const field =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-[#E5A000] focus:ring-2 focus:ring-[#E5A000]/20";

const inr = (amount) =>
  `₹${Number(amount || 0).toLocaleString("en-IN")}`;

const readStorage = (key, fallback) => {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
};

const getName = (s) =>
  s.name || s.studentName || s.fullName || "Unnamed Student";

const getClass = (s) =>
  s.cls || s.class || s.standard || "-";

const getFee = (s) =>
  Number(s.fee ?? s.monthlyFee ?? s.fees ?? 0);

const getId = (s, i) =>
  String(s.id ?? s.studentId ?? i);

const active = (s) =>
  s.active !== false &&
  String(s.status || s.studentStatus || "").toLowerCase() !== "left";

const dateLabel = (value) =>
  value ? value.split("-").reverse().join("/") : "-";

const monthLabel = (value) => {
  if (!value) return "";

  const [y, m] = value.split("-");

  return new Date(
    Number(y),
    Number(m) - 1,
    1
  ).toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
  });
};

function SummaryCard({
  title,
  value,
  icon: Icon,
  color,
  subtitle,
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500">
            {title}
          </p>

          <h3 className={`mt-2 text-2xl font-extrabold ${color}`}>
            {inr(value)}
          </h3>

          <p className="mt-1 text-xs text-slate-400">
            {subtitle}
          </p>
        </div>

        <div className="rounded-xl bg-slate-100 p-3">
          <Icon size={23} className={color} />
        </div>
      </div>
    </div>
  );
}

export default function RegularFees() {
  const router = useRouter();

  const [authChecked, setAuthChecked] = useState(false);
  const [students, setStudents] = useState([]);
  const [payments, setPayments] = useState({});

  const [feeType, setFeeType] = useState("Monthly");
  const [month, setMonth] = useState("");
  const [year, setYear] = useState("");

  const [query, setQuery] = useState("");
  const [classFilter, setClassFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const [showEntry, setShowEntry] = useState(false);

  const [form, setForm] = useState({
    studentId: "",
    amount: "",
    mode: "Cash",
    date: "",
  });

  const [notice, setNotice] = useState("");

  // Authentication and initial data
  useEffect(() => {
    if (
      sessionStorage.getItem("scholarpoint_admin") !== "true"
    ) {
      router.replace("/adminlogin");
      return;
    }

    const s = readStorage(STUDENTS_KEY, []);
    const p = readStorage(PAYMENTS_KEY, {});

    setStudents(Array.isArray(s) ? s : []);
    setPayments(
      p && typeof p === "object" ? p : {}
    );

    // Current date in Indian timezone
    const dateParts = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(new Date());

    const dateValues = Object.fromEntries(
      dateParts.map((part) => [
        part.type,
        part.value,
      ])
    );

    const currentDate =
      `${dateValues.year}-${dateValues.month}-${dateValues.day}`;

    setMonth(currentDate.slice(0, 7));
    setYear(currentDate.slice(0, 4));

    setForm((v) => ({
      ...v,
      date: currentDate,
    }));

    setAuthChecked(true);
  }, [router]);

  // Refresh shared student and payment data
  useEffect(() => {
    if (!authChecked) return;

    const refresh = () => {
      const s = readStorage(STUDENTS_KEY, []);
      const p = readStorage(PAYMENTS_KEY, {});

      setStudents(Array.isArray(s) ? s : []);
      setPayments(
        p && typeof p === "object" ? p : {}
      );
    };

    window.addEventListener("storage", refresh);

    window.addEventListener(
      "scholarpoint-data-change",
      refresh
    );

    return () => {
      window.removeEventListener("storage", refresh);

      window.removeEventListener(
        "scholarpoint-data-change",
        refresh
      );
    };
  }, [authChecked]);

  // Student records
  const studentRows = useMemo(() => {
    return students
      .filter(active)
      .map((s, i) => ({
        ...s,
        _id: getId(s, i),
        name: getName(s),
        cls: getClass(s),
        fee: getFee(s),
      }));
  }, [students]);

  const selectedYear = year;

  // Monthly payment records
  const monthlyRows = useMemo(() => {
    return studentRows.map((s) => {
      const payment =
        payments[`${month}:${s._id}`] || null;

      return {
        ...s,
        feeType: "Monthly",
        amount: Number(payment?.amount ?? s.fee),
        payment,
        period: month,
      };
    });
  }, [studentRows, payments, month]);

  // Yearly payment records
  const yearlyRows = useMemo(() => {
    return studentRows.map((s) => {
      const payment =
        payments[`YEARLY:${selectedYear}:${s._id}`] || null;

      return {
        ...s,
        feeType: "Yearly",
        amount: Number(
          payment?.amount ??
          s.yearlyFee ??
          s.annualFee ??
          0
        ),
        payment,
        period: selectedYear,
      };
    });
  }, [studentRows, payments, selectedYear]);

  const allRows =
    feeType === "Monthly" ? monthlyRows : yearlyRows;

  // Search and filters
  const visible = allRows.filter((s) => {
    const matchesName = s.name
      .toLowerCase()
      .includes(query.trim().toLowerCase());

    const matchesClass =
      classFilter === "All" || s.cls === classFilter;

    const matchesStatus =
      statusFilter === "All" ||
      (statusFilter === "Paid" && s.payment) ||
      (statusFilter === "Unpaid" && !s.payment);

    return (
      matchesName &&
      matchesClass &&
      matchesStatus
    );
  });

  // Summary calculations
  const paidRows = allRows.filter((s) => s.payment);

  const totalDue = allRows.reduce(
    (sum, s) =>
      sum +
      (s.payment
        ? Number(s.payment.amount ?? s.amount)
        : s.amount),
    0
  );

  const totalReceived = paidRows.reduce(
    (sum, s) =>
      sum + Number(s.payment.amount ?? s.amount),
    0
  );

  const pending = Math.max(
    totalDue - totalReceived,
    0
  );

  const cash = paidRows
    .filter((s) => s.payment.mode === "Cash")
    .reduce(
      (sum, s) =>
        sum + Number(s.payment.amount ?? s.amount),
      0
    );

  const upi = paidRows
    .filter((s) => s.payment.mode === "UPI")
    .reduce(
      (sum, s) =>
        sum + Number(s.payment.amount ?? s.amount),
      0
    );

  const bank = paidRows
    .filter((s) => s.payment.mode === "Bank Transfer")
    .reduce(
      (sum, s) =>
        sum + Number(s.payment.amount ?? s.amount),
      0
    );

  const collection = totalDue
    ? (totalReceived / totalDue) * 100
    : 0;

  const classOptions = [
    ...new Set(
      studentRows.map((s) => s.cls).filter(Boolean)
    ),
  ].sort();

  // Save payment
  const savePayment = (e) => {
    e.preventDefault();

    const student = studentRows.find(
      (s) => s._id === String(form.studentId)
    );

    if (!student) {
      setNotice("Please select a student.");
      return;
    }

    const amount = Number(form.amount);

    if (!Number.isFinite(amount) || amount <= 0) {
      setNotice("Please enter a valid amount.");
      return;
    }

    if (!form.date) {
      setNotice("Please select payment date.");
      return;
    }

    const key =
      feeType === "Monthly"
        ? `${month}:${student._id}`
        : `YEARLY:${selectedYear}:${student._id}`;

    const updated = {
      ...payments,

      [key]: {
        mode: form.mode,
        date: form.date,
        amount,
        feeType: `${feeType} Fees`,
        studentId: student._id,
        studentName: student.name,
        period:
          feeType === "Monthly"
            ? month
            : selectedYear,
      },
    };

    try {
      localStorage.setItem(
        PAYMENTS_KEY,
        JSON.stringify(updated)
      );

      setPayments(updated);

      window.dispatchEvent(
        new Event("scholarpoint-data-change")
      );

      setNotice(
        `${feeType} fee payment saved for ${student.name}.`
      );

      setForm((v) => ({
        ...v,
        studentId: "",
        amount: "",
      }));

      setShowEntry(false);
    } catch {
      setNotice("Unable to save payment. Please try again.");
    }
  };

  // Delete payment
  const deletePayment = (student) => {
    const key =
      feeType === "Monthly"
        ? `${month}:${student._id}`
        : `YEARLY:${selectedYear}:${student._id}`;

    if (
      !payments[key] ||
      !window.confirm(
        `Delete ${feeType.toLowerCase()} fee payment for ${student.name}?`
      )
    ) {
      return;
    }

    const updated = { ...payments };

    delete updated[key];

    localStorage.setItem(
      PAYMENTS_KEY,
      JSON.stringify(updated)
    );

    setPayments(updated);

    window.dispatchEvent(
      new Event("scholarpoint-data-change")
    );

    setNotice("Payment record deleted.");
  };

  // Download CSV
  const generateCSV = () => {
    const data = [
      [
        "Student",
        "Class",
        "Fee Type",
        "Period",
        "Amount",
        "Status",
        "Payment Mode",
        "Payment Date",
      ],

      ...visible.map((s) => [
        s.name,
        s.cls,
        `${feeType} Fees`,
        feeType === "Monthly" ? month : selectedYear,
        s.payment?.amount ?? s.amount,
        s.payment ? "Paid" : "Unpaid",
        s.payment?.mode || "-",
        s.payment?.date || "-",
      ]),
    ];

    const csv = data
      .map((row) =>
        row
          .map((value) =>
            `"${String(value ?? "").replace(/"/g, '""')}"`
          )
          .join(",")
      )
      .join("\n");

    const url = URL.createObjectURL(
      new Blob([csv], {
        type: "text/csv;charset=utf-8",
      })
    );

    const a = document.createElement("a");

    a.href = url;

    a.download =
      `ScholarPoint_${feeType}_Fees_${
        feeType === "Monthly" ? month : selectedYear
      }.csv`;

    a.click();

    URL.revokeObjectURL(url);
  };

  if (!authChecked) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100 text-slate-500">
        Loading Regular Fees...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100">
      <section className="space-y-6 p-4 sm:p-6 lg:p-8">

        {/* Header */}
        <div className="flex flex-col gap-4 rounded-2xl bg-[#082B4C] p-6 text-white sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-extrabold">
              Regular Fees
            </h1>

            <p className="mt-1 text-sm text-blue-100">
              Monthly and yearly fee collection records
            </p>

            <p className="mt-2 text-xs text-blue-200">
              {paidRows.length} of {allRows.length} students paid
            </p>
          </div>

          <div className="flex flex-wrap items-end gap-3">

            <label className="text-sm text-blue-100">
              Fee Type

              <select
                className={`${field} mt-1 min-w-[150px] text-slate-700`}
                value={feeType}
                onChange={(e) => {
                  setFeeType(e.target.value);
                  setNotice("");
                }}
              >
                <option value="Monthly">Monthly Fees</option>
                <option value="Yearly">Yearly Fees</option>
              </select>
            </label>

            {feeType === "Monthly" ? (
              <label className="text-sm text-blue-100">
                Select Month

                <input
                  type="month"
                  className={`${field} mt-1 min-w-[165px] text-slate-700`}
                  value={month}
                  onChange={(e) =>
                    e.target.value && setMonth(e.target.value)
                  }
                />
              </label>
            ) : (
              <label className="text-sm text-blue-100">
                Select Year

                <input
                  type="number"
                  min="2000"
                  max="2100"
                  className={`${field} mt-1 w-28 text-slate-700`}
                  value={selectedYear}
                  onChange={(e) => setYear(e.target.value)}
                />
              </label>
            )}

            <button
              onClick={() => {
                setShowEntry(true);
                setNotice("");
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-[#E5A000] px-4 py-2.5 text-sm font-bold text-[#082B4C] hover:bg-amber-400"
            >
              <Plus size={17} />
              Add Payment
            </button>

            <button
              onClick={generateCSV}
              className="inline-flex items-center gap-2 rounded-xl border border-white/30 px-4 py-2.5 text-sm font-bold text-white hover:bg-white/10"
            >
              <FileDown size={17} />
              Download CSV
            </button>
          </div>
        </div>

        {/* Notification */}
        {notice && (
          <div className="flex items-center justify-between rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800">
            <span>{notice}</span>

            <button onClick={() => setNotice("")}>
              <X size={16} />
            </button>
          </div>
        )}

        {/* Add Payment Form */}
        {showEntry && (
          <form
            onSubmit={savePayment}
            className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-[#082B4C]">
                  Add {feeType} Fee Payment
                </h2>

                <p className="text-xs text-slate-500">
                  This record will be saved in Regular Fees.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowEntry(false)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

              <label className="text-xs font-semibold text-slate-600">
                Student Name

                <select
                  required
                  className={`${field} mt-1`}
                  value={form.studentId}
                  onChange={(e) => {
                    const s = studentRows.find(
                      (x) => x._id === e.target.value
                    );

                    setForm((v) => ({
                      ...v,
                      studentId: e.target.value,
                      amount: s
                        ? String(
                            feeType === "Monthly"
                              ? s.fee
                              : s.yearlyFee ?? s.annualFee ?? ""
                          )
                        : "",
                    }));
                  }}
                >
                  <option value="">Select Student</option>

                  {studentRows.map((s) => (
                    <option key={s._id} value={s._id}>
                      {s.name} — {s.cls}
                    </option>
                  ))}
                </select>
              </label>

              <label className="text-xs font-semibold text-slate-600">
                Amount (₹)

                <input
                  required
                  type="number"
                  min="1"
                  step="0.01"
                  className={`${field} mt-1`}
                  placeholder="Enter amount"
                  value={form.amount}
                  onChange={(e) =>
                    setForm((v) => ({
                      ...v,
                      amount: e.target.value,
                    }))
                  }
                />
              </label>

              <label className="text-xs font-semibold text-slate-600">
                Payment Mode

                <select
                  className={`${field} mt-1`}
                  value={form.mode}
                  onChange={(e) =>
                    setForm((v) => ({
                      ...v,
                      mode: e.target.value,
                    }))
                  }
                >
                  <option>Cash</option>
                  <option>UPI</option>
                  <option>Bank Transfer</option>
                </select>
              </label>

              <label className="text-xs font-semibold text-slate-600">
                Payment Date

                <input
                  required
                  type="date"
                  className={`${field} mt-1`}
                  value={form.date}
                  onChange={(e) =>
                    setForm((v) => ({
                      ...v,
                      date: e.target.value,
                    }))
                  }
                />
              </label>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-lg bg-[#082B4C] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#10436f]"
              >
                <Save size={17} />
                Save Payment
              </button>
            </div>
          </form>
        )}

        {/* Main Summary Cards */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <SummaryCard
            title="Total Fee Due"
            value={totalDue}
            icon={IndianRupee}
            color="text-[#082B4C]"
            subtitle={`${allRows.length} students`}
          />

          <SummaryCard
            title="Total Received"
            value={totalReceived}
            icon={Wallet}
            color="text-emerald-700"
            subtitle={`${paidRows.length} paid records`}
          />

          <SummaryCard
            title="Pending Amount"
            value={pending}
            icon={Clock3}
            color="text-red-600"
            subtitle={`${allRows.length - paidRows.length} unpaid`}
          />

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-sm font-medium text-slate-500">
              Collection
            </p>

            <p className="mt-2 text-2xl font-extrabold text-amber-600">
              {collection.toFixed(1)}%
            </p>

            <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full bg-[#E5A000]"
                style={{
                  width: `${Math.min(collection, 100)}%`,
                }}
              />
            </div>
          </div>
        </div>

        {/* Payment Mode Cards */}
        <div className="grid gap-4 md:grid-cols-3">
          <SummaryCard
            title="Cash Received"
            value={cash}
            icon={Banknote}
            color="text-[#082B4C]"
            subtitle="Cash payments"
          />

          <SummaryCard
            title="UPI Received"
            value={upi}
            icon={Smartphone}
            color="text-emerald-700"
            subtitle="UPI payments"
          />

          <SummaryCard
            title="Bank Transfer"
            value={bank}
            icon={CreditCard}
            color="text-blue-700"
            subtitle="Bank transfer payments"
          />
        </div>

        {/* Fee Records Table */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

          <div className="border-b border-slate-100 p-5">
            <h2 className="text-lg font-bold text-[#082B4C]">
              {feeType} Fee Records
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              {feeType === "Monthly"
                ? monthLabel(month)
                : `Calendar year ${selectedYear}`}
              {" "}· Payment history
            </p>
          </div>

          {/* Filters */}
          <div className="grid gap-3 p-4 md:grid-cols-3">

            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-3 text-slate-400"
              />

              <input
                className={`${field} pl-10`}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search student name"
              />
            </div>

            <select
              className={field}
              value={classFilter}
              onChange={(e) => setClassFilter(e.target.value)}
            >
              <option value="All">All Classes</option>

              {classOptions.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>

            <select
              className={field}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="All">All Students</option>
              <option value="Paid">Paid Students</option>
              <option value="Unpaid">Unpaid Students</option>
            </select>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="border-y bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  {[
                    "Student",
                    "Class",
                    "Fee Type",
                    "Period",
                    "Amount",
                    "Status",
                    "Payment Mode",
                    "Payment Date",
                    "Action",
                  ].map((heading) => (
                    <th
                      key={heading}
                      className="px-4 py-4 font-bold"
                    >
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {visible.map((s) => (
                  <tr
                    key={s._id}
                    className="hover:bg-amber-50/50"
                  >
                    <td className="px-4 py-4 font-semibold text-[#082B4C]">
                      {s.name}
                    </td>

                    <td className="px-4 py-4 text-slate-600">
                      {s.cls}
                    </td>

                    <td className="px-4 py-4">
                      {feeType} Fees
                    </td>

                    <td className="px-4 py-4 text-slate-600">
                      {feeType === "Monthly"
                        ? monthLabel(month)
                        : selectedYear}
                    </td>

                    <td className="px-4 py-4 font-semibold">
                      {inr(s.payment?.amount ?? s.amount)}
                    </td>

                    <td className="px-4 py-4">
                      {s.payment ? (
                        <span className="rounded-full bg-emerald-100 px-3 py-1.5 text-xs font-bold text-emerald-700">
                          Paid
                        </span>
                      ) : (
                        <span className="rounded-full bg-red-100 px-3 py-1.5 text-xs font-bold text-red-700">
                          Unpaid
                        </span>
                      )}
                    </td>

                    <td className="px-4 py-4 text-slate-600">
                      {s.payment?.mode || "-"}
                    </td>

                    <td className="px-4 py-4 text-slate-600">
                      {dateLabel(s.payment?.date)}
                    </td>

                    <td className="px-4 py-4">
                      {s.payment ? (
                        <button
                          onClick={() => deletePayment(s)}
                          className="rounded-lg px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                        >
                          Delete
                        </button>
                      ) : (
                        <span className="text-xs text-slate-400">
                          —
                        </span>
                      )}
                    </td>
                  </tr>
                ))}

                {!visible.length && (
                  <tr>
                    <td
                      colSpan="9"
                      className="px-4 py-10 text-center text-slate-500"
                    >
                      No student records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Table Footer */}
          <div className="grid gap-4 border-t bg-slate-50 p-5 sm:grid-cols-3">
            <div>
              <p className="text-xs text-slate-500">
                Total Students
              </p>

              <p className="mt-1 text-xl font-extrabold text-[#082B4C]">
                {allRows.length}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500">
                Paid Students
              </p>

              <p className="mt-1 text-xl font-extrabold text-emerald-700">
                {paidRows.length}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500">
                Unpaid Students
              </p>

              <p className="mt-1 text-xl font-extrabold text-red-600">
                {allRows.length - paidRows.length}
              </p>
            </div>
          </div>
        </div>

        {/* Fee Collection and Payment Distribution */}
        <div className="grid gap-6 xl:grid-cols-2">

          {/* Fee Collection Overview */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-lg font-bold text-[#082B4C]">
              Fee Collection Overview
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Received vs pending for selected fee type
            </p>

            <div className="mt-5 space-y-5">

              <div>
                <div className="mb-2 flex justify-between text-sm">
                  <span className="font-semibold text-slate-600">
                    Received
                  </span>

                  <b className="text-emerald-700">
                    {inr(totalReceived)}
                  </b>
                </div>

                <div className="h-4 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full bg-emerald-500"
                    style={{
                      width: `${Math.min(collection, 100)}%`,
                    }}
                  />
                </div>
              </div>

              <div>
                <div className="mb-2 flex justify-between text-sm">
                  <span className="font-semibold text-slate-600">
                    Pending
                  </span>

                  <b className="text-red-600">
                    {inr(pending)}
                  </b>
                </div>

                <div className="h-4 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full bg-red-400"
                    style={{
                      width: `${
                        totalDue
                          ? Math.min(
                              (pending / totalDue) * 100,
                              100
                            )
                          : 0
                      }%`,
                    }}
                  />
                </div>
              </div>

            </div>
          </div>

          {/* Payment Mode Distribution */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-lg font-bold text-[#082B4C]">
              Payment Mode Distribution
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Collection breakup by payment method
            </p>

            <div className="mt-5 space-y-5">
              {[
                {
                  label: "Cash",
                  value: cash,
                  icon: Banknote,
                },
                {
                  label: "UPI",
                  value: upi,
                  icon: Smartphone,
                },
                {
                  label: "Bank Transfer",
                  value: bank,
                  icon: CreditCard,
                },
              ].map((item) => {
                const Icon = item.icon;

                const pct = totalReceived
                  ? (item.value / totalReceived) * 100
                  : 0;

                return (
                  <div key={item.label}>
                    <div className="mb-2 flex justify-between text-sm">
                      <span className="flex items-center gap-2 font-semibold text-slate-700">
                        <Icon size={16} />
                        {item.label}
                      </span>

                      <b>
                        {inr(item.value)}

                        <span className="ml-1 text-xs font-normal text-slate-400">
                          {pct.toFixed(1)}%
                        </span>
                      </b>
                    </div>

                    <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                      <div
                        className="h-full bg-[#082B4C]"
                        style={{
                          width: `${pct}%`,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <p className="text-xs text-slate-400">
          Monthly payments use the existing YYYY-MM:studentId
          records. Yearly payments are stored separately under
          YEARLY:YYYY:studentId, so they do not overwrite monthly
          payments.
        </p>

      </section>
    </div>
  );
}
