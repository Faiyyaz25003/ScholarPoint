"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { FileDown, Plus, RefreshCw, Save, Search, X } from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from "recharts";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const MONTHS = [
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
];

const field =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-[#E5A000] focus:ring-2 focus:ring-[#E5A000]/20";
const card = "rounded-2xl border border-slate-200 bg-white shadow-sm";

// ================= HELPERS =================

const apiRequest = async (endpoint, options = {}) => {
  const response = await fetch(`${API_URL}${endpoint}`, {
    cache: "no-store",
    ...options,
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
  });

  let data;
  try {
    data = await response.json();
  } catch {
    throw new Error("Server returned an invalid response.");
  }

  if (!response.ok || data?.success === false) {
    throw new Error(data?.message || `Request failed (${response.status}).`);
  }
  return data;
};

const inr = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;
const roundMoney = (n) =>
  Math.round((Number(n || 0) + Number.EPSILON) * 100) / 100;
const sum = (list, pick) =>
  roundMoney(list.reduce((total, item) => total + Number(pick(item) || 0), 0));

const todayIST = () =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

const isMonthKey = (v) => /^\d{4}-(0[1-9]|1[0-2])$/.test(v);

const nextMonth = (value) => {
  const [y, m] = value.split("-").map(Number);
  return m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, "0")}`;
};

const dateLabel = (v) =>
  v ? String(v).slice(0, 10).split("-").reverse().join("/") : "-";

const getStudentId = (s) => String(s._id || s.id || s.studentId || "");
const getPaymentStudentId = (p) =>
  String(p.student?._id || p.student || p.studentId || "");
const isActive = (s) =>
  s.active !== false &&
  String(s.status || s.studentStatus || "").toLowerCase() !== "left";

// Student ka fee plan: "monthly", "yearly" ya "unknown"
const getPlan = (s) => {
  const text = String(
    s.feeType || s.feesType || s.feePlan || s.paymentType || "",
  ).toLowerCase();

  if (text.includes("month")) return "monthly";
  if (text.includes("year") || text.includes("annual")) return "yearly";

  // Plan field na ho to fee amount se pata lagao
  const monthly = Number(s.monthlyFee || 0);
  const yearly = Number(s.yearlyFee || s.annualFee || 0);
  if (monthly > 0 && yearly <= 0) return "monthly";
  if (yearly > 0 && monthly <= 0) return "yearly";
  return "unknown";
};

// Ek student ka month-wise hisaab (Regular Fees jaisa carry forward)
const buildLedger = (student, payments, year, lastIndex, currentMonth) => {
  const own = payments.filter(
    (p) =>
      getPaymentStudentId(p) === student.id &&
      p.feeType === "Monthly" &&
      isMonthKey(String(p.month || "")),
  );

  const joined = String(
    student.joinDate || student.admissionDate || student.createdAt || "",
  ).slice(0, 7);
  const start = isMonthKey(joined)
    ? joined
    : own.map((p) => p.month).sort()[0] || currentMonth;

  const paidIn = (key) =>
    sum(
      own.filter((p) => p.month === key),
      (p) => p.amount,
    );

  // Pichhle saalon ka balance (+ baaki, - advance)
  let balance = 0;
  for (let m = start; m < `${year}-01`; m = nextMonth(m)) {
    balance = roundMoney(balance + student.fee - paidIn(m));
  }

  return MONTHS.slice(0, lastIndex + 1).map((_, i) => {
    const key = `${year}-${String(i + 1).padStart(2, "0")}`;
    const list = own.filter((p) => p.month === key);
    const paid = sum(list, (p) => p.amount);
    const joinedByNow = start <= key;
    const opening = joinedByNow ? balance : 0;
    const fee = joinedByNow ? student.fee : 0;
    const closing = roundMoney(opening + fee - paid);
    if (joinedByNow) balance = closing;

    return {
      key,
      joined: joinedByNow,
      opening,
      fee,
      paid,
      payments: list,
      payable: joinedByNow ? fee : 0,
      pending: joinedByNow ? Math.max(0, roundMoney(fee - paid)) : 0,
      prepaid: joinedByNow ? Math.max(0, roundMoney(paid - fee)) : 0,
    };
  });
};

function Stat({ title, value, note, color = "text-[#082B4C]" }) {
  return (
    <div className={`${card} p-5`}>
      <p className="text-sm font-medium text-slate-500">{title}</p>
      <p className={`mt-2 text-2xl font-extrabold ${color}`}>{value}</p>
      <p className="mt-1 text-xs text-slate-400">{note}</p>
    </div>
  );
}

// ================= PAGE =================

export default function MonthlyFees() {
  const router = useRouter();

  const [today, setToday] = useState("");
  const [students, setStudents] = useState([]);
  const [payments, setPayments] = useState([]);
  const [year, setYear] = useState("");
  const [selected, setSelected] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All");
  const [form, setForm] = useState(null); // null = form band

  useEffect(() => {
    if (sessionStorage.getItem("scholarpoint_admin") !== "true") {
      router.replace("/adminlogin");
      return;
    }
    const date = todayIST();
    setToday(date);
    setYear(date.slice(0, 4));
    setSelected(Number(date.slice(5, 7)) - 1);
  }, [router]);

  const fetchData = useCallback(async () => {
    try {
      const [s, p] = await Promise.all([
        apiRequest("/students"),
        apiRequest("/payments"),
      ]);
      setStudents(Array.isArray(s.students) ? s.students : []);
      setPayments(Array.isArray(p.payments) ? p.payments : []);
    } catch (error) {
      setNotice(error.message || "Unable to load data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!today) return;
    fetchData();
    window.addEventListener("scholarpoint-data-change", fetchData);
    return () =>
      window.removeEventListener("scholarpoint-data-change", fetchData);
  }, [today, fetchData]);

  const currentMonth = today.slice(0, 7);
  const currentYear = Number(today.slice(0, 4));
  // Current year mein aane wale months ko pending nahi ginte
  const lastIndex =
    Number(year) === currentYear ? Number(today.slice(5, 7)) - 1 : 11;

  const { monthlyStudents, unknownCount } = useMemo(() => {
    const list = students.filter(isActive).map((s) => ({
      ...s,
      id: getStudentId(s),
      name: s.name || s.studentName || s.fullName || "Unnamed Student",
      cls: s.cls || s.class || s.standard || "-",
      fee: Number(s.monthlyFee || s.fee || s.fees || 0),
      plan: getPlan(s),
    }));
    return {
      monthlyStudents: list.filter(
        (s) => s.id && s.plan === "monthly" && s.fee > 0,
      ),
      unknownCount: list.filter((s) => s.plan === "unknown").length,
    };
  }, [students]);

  const ledgers = useMemo(() => {
    if (!year) return [];
    return monthlyStudents.map((student) => ({
      student,
      months: buildLedger(student, payments, year, lastIndex, currentMonth),
    }));
  }, [monthlyStudents, payments, year, lastIndex, currentMonth]);

  const data = useMemo(() => {
    return MONTHS.slice(0, lastIndex + 1).map((month, i) => {
      const rows = ledgers.map((l) => l.months[i]).filter(Boolean);
      const list = rows.flatMap((r) => r.payments);
      const byMode = (...modes) =>
        sum(
          list.filter((p) => modes.includes(p.mode)),
          (p) => p.amount,
        );
      const paid = sum(rows, (r) => r.paid);
      const payable = sum(rows, (r) => r.payable);

      return {
        month,
        short: month.slice(0, 3),
        cash: byMode("Cash"),
        upi: byMode("UPI", "Google Pay"),
        bank: byMode("Bank Transfer"),
        paid,
        pending: sum(rows, (r) => r.pending),
        percent: payable ? Math.min(100, (paid / payable) * 100) : 0,
      };
    });
  }, [ledgers, lastIndex]);

  // KPI cards always show only the selected month, not the whole year.
  const totals = useMemo(() => {
    const monthData = data[selected] || {};
    const prepaid = sum(ledgers, (l) => l.months[selected]?.prepaid);
    const paid = Number(monthData.paid || 0);
    const pending = Number(monthData.pending || 0);
    return {
      paid,
      pending,
      cash: Number(monthData.cash || 0),
      upi: Number(monthData.upi || 0),
      bank: Number(monthData.bank || 0),
      prepaid,
      percent: paid + pending ? (paid / (paid + pending)) * 100 : 0,
    };
  }, [data, ledgers, selected]);

  // Previous calendar month summary (including previous year's December for January).
  const previousTotals = useMemo(() => {
    if (!year) return null;
    const previousYear = selected === 0 ? Number(year) - 1 : Number(year);
    const previousIndex = selected === 0 ? 11 : selected - 1;
    const previousKey = `${previousYear}-${String(previousIndex + 1).padStart(2, "0")}`;
    const previousRows = monthlyStudents.map((student) => {
      const months = selected === 0
        ? buildLedger(student, payments, String(previousYear), 11, previousKey)
        : ledgers.find((l) => l.student.id === student.id)?.months || [];
      return months[previousIndex];
    }).filter(Boolean);
    const previousPayments = previousRows.flatMap((r) => r.payments || []);
    const paid = sum(previousRows, (r) => r.paid);
    const pending = sum(previousRows, (r) => r.pending);
    return {
      month: `${MONTHS[previousIndex]} ${previousYear}`,
      paid,
      pending,
      cash: sum(previousPayments.filter((p) => p.mode === "Cash"), (p) => p.amount),
      upi: sum(previousPayments.filter((p) => ["UPI", "Google Pay"].includes(p.mode)), (p) => p.amount),
      bank: sum(previousPayments.filter((p) => p.mode === "Bank Transfer"), (p) => p.amount),
    };
  }, [year, selected, monthlyStudents, payments, ledgers]);

  const rows = ledgers
    .map(({ student, months }) => {
      const m = months[selected];
      if (!m || (!m.joined && !m.paid)) return null;
      const state =
        m.joined && m.pending <= 0 ? "Paid" : m.paid > 0 ? "Partial" : "Unpaid";
      return { ...student, ...m, id: student.id, state };
    })
    .filter(Boolean);

  const visible = rows.filter(
    (r) =>
      r.name.toLowerCase().includes(query.trim().toLowerCase()) &&
      (status === "All" || r.state === status),
  );

  const changeYear = (value) => {
    setYear(value);
    setSelected(
      Number(value) === currentYear ? Number(today.slice(5, 7)) - 1 : 11,
    );
    setForm(null);
  };

  const openForm = (row) => {
    setNotice("");
    setForm({
      studentId: row?.id || "",
      amount: row ? String(row.pending || row.fee) : "",
      mode: "Cash",
      date: today,
    });
  };

  const goPreviousMonth = () => {
    if (selected > 0) {
      setSelected(selected - 1);
    } else {
      const previousYear = String(Number(year) - 1);
      if (Number(previousYear) >= currentYear - 2) {
        setYear(previousYear);
        setSelected(11);
      }
    }
    setForm(null);
  };

  const goCurrentMonth = () => {
    setYear(String(currentYear));
    setSelected(Number(today.slice(5, 7)) - 1);
    setForm(null);
  };

  const selectedMonthLabel = `${MONTHS[selected]} ${year}`;
  const selectedKey = `${year}-${String(selected + 1).padStart(2, "0")}`;

  const savePayment = async (e) => {
    e.preventDefault();
    const amount = Number(form.amount);
    if (!form.studentId || !(amount > 0) || !form.date) {
      setNotice("Student, amount aur date sahi se bharein.");
      return;
    }
    try {
      setSaving(true);
      const result = await apiRequest("/payments", {
        method: "POST",
        body: JSON.stringify({
          studentId: form.studentId,
          amount,
          mode: form.mode,
          paymentDate: form.date,
          feeType: "Monthly",
          month: selectedKey,
          note: "",
        }),
      });
      setForm(null);
      setNotice(result.message || "Payment saved.");
      await fetchData();
    } catch (error) {
      setNotice(error.message || "Unable to save payment.");
    } finally {
      setSaving(false);
    }
  };

  const deletePayments = async (row) => {
    const ok = window.confirm(
      `Delete all ${MONTHS[selected]} ${year} payments for ${row.name}?`,
    );
    if (!ok) return;
    try {
      setSaving(true);
      await Promise.all(
        row.payments.map((p) =>
          apiRequest(`/payments/${p._id}`, { method: "DELETE" }),
        ),
      );
      setNotice("Payment records deleted.");
    } catch (error) {
      setNotice(error.message || "Unable to delete payments.");
    } finally {
      await fetchData();
      setSaving(false);
    }
  };

  const generatePDF = async () => {
    try {
      const { default: jsPDF } = await import("jspdf");
      const { default: autoTable } = await import("jspdf-autotable");
      const doc = new jsPDF();
      // jsPDF ke default font mein ₹ nahi hota
      const rs = (n) => `Rs. ${Number(n || 0).toLocaleString("en-IN")}`;
      const head = { fillColor: [8, 43, 76] };

      doc.setFontSize(16);
      doc.text(`Scholar Point - Monthly Fees ${selectedMonthLabel}`, 14, 16);
      doc.setFontSize(10);
      doc.text(
        `Received: ${rs(totals.paid)}   Pending: ${rs(totals.pending)}`,
        14,
        24,
      );

      autoTable(doc, {
        startY: 30,
        headStyles: head,
        head: [["Month", "Cash", "UPI", "Bank", "Received", "Pending"]],
        body: data.map((d) => [
          d.month,
          ...[d.cash, d.upi, d.bank, d.paid, d.pending].map(rs),
        ]),
      });
      autoTable(doc, {
        startY: doc.lastAutoTable.finalY + 10,
        headStyles: head,
        head: [["Student", "Class", "Fee", "Received", "Pending", "Status"]],
        body: rows.map((r) => [
          r.name,
          r.cls,
          rs(r.fee),
          rs(r.paid),
          rs(r.pending),
          r.state,
        ]),
        didDrawPage: () =>
          doc.text(
            `Student status: ${MONTHS[selected]} ${year}`,
            14,
            doc.internal.pageSize.getHeight() - 8,
          ),
      });
      doc.save(`ScholarPoint_Monthly_Fees_${year}_${String(selected + 1).padStart(2, "0")}.pdf`);
    } catch (error) {
      console.error(error);
      setNotice("PDF nahi bana. jspdf aur jspdf-autotable check karein.");
    }
  };

  if (!today || loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100 text-slate-500">
        Loading Monthly Fees...
      </div>
    );
  }

  const badge = {
    Paid: "bg-emerald-100 text-emerald-700",
    Partial: "bg-amber-100 text-amber-700",
    Unpaid: "bg-red-100 text-red-700",
  };
  const button =
    "inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold";

  return (
    <div className="min-h-screen bg-slate-100">
      <section className="space-y-6 p-4 sm:p-6 lg:p-8">
        <div className="flex flex-col gap-4 rounded-2xl bg-[#082B4C] p-6 text-white lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-2xl font-extrabold">Monthly Fees</h1>
            <p className="mt-1 text-sm text-blue-100">
              {monthlyStudents.length} monthly plan students
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <select
              aria-label="Year"
              className={`${field} !w-28`}
              value={year}
              onChange={(e) => changeYear(e.target.value)}
            >
              {[0, 1, 2].map((n) => (
                <option key={n}>{currentYear - n}</option>
              ))}
            </select>
            <select
              aria-label="Month"
              className={`${field} !w-40`}
              value={selected}
              onChange={(e) => {
                setSelected(Number(e.target.value));
                setForm(null);
              }}
            >
              {data.map((d, i) => (
                <option key={d.month} value={i}>
                  {d.month}
                </option>
              ))}
            </select>
            <button
              onClick={goPreviousMonth}
              disabled={Number(year) <= currentYear - 2 && selected === 0}
              className={`${button} border border-white/30 disabled:opacity-40`}
            >
              Previous Month
            </button>
            <button
              onClick={goCurrentMonth}
              className={`${button} border border-white/30`}
            >
              Current Month
            </button>
            <button
              onClick={() => openForm()}
              className={`${button} bg-[#E5A000] text-[#082B4C]`}
            >
              <Plus size={17} /> Add Payment
            </button>
            <button
              onClick={fetchData}
              className={`${button} border border-white/30`}
            >
              <RefreshCw size={17} /> Refresh
            </button>
            <button
              onClick={generatePDF}
              className={`${button} border border-white/30`}
            >
              <FileDown size={17} /> PDF
            </button>
          </div>
        </div>

        {notice && (
          <div className="flex items-center justify-between rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800">
            {notice}
            <button aria-label="Close" onClick={() => setNotice("")}>
              <X size={16} />
            </button>
          </div>
        )}

        {unknownCount > 0 && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            {unknownCount} students ka fee plan clear nahi hai, isliye wo yahan
            nahi dikh rahe. Student record mein fee type set karein.
          </div>
        )}

        {form && (
          <form onSubmit={savePayment} className={`${card} space-y-4 p-5`}>
            <h2 className="font-bold text-[#082B4C]">
              Add payment for {MONTHS[selected]} {year}
            </h2>
            <div className="grid gap-3 md:grid-cols-4">
              <select
                required
                aria-label="Student"
                className={field}
                value={form.studentId}
                onChange={(e) => {
                  const r = rows.find((x) => x.id === e.target.value);
                  setForm({
                    ...form,
                    studentId: e.target.value,
                    amount: r ? String(r.pending || r.fee) : "",
                  });
                }}
              >
                <option value="">Select Student</option>
                {rows.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name} ({r.cls})
                  </option>
                ))}
              </select>
              <input
                required
                aria-label="Amount"
                type="number"
                min="1"
                step="0.01"
                placeholder="Amount (₹)"
                className={field}
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
              />
              <select
                aria-label="Payment mode"
                className={field}
                value={form.mode}
                onChange={(e) => setForm({ ...form, mode: e.target.value })}
              >
                <option>Cash</option>
                <option>UPI</option>
                <option>Google Pay</option>
                <option>Bank Transfer</option>
              </select>
              <input
                required
                aria-label="Payment date"
                type="date"
                className={field}
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
              />
            </div>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setForm(null)}
                className={`${button} text-slate-600`}
              >
                Cancel
              </button>
              <button
                disabled={saving}
                className={`${button} bg-[#082B4C] text-white disabled:opacity-50`}
              >
                <Save size={17} /> {saving ? "Saving..." : "Save Payment"}
              </button>
            </div>
          </form>
        )}

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <Stat
            title="Total Received"
            value={inr(totals.paid)}
            note={selectedMonthLabel}
            color="text-emerald-700"
          />
          <Stat
            title="Pending"
            value={inr(totals.pending)}
            note={`${selectedMonthLabel} ka balance`}
            color="text-red-600"
          />
          <Stat
            title="Prepaid"
            value={inr(totals.prepaid)}
            note={`${selectedMonthLabel} ka advance`}
          />
          <Stat
            title="Collection"
            value={`${totals.percent.toFixed(1)}%`}
            note={`${selectedMonthLabel} collection rate`}
            color="text-amber-600"
          />
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <Stat title="Cash" value={inr(totals.cash)} note={selectedMonthLabel} />
          <Stat title="UPI" value={inr(totals.upi)} note="Google Pay shamil" />
          <Stat
            title="Bank Transfer"
            value={inr(totals.bank)}
            note={selectedMonthLabel}
          />
        </div>

        <div className={`${card} p-5`}>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-bold text-[#082B4C]">Previous Month Summary</h2>
            <span className="text-xs font-semibold text-slate-500">{previousTotals?.month}</span>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {[
              ["Received", previousTotals?.paid],
              ["Pending", previousTotals?.pending],
              ["Cash", previousTotals?.cash],
              ["UPI", previousTotals?.upi],
              ["Bank Transfer", previousTotals?.bank],
            ].map(([label, value]) => (
              <div key={label} className="rounded-xl bg-slate-50 p-3">
                <p className="text-xs font-medium text-slate-500">{label}</p>
                <p className="mt-1 font-bold text-[#082B4C]">{inr(value)}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Selected month ke students */}
        <div className={`${card} overflow-hidden`}>
          <div className="grid gap-3 p-5 md:grid-cols-3 md:items-center">
            <h2 className="text-lg font-bold text-[#082B4C]">
              Students: {MONTHS[selected]} {year}
            </h2>
            <div className="relative">
              <Search
                size={17}
                className="absolute left-3 top-3 text-slate-400"
              />
              <input
                className={`${field} pl-10`}
                placeholder="Search student name"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </div>
            <select
              aria-label="Status"
              className={field}
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="All">All Students</option>
              <option>Paid</option>
              <option>Partial</option>
              <option>Unpaid</option>
            </select>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-sm">
              <thead className="border-y bg-slate-50 text-slate-500">
                <tr>
                  {[
                    "Student",
                    "Class",
                    "Monthly Fee",
                    "Payable",
                    "Received",
                    "Pending",
                    "Status",
                    "Last Paid",
                    "Action",
                  ].map((h) => (
                    <th key={h} className="px-4 py-3">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visible.map((r) => (
                  <tr key={r.id} className="hover:bg-amber-50/50">
                    <td className="px-4 py-3 font-semibold text-[#082B4C]">
                      {r.name}
                    </td>
                    <td className="px-4 py-3">{r.cls}</td>
                    <td className="px-4 py-3">{inr(r.fee)}</td>
                    <td className="px-4 py-3">{inr(r.payable)}</td>
                    <td className="px-4 py-3 text-emerald-700">
                      {inr(r.paid)}
                    </td>
                    <td className="px-4 py-3 text-red-600">{inr(r.pending)}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold ${badge[r.state]}`}
                      >
                        {r.state}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      {dateLabel(
                        r.payments
                          .map((p) => p.paymentDate)
                          .sort()
                          .pop(),
                      )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-xs font-semibold">
                      {r.pending > 0 && (
                        <button
                          onClick={() => openForm(r)}
                          className="mr-3 text-[#082B4C]"
                        >
                          Add Payment
                        </button>
                      )}
                      {r.payments.length > 0 && (
                        <button
                          disabled={saving}
                          onClick={() => deletePayments(r)}
                          className="text-red-600"
                        >
                          Delete
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                {!visible.length && (
                  <tr>
                    <td
                      colSpan={9}
                      className="px-4 py-10 text-center text-slate-500"
                    >
                      No monthly fee students found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Month-wise record */}
        <div className={`${card} overflow-x-auto`}>
          <table className="w-full min-w-[800px] text-left text-sm">
            <thead className="border-b bg-slate-50 text-slate-500">
              <tr>
                {[
                  "Month",
                  "Cash",
                  "UPI",
                  "Bank",
                  "Received",
                  "Pending",
                  "Collected",
                ].map((h) => (
                  <th key={h} className="px-4 py-3">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.map((d, i) => (
                <tr
                  key={d.month}
                  onClick={() => {
                    setSelected(i);
                    setForm(null);
                  }}
                  className={`cursor-pointer ${i === selected ? "bg-amber-50" : "hover:bg-amber-50/50"}`}
                >
                  <td className="px-4 py-3 font-semibold text-[#082B4C]">
                    {d.month}
                  </td>
                  <td className="px-4 py-3">{inr(d.cash)}</td>
                  <td className="px-4 py-3">{inr(d.upi)}</td>
                  <td className="px-4 py-3">{inr(d.bank)}</td>
                  <td className="px-4 py-3 text-emerald-700">{inr(d.paid)}</td>
                  <td className="px-4 py-3 text-red-600">{inr(d.pending)}</td>
                  <td className="px-4 py-3">{d.percent.toFixed(1)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className={`${card} p-5`}>
          <h2 className="mb-4 text-lg font-bold text-[#082B4C]">
            Received vs pending
          </h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="short" fontSize={12} />
                <YAxis fontSize={12} width={70} tickFormatter={inr} />
                <Tooltip formatter={inr} />
                <Legend />
                <Bar dataKey="paid" name="Received" fill="#082B4C" />
                <Bar dataKey="pending" name="Pending" fill="#DC6666" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>
    </div>
  );
}


// "use client";

// import { useCallback, useEffect, useMemo, useState } from "react";
// import { useRouter } from "next/navigation";
// import { FileDown, Plus, RefreshCw, Save, Search, X } from "lucide-react";
// import {
//   ResponsiveContainer,
//   BarChart,
//   Bar,
//   XAxis,
//   YAxis,
//   Tooltip,
//   CartesianGrid,
//   Legend,
// } from "recharts";

// const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

// const MONTHS = [
//   "January",
//   "February",
//   "March",
//   "April",
//   "May",
//   "June",
//   "July",
//   "August",
//   "September",
//   "October",
//   "November",
//   "December",
// ];

// const field =
//   "w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-[#E5A000] focus:ring-2 focus:ring-[#E5A000]/20";
// const card = "rounded-2xl border border-slate-200 bg-white shadow-sm";

// // ================= HELPERS =================

// const apiRequest = async (endpoint, options = {}) => {
//   const response = await fetch(`${API_URL}${endpoint}`, {
//     cache: "no-store",
//     ...options,
//     headers: { "Content-Type": "application/json", ...(options.headers || {}) },
//   });

//   let data;
//   try {
//     data = await response.json();
//   } catch {
//     throw new Error("Server returned an invalid response.");
//   }

//   if (!response.ok || data?.success === false) {
//     throw new Error(data?.message || `Request failed (${response.status}).`);
//   }
//   return data;
// };

// const inr = (n) => `₹${Number(n || 0).toLocaleString("en-IN")}`;
// const roundMoney = (n) =>
//   Math.round((Number(n || 0) + Number.EPSILON) * 100) / 100;
// const sum = (list, pick) =>
//   roundMoney(list.reduce((total, item) => total + Number(pick(item) || 0), 0));

// const todayIST = () =>
//   new Intl.DateTimeFormat("en-CA", {
//     timeZone: "Asia/Kolkata",
//     year: "numeric",
//     month: "2-digit",
//     day: "2-digit",
//   }).format(new Date());

// const isMonthKey = (v) => /^\d{4}-(0[1-9]|1[0-2])$/.test(v);

// const nextMonth = (value) => {
//   const [y, m] = value.split("-").map(Number);
//   return m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, "0")}`;
// };

// const dateLabel = (v) =>
//   v ? String(v).slice(0, 10).split("-").reverse().join("/") : "-";

// const getStudentId = (s) => String(s._id || s.id || s.studentId || "");
// const getPaymentStudentId = (p) =>
//   String(p.student?._id || p.student || p.studentId || "");
// const isActive = (s) =>
//   s.active !== false &&
//   String(s.status || s.studentStatus || "").toLowerCase() !== "left";

// // Student ka fee plan: "monthly", "yearly" ya "unknown"
// const getPlan = (s) => {
//   const text = String(
//     s.feeType || s.feesType || s.feePlan || s.paymentType || "",
//   ).toLowerCase();

//   if (text.includes("month")) return "monthly";
//   if (text.includes("year") || text.includes("annual")) return "yearly";

//   // Plan field na ho to fee amount se pata lagao
//   const monthly = Number(s.monthlyFee || 0);
//   const yearly = Number(s.yearlyFee || s.annualFee || 0);
//   if (monthly > 0 && yearly <= 0) return "monthly";
//   if (yearly > 0 && monthly <= 0) return "yearly";
//   return "unknown";
// };

// // Ek student ka month-wise hisaab (Regular Fees jaisa carry forward)
// const buildLedger = (student, payments, year, lastIndex, currentMonth) => {
//   const own = payments.filter(
//     (p) =>
//       getPaymentStudentId(p) === student.id &&
//       p.feeType === "Monthly" &&
//       isMonthKey(String(p.month || "")),
//   );

//   const joined = String(
//     student.joinDate || student.admissionDate || student.createdAt || "",
//   ).slice(0, 7);
//   const start = isMonthKey(joined)
//     ? joined
//     : own.map((p) => p.month).sort()[0] || currentMonth;

//   const paidIn = (key) =>
//     sum(
//       own.filter((p) => p.month === key),
//       (p) => p.amount,
//     );

//   // Pichhle saalon ka balance (+ baaki, - advance)
//   let balance = 0;
//   for (let m = start; m < `${year}-01`; m = nextMonth(m)) {
//     balance = roundMoney(balance + student.fee - paidIn(m));
//   }

//   return MONTHS.slice(0, lastIndex + 1).map((_, i) => {
//     const key = `${year}-${String(i + 1).padStart(2, "0")}`;
//     const list = own.filter((p) => p.month === key);
//     const paid = sum(list, (p) => p.amount);
//     const joinedByNow = start <= key;
//     const opening = joinedByNow ? balance : 0;
//     const fee = joinedByNow ? student.fee : 0;
//     const closing = roundMoney(opening + fee - paid);
//     if (joinedByNow) balance = closing;

//     return {
//       key,
//       joined: joinedByNow,
//       opening,
//       fee,
//       paid,
//       payments: list,
//       payable: Math.max(0, roundMoney(opening + fee)),
//       pending: Math.max(0, closing),
//       prepaid: Math.max(0, -closing),
//     };
//   });
// };

// function Stat({ title, value, note, color = "text-[#082B4C]" }) {
//   return (
//     <div className={`${card} p-5`}>
//       <p className="text-sm font-medium text-slate-500">{title}</p>
//       <p className={`mt-2 text-2xl font-extrabold ${color}`}>{value}</p>
//       <p className="mt-1 text-xs text-slate-400">{note}</p>
//     </div>
//   );
// }

// // ================= PAGE =================

// export default function MonthlyFees() {
//   const router = useRouter();

//   const [today, setToday] = useState("");
//   const [students, setStudents] = useState([]);
//   const [payments, setPayments] = useState([]);
//   const [year, setYear] = useState("");
//   const [selected, setSelected] = useState(0);
//   const [loading, setLoading] = useState(true);
//   const [saving, setSaving] = useState(false);
//   const [notice, setNotice] = useState("");
//   const [query, setQuery] = useState("");
//   const [status, setStatus] = useState("All");
//   const [form, setForm] = useState(null); // null = form band

//   useEffect(() => {
//     if (sessionStorage.getItem("scholarpoint_admin") !== "true") {
//       router.replace("/adminlogin");
//       return;
//     }
//     const date = todayIST();
//     setToday(date);
//     setYear(date.slice(0, 4));
//     setSelected(Number(date.slice(5, 7)) - 1);
//   }, [router]);

//   const fetchData = useCallback(async () => {
//     try {
//       const [s, p] = await Promise.all([
//         apiRequest("/students"),
//         apiRequest("/payments"),
//       ]);
//       setStudents(Array.isArray(s.students) ? s.students : []);
//       setPayments(Array.isArray(p.payments) ? p.payments : []);
//     } catch (error) {
//       setNotice(error.message || "Unable to load data.");
//     } finally {
//       setLoading(false);
//     }
//   }, []);

//   useEffect(() => {
//     if (!today) return;
//     fetchData();
//     window.addEventListener("scholarpoint-data-change", fetchData);
//     return () =>
//       window.removeEventListener("scholarpoint-data-change", fetchData);
//   }, [today, fetchData]);

//   const currentMonth = today.slice(0, 7);
//   const currentYear = Number(today.slice(0, 4));
//   // Current year mein aane wale months ko pending nahi ginte
//   const lastIndex =
//     Number(year) === currentYear ? Number(today.slice(5, 7)) - 1 : 11;

//   const { monthlyStudents, unknownCount } = useMemo(() => {
//     const list = students.filter(isActive).map((s) => ({
//       ...s,
//       id: getStudentId(s),
//       name: s.name || s.studentName || s.fullName || "Unnamed Student",
//       cls: s.cls || s.class || s.standard || "-",
//       fee: Number(s.monthlyFee || s.fee || s.fees || 0),
//       plan: getPlan(s),
//     }));
//     return {
//       monthlyStudents: list.filter(
//         (s) => s.id && s.plan === "monthly" && s.fee > 0,
//       ),
//       unknownCount: list.filter((s) => s.plan === "unknown").length,
//     };
//   }, [students]);

//   const ledgers = useMemo(() => {
//     if (!year) return [];
//     return monthlyStudents.map((student) => ({
//       student,
//       months: buildLedger(student, payments, year, lastIndex, currentMonth),
//     }));
//   }, [monthlyStudents, payments, year, lastIndex, currentMonth]);

//   const data = useMemo(() => {
//     return MONTHS.slice(0, lastIndex + 1).map((month, i) => {
//       const rows = ledgers.map((l) => l.months[i]).filter(Boolean);
//       const list = rows.flatMap((r) => r.payments);
//       const byMode = (...modes) =>
//         sum(
//           list.filter((p) => modes.includes(p.mode)),
//           (p) => p.amount,
//         );
//       const paid = sum(rows, (r) => r.paid);
//       const payable = sum(rows, (r) => r.payable);

//       return {
//         month,
//         short: month.slice(0, 3),
//         cash: byMode("Cash"),
//         upi: byMode("UPI", "Google Pay"),
//         bank: byMode("Bank Transfer"),
//         paid,
//         pending: sum(rows, (r) => r.pending),
//         percent: payable ? Math.min(100, (paid / payable) * 100) : 0,
//       };
//     });
//   }, [ledgers, lastIndex]);

//   // Year totals: pending sirf aakhri month ka balance hai (double count nahi)
//   const totals = useMemo(() => {
//     const paid = sum(data, (d) => d.paid);
//     const pending = data.length ? data[data.length - 1].pending : 0;
//     return {
//       paid,
//       pending,
//       cash: sum(data, (d) => d.cash),
//       upi: sum(data, (d) => d.upi),
//       bank: sum(data, (d) => d.bank),
//       prepaid: sum(ledgers, (l) => l.months[l.months.length - 1]?.prepaid),
//       percent: paid + pending ? (paid / (paid + pending)) * 100 : 0,
//     };
//   }, [data, ledgers]);

//   const rows = ledgers
//     .map(({ student, months }) => {
//       const m = months[selected];
//       if (!m || (!m.joined && !m.paid)) return null;
//       const state =
//         m.joined && m.pending <= 0 ? "Paid" : m.paid > 0 ? "Partial" : "Unpaid";
//       return { ...student, ...m, id: student.id, state };
//     })
//     .filter(Boolean);

//   const visible = rows.filter(
//     (r) =>
//       r.name.toLowerCase().includes(query.trim().toLowerCase()) &&
//       (status === "All" || r.state === status),
//   );

//   const changeYear = (value) => {
//     setYear(value);
//     setSelected(
//       Number(value) === currentYear ? Number(today.slice(5, 7)) - 1 : 11,
//     );
//     setForm(null);
//   };

//   const openForm = (row) => {
//     setNotice("");
//     setForm({
//       studentId: row?.id || "",
//       amount: row ? String(row.pending || row.fee) : "",
//       mode: "Cash",
//       date: today,
//     });
//   };

//   const selectedKey = `${year}-${String(selected + 1).padStart(2, "0")}`;

//   const savePayment = async (e) => {
//     e.preventDefault();
//     const amount = Number(form.amount);
//     if (!form.studentId || !(amount > 0) || !form.date) {
//       setNotice("Student, amount aur date sahi se bharein.");
//       return;
//     }
//     try {
//       setSaving(true);
//       const result = await apiRequest("/payments", {
//         method: "POST",
//         body: JSON.stringify({
//           studentId: form.studentId,
//           amount,
//           mode: form.mode,
//           paymentDate: form.date,
//           feeType: "Monthly",
//           month: selectedKey,
//           note: "",
//         }),
//       });
//       setForm(null);
//       setNotice(result.message || "Payment saved.");
//       await fetchData();
//     } catch (error) {
//       setNotice(error.message || "Unable to save payment.");
//     } finally {
//       setSaving(false);
//     }
//   };

//   const deletePayments = async (row) => {
//     const ok = window.confirm(
//       `Delete all ${MONTHS[selected]} ${year} payments for ${row.name}?`,
//     );
//     if (!ok) return;
//     try {
//       setSaving(true);
//       await Promise.all(
//         row.payments.map((p) =>
//           apiRequest(`/payments/${p._id}`, { method: "DELETE" }),
//         ),
//       );
//       setNotice("Payment records deleted.");
//     } catch (error) {
//       setNotice(error.message || "Unable to delete payments.");
//     } finally {
//       await fetchData();
//       setSaving(false);
//     }
//   };

//   const generatePDF = async () => {
//     try {
//       const { default: jsPDF } = await import("jspdf");
//       const { default: autoTable } = await import("jspdf-autotable");
//       const doc = new jsPDF();
//       // jsPDF ke default font mein ₹ nahi hota
//       const rs = (n) => `Rs. ${Number(n || 0).toLocaleString("en-IN")}`;
//       const head = { fillColor: [8, 43, 76] };

//       doc.setFontSize(16);
//       doc.text(`Scholar Point - Monthly Fees ${year}`, 14, 16);
//       doc.setFontSize(10);
//       doc.text(
//         `Received: ${rs(totals.paid)}   Pending: ${rs(totals.pending)}`,
//         14,
//         24,
//       );

//       autoTable(doc, {
//         startY: 30,
//         headStyles: head,
//         head: [["Month", "Cash", "UPI", "Bank", "Received", "Pending"]],
//         body: data.map((d) => [
//           d.month,
//           ...[d.cash, d.upi, d.bank, d.paid, d.pending].map(rs),
//         ]),
//       });
//       autoTable(doc, {
//         startY: doc.lastAutoTable.finalY + 10,
//         headStyles: head,
//         head: [["Student", "Class", "Fee", "Received", "Pending", "Status"]],
//         body: rows.map((r) => [
//           r.name,
//           r.cls,
//           rs(r.fee),
//           rs(r.paid),
//           rs(r.pending),
//           r.state,
//         ]),
//         didDrawPage: () =>
//           doc.text(
//             `Student status: ${MONTHS[selected]} ${year}`,
//             14,
//             doc.internal.pageSize.getHeight() - 8,
//           ),
//       });
//       doc.save(`ScholarPoint_Monthly_Fees_${year}.pdf`);
//     } catch (error) {
//       console.error(error);
//       setNotice("PDF nahi bana. jspdf aur jspdf-autotable check karein.");
//     }
//   };

//   if (!today || loading) {
//     return (
//       <div className="flex min-h-screen items-center justify-center bg-slate-100 text-slate-500">
//         Loading Monthly Fees...
//       </div>
//     );
//   }

//   const badge = {
//     Paid: "bg-emerald-100 text-emerald-700",
//     Partial: "bg-amber-100 text-amber-700",
//     Unpaid: "bg-red-100 text-red-700",
//   };
//   const button =
//     "inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold";

//   return (
//     <div className="min-h-screen bg-slate-100">
//       <section className="space-y-6 p-4 sm:p-6 lg:p-8">
//         <div className="flex flex-col gap-4 rounded-2xl bg-[#082B4C] p-6 text-white lg:flex-row lg:items-center lg:justify-between">
//           <div>
//             <h1 className="text-2xl font-extrabold">Monthly Fees</h1>
//             <p className="mt-1 text-sm text-blue-100">
//               {monthlyStudents.length} monthly plan students
//             </p>
//           </div>
//           <div className="flex flex-wrap items-center gap-3">
//             <select
//               aria-label="Year"
//               className={`${field} !w-28`}
//               value={year}
//               onChange={(e) => changeYear(e.target.value)}
//             >
//               {[0, 1, 2].map((n) => (
//                 <option key={n}>{currentYear - n}</option>
//               ))}
//             </select>
//             <select
//               aria-label="Month"
//               className={`${field} !w-40`}
//               value={selected}
//               onChange={(e) => {
//                 setSelected(Number(e.target.value));
//                 setForm(null);
//               }}
//             >
//               {data.map((d, i) => (
//                 <option key={d.month} value={i}>
//                   {d.month}
//                 </option>
//               ))}
//             </select>
//             <button
//               onClick={() => openForm()}
//               className={`${button} bg-[#E5A000] text-[#082B4C]`}
//             >
//               <Plus size={17} /> Add Payment
//             </button>
//             <button
//               onClick={fetchData}
//               className={`${button} border border-white/30`}
//             >
//               <RefreshCw size={17} /> Refresh
//             </button>
//             <button
//               onClick={generatePDF}
//               className={`${button} border border-white/30`}
//             >
//               <FileDown size={17} /> PDF
//             </button>
//           </div>
//         </div>

//         {notice && (
//           <div className="flex items-center justify-between rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800">
//             {notice}
//             <button aria-label="Close" onClick={() => setNotice("")}>
//               <X size={16} />
//             </button>
//           </div>
//         )}

//         {unknownCount > 0 && (
//           <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
//             {unknownCount} students ka fee plan clear nahi hai, isliye wo yahan
//             nahi dikh rahe. Student record mein fee type set karein.
//           </div>
//         )}

//         {form && (
//           <form onSubmit={savePayment} className={`${card} space-y-4 p-5`}>
//             <h2 className="font-bold text-[#082B4C]">
//               Add payment for {MONTHS[selected]} {year}
//             </h2>
//             <div className="grid gap-3 md:grid-cols-4">
//               <select
//                 required
//                 aria-label="Student"
//                 className={field}
//                 value={form.studentId}
//                 onChange={(e) => {
//                   const r = rows.find((x) => x.id === e.target.value);
//                   setForm({
//                     ...form,
//                     studentId: e.target.value,
//                     amount: r ? String(r.pending || r.fee) : "",
//                   });
//                 }}
//               >
//                 <option value="">Select Student</option>
//                 {rows.map((r) => (
//                   <option key={r.id} value={r.id}>
//                     {r.name} ({r.cls})
//                   </option>
//                 ))}
//               </select>
//               <input
//                 required
//                 aria-label="Amount"
//                 type="number"
//                 min="1"
//                 step="0.01"
//                 placeholder="Amount (₹)"
//                 className={field}
//                 value={form.amount}
//                 onChange={(e) => setForm({ ...form, amount: e.target.value })}
//               />
//               <select
//                 aria-label="Payment mode"
//                 className={field}
//                 value={form.mode}
//                 onChange={(e) => setForm({ ...form, mode: e.target.value })}
//               >
//                 <option>Cash</option>
//                 <option>UPI</option>
//                 <option>Google Pay</option>
//                 <option>Bank Transfer</option>
//               </select>
//               <input
//                 required
//                 aria-label="Payment date"
//                 type="date"
//                 className={field}
//                 value={form.date}
//                 onChange={(e) => setForm({ ...form, date: e.target.value })}
//               />
//             </div>
//             <div className="flex justify-end gap-3">
//               <button
//                 type="button"
//                 onClick={() => setForm(null)}
//                 className={`${button} text-slate-600`}
//               >
//                 Cancel
//               </button>
//               <button
//                 disabled={saving}
//                 className={`${button} bg-[#082B4C] text-white disabled:opacity-50`}
//               >
//                 <Save size={17} /> {saving ? "Saving..." : "Save Payment"}
//               </button>
//             </div>
//           </form>
//         )}

//         <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
//           <Stat
//             title="Total Received"
//             value={inr(totals.paid)}
//             note={`Year ${year}`}
//             color="text-emerald-700"
//           />
//           <Stat
//             title="Pending"
//             value={inr(totals.pending)}
//             note="Previous balance ke saath"
//             color="text-red-600"
//           />
//           <Stat
//             title="Prepaid"
//             value={inr(totals.prepaid)}
//             note="Advance credit"
//           />
//           <Stat
//             title="Collection"
//             value={`${totals.percent.toFixed(1)}%`}
//             note="Received / (received + pending)"
//             color="text-amber-600"
//           />
//         </div>

//         <div className="grid gap-4 md:grid-cols-3">
//           <Stat title="Cash" value={inr(totals.cash)} note="Year total" />
//           <Stat title="UPI" value={inr(totals.upi)} note="Google Pay shamil" />
//           <Stat
//             title="Bank Transfer"
//             value={inr(totals.bank)}
//             note="Year total"
//           />
//         </div>

//         {/* Selected month ke students */}
//         <div className={`${card} overflow-hidden`}>
//           <div className="grid gap-3 p-5 md:grid-cols-3 md:items-center">
//             <h2 className="text-lg font-bold text-[#082B4C]">
//               Students: {MONTHS[selected]} {year}
//             </h2>
//             <div className="relative">
//               <Search
//                 size={17}
//                 className="absolute left-3 top-3 text-slate-400"
//               />
//               <input
//                 className={`${field} pl-10`}
//                 placeholder="Search student name"
//                 value={query}
//                 onChange={(e) => setQuery(e.target.value)}
//               />
//             </div>
//             <select
//               aria-label="Status"
//               className={field}
//               value={status}
//               onChange={(e) => setStatus(e.target.value)}
//             >
//               <option value="All">All Students</option>
//               <option>Paid</option>
//               <option>Partial</option>
//               <option>Unpaid</option>
//             </select>
//           </div>
//           <div className="overflow-x-auto">
//             <table className="w-full min-w-[900px] text-left text-sm">
//               <thead className="border-y bg-slate-50 text-slate-500">
//                 <tr>
//                   {[
//                     "Student",
//                     "Class",
//                     "Monthly Fee",
//                     "Payable",
//                     "Received",
//                     "Pending",
//                     "Status",
//                     "Last Paid",
//                     "Action",
//                   ].map((h) => (
//                     <th key={h} className="px-4 py-3">
//                       {h}
//                     </th>
//                   ))}
//                 </tr>
//               </thead>
//               <tbody className="divide-y divide-slate-100">
//                 {visible.map((r) => (
//                   <tr key={r.id} className="hover:bg-amber-50/50">
//                     <td className="px-4 py-3 font-semibold text-[#082B4C]">
//                       {r.name}
//                     </td>
//                     <td className="px-4 py-3">{r.cls}</td>
//                     <td className="px-4 py-3">{inr(r.fee)}</td>
//                     <td className="px-4 py-3">{inr(r.payable)}</td>
//                     <td className="px-4 py-3 text-emerald-700">
//                       {inr(r.paid)}
//                     </td>
//                     <td className="px-4 py-3 text-red-600">{inr(r.pending)}</td>
//                     <td className="px-4 py-3">
//                       <span
//                         className={`rounded-full px-3 py-1 text-xs font-bold ${badge[r.state]}`}
//                       >
//                         {r.state}
//                       </span>
//                     </td>
//                     <td className="px-4 py-3">
//                       {dateLabel(
//                         r.payments
//                           .map((p) => p.paymentDate)
//                           .sort()
//                           .pop(),
//                       )}
//                     </td>
//                     <td className="whitespace-nowrap px-4 py-3 text-xs font-semibold">
//                       {r.pending > 0 && (
//                         <button
//                           onClick={() => openForm(r)}
//                           className="mr-3 text-[#082B4C]"
//                         >
//                           Add Payment
//                         </button>
//                       )}
//                       {r.payments.length > 0 && (
//                         <button
//                           disabled={saving}
//                           onClick={() => deletePayments(r)}
//                           className="text-red-600"
//                         >
//                           Delete
//                         </button>
//                       )}
//                     </td>
//                   </tr>
//                 ))}
//                 {!visible.length && (
//                   <tr>
//                     <td
//                       colSpan={9}
//                       className="px-4 py-10 text-center text-slate-500"
//                     >
//                       No monthly fee students found.
//                     </td>
//                   </tr>
//                 )}
//               </tbody>
//             </table>
//           </div>
//         </div>

//         {/* Month-wise record */}
//         <div className={`${card} overflow-x-auto`}>
//           <table className="w-full min-w-[800px] text-left text-sm">
//             <thead className="border-b bg-slate-50 text-slate-500">
//               <tr>
//                 {[
//                   "Month",
//                   "Cash",
//                   "UPI",
//                   "Bank",
//                   "Received",
//                   "Pending",
//                   "Collected",
//                 ].map((h) => (
//                   <th key={h} className="px-4 py-3">
//                     {h}
//                   </th>
//                 ))}
//               </tr>
//             </thead>
//             <tbody className="divide-y divide-slate-100">
//               {data.map((d, i) => (
//                 <tr
//                   key={d.month}
//                   onClick={() => {
//                     setSelected(i);
//                     setForm(null);
//                   }}
//                   className={`cursor-pointer ${i === selected ? "bg-amber-50" : "hover:bg-amber-50/50"}`}
//                 >
//                   <td className="px-4 py-3 font-semibold text-[#082B4C]">
//                     {d.month}
//                   </td>
//                   <td className="px-4 py-3">{inr(d.cash)}</td>
//                   <td className="px-4 py-3">{inr(d.upi)}</td>
//                   <td className="px-4 py-3">{inr(d.bank)}</td>
//                   <td className="px-4 py-3 text-emerald-700">{inr(d.paid)}</td>
//                   <td className="px-4 py-3 text-red-600">{inr(d.pending)}</td>
//                   <td className="px-4 py-3">{d.percent.toFixed(1)}%</td>
//                 </tr>
//               ))}
//             </tbody>
//           </table>
//         </div>

//         <div className={`${card} p-5`}>
//           <h2 className="mb-4 text-lg font-bold text-[#082B4C]">
//             Received vs pending
//           </h2>
//           <div className="h-72">
//             <ResponsiveContainer width="100%" height="100%">
//               <BarChart data={data}>
//                 <CartesianGrid strokeDasharray="3 3" vertical={false} />
//                 <XAxis dataKey="short" fontSize={12} />
//                 <YAxis fontSize={12} width={70} tickFormatter={inr} />
//                 <Tooltip formatter={inr} />
//                 <Legend />
//                 <Bar dataKey="paid" name="Received" fill="#082B4C" />
//                 <Bar dataKey="pending" name="Pending" fill="#DC6666" />
//               </BarChart>
//             </ResponsiveContainer>
//           </div>
//         </div>
//       </section>
//     </div>
//   );
// }
