

"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  FileDown,
  IndianRupee,
  Wallet,
  Clock3,
  CreditCard,
  Banknote,
  Smartphone,
  Plus,
  X,
  Save,
} from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const apiRequest = async (endpoint, options = {}) => {
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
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

const field =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-[#E5A000] focus:ring-2 focus:ring-[#E5A000]/20";

const inr = (amount) =>
  `₹${Number(amount || 0).toLocaleString("en-IN")}`;

const getName = (s) =>
  s.name || s.studentName || s.fullName || "Unnamed Student";

const getClass = (s) =>
  s.cls || s.class || s.standard || "-";

const getId = (s) => String(s._id || s.id || s.studentId || "");

const active = (s) =>
  s.active !== false &&
  String(s.status || s.studentStatus || "").toLowerCase() !== "left";

const dateLabel = (value) =>
  value
    ? String(value).slice(0, 10).split("-").reverse().join("/")
    : "-";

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

const shiftMonth = (monthValue, offset = 1) => {
  const [year, month] = String(monthValue).split("-").map(Number);
  const date = new Date(year, month - 1 + offset, 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
};

const getStudentStartMonth = (student, fallbackMonth) => {
  const value = student.joinDate || student.admissionDate || student.createdAt;
  const candidate = value ? String(value).slice(0, 7) : "";
  return /^\d{4}-(0[1-9]|1[0-2])$/.test(candidate)
    ? candidate
    : fallbackMonth;
};

const getPaymentStudentId = (payment) =>
  String(payment.student?._id || payment.student || payment.studentId || "");

const roundMoney = (value) => Math.round((Number(value || 0) + Number.EPSILON) * 100) / 100;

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
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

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

  // Authentication and initial date setup
  useEffect(() => {
    if (sessionStorage.getItem("scholarpoint_admin") !== "true") {
      router.replace("/adminlogin");
      return;
    }

    const dateParts = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(new Date());

    const dateValues = Object.fromEntries(
      dateParts.map((part) => [part.type, part.value])
    );

    const currentDate =
      `${dateValues.year}-${dateValues.month}-${dateValues.day}`;

    setMonth(currentDate.slice(0, 7));
    setYear(currentDate.slice(0, 4));
    setForm((v) => ({ ...v, date: currentDate }));
    setAuthChecked(true);
  }, [router]);

  // Load students and payment records directly from MongoDB APIs
  const fetchData = async () => {
    try {
      setLoading(true);

      const [studentData, paymentData] = await Promise.all([
        apiRequest("/students"),
        apiRequest("/payments"),
      ]);

      setStudents(Array.isArray(studentData.students) ? studentData.students : []);
      setPayments(Array.isArray(paymentData.payments) ? paymentData.payments : []);
    } catch (error) {
      console.error("Regular Fees Fetch Error:", error);
      setNotice(error.message || "Unable to load students and payments.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (authChecked) fetchData();
    // fetchData is intentionally called when authentication is ready.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authChecked]);

  // Normalize student records returned by the Students API
  const studentRows = useMemo(() => {
    return students
      .filter(active)
      .map((s) => ({
        ...s,
        _id: getId(s),
        name: getName(s),
        cls: getClass(s),
        // monthlyFee/yearlyFee are set by the Student controller.
        fee: Number(s.monthlyFee ?? s.fee ?? s.fees ?? 0),
        yearlyFee: Number(s.yearlyFee ?? s.annualFee ?? 0),
      }))
      .filter((s) => s._id);
  }, [students]);

  const selectedYear = year;

  const getPeriodPayments = (studentId, type, period) =>
    payments.filter((payment) => {
      const matchesPeriod =
        type === "Monthly"
          ? payment.month === period
          : String(payment.month || "").startsWith(String(period));

      return (
        getPaymentStudentId(payment) === String(studentId) &&
        payment.feeType === type &&
        matchesPeriod
      );
    });

  // Monthly fees carry forward automatically. Positive balance = outstanding;
  // negative balance = prepaid credit available for the next month.
  const monthlyRows = useMemo(() => {
    return studentRows.map((student) => {
      const studentMonthlyPayments = payments.filter(
        (payment) =>
          getPaymentStudentId(payment) === student._id &&
          payment.feeType === "Monthly" &&
          /^\d{4}-(0[1-9]|1[0-2])$/.test(String(payment.month || ""))
      );
      const earliestPaymentMonth = studentMonthlyPayments
        .map((payment) => payment.month)
        .sort()[0];
      const startMonth = getStudentStartMonth(
        student,
        earliestPaymentMonth || month
      );
      const monthlyPayments = studentMonthlyPayments.filter(
        (payment) => payment.month <= month
      );

      const paymentByMonth = new Map();
      monthlyPayments.forEach((payment) => {
        paymentByMonth.set(
          payment.month,
          roundMoney(
            (paymentByMonth.get(payment.month) || 0) + Number(payment.amount || 0)
          )
        );
      });

      let runningBalance = 0;
      let cursor = startMonth;
      let loopCount = 0;

      while (cursor < month && cursor <= month && loopCount < 240) {
        runningBalance = roundMoney(
          runningBalance + Number(student.fee || 0) - (paymentByMonth.get(cursor) || 0)
        );
        cursor = shiftMonth(cursor, 1);
        loopCount += 1;
      }

      const openingBalance = runningBalance;
      const currentFee = startMonth <= month ? Number(student.fee || 0) : 0;
      const studentPayments = getPeriodPayments(student._id, "Monthly", month);
      const paidAmount = roundMoney(
        studentPayments.reduce((sum, payment) => sum + Number(payment.amount || 0), 0)
      );
      const amount = Math.max(0, roundMoney(currentFee + openingBalance));
      const closingBalance = roundMoney(openingBalance + currentFee - paidAmount);
      const outstanding = Math.max(0, closingBalance);
      const prepaid = Math.max(0, -closingBalance);

      return {
        ...student,
        feeType: "Monthly",
        baseFee: currentFee,
        amount,
        paidAmount,
        openingBalance,
        openingOutstanding: Math.max(0, openingBalance),
        openingPrepaid: Math.max(0, -openingBalance),
        outstanding,
        prepaid,
        payments: studentPayments,
        payment: studentPayments.length
          ? {
              amount: paidAmount,
              mode: [...new Set(studentPayments.map((p) => p.mode))].join(", "),
              date: studentPayments
                .slice()
                .sort((a, b) => new Date(b.paymentDate) - new Date(a.paymentDate))[0]
                ?.paymentDate,
              paymentIds: studentPayments.map((p) => p._id),
            }
          : null,
        period: month,
      };
    });
  }, [studentRows, payments, month]);

  // Yearly fee rows use YYYY-01 as the payment month convention.
  const yearlyRows = useMemo(() => {
    return studentRows.map((student) => {
      const studentPayments = getPeriodPayments(
        student._id,
        "Yearly",
        selectedYear
      );
      const paidAmount = studentPayments.reduce(
        (sum, payment) => sum + Number(payment.amount || 0),
        0
      );

      return {
        ...student,
        feeType: "Yearly",
        amount: student.yearlyFee,
        baseFee: student.yearlyFee,
        paidAmount,
        openingBalance: 0,
        openingOutstanding: 0,
        openingPrepaid: 0,
        outstanding: Math.max(0, Number(student.yearlyFee || 0) - paidAmount),
        prepaid: Math.max(0, paidAmount - Number(student.yearlyFee || 0)),
        payments: studentPayments,
        payment: studentPayments.length
          ? {
              amount: paidAmount,
              mode: [...new Set(studentPayments.map((p) => p.mode))].join(", "),
              date: studentPayments
                .slice()
                .sort((a, b) => new Date(b.paymentDate) - new Date(a.paymentDate))[0]
                ?.paymentDate,
              paymentIds: studentPayments.map((p) => p._id),
            }
          : null,
        period: selectedYear,
      };
    });
  }, [studentRows, payments, selectedYear]);

  const allRows =
    feeType === "Monthly" ? monthlyRows : yearlyRows;

  // Search and filters
  const visible = allRows.filter((student) => {
    const searchText = query.trim().toLowerCase();
    const matchesName =
      student.name.toLowerCase().includes(searchText) ||
      String(student.phone || "").includes(searchText) ||
      String(student.parentName || "").toLowerCase().includes(searchText);
    const matchesClass =
      classFilter === "All" || student.cls === classFilter;
    const isPaid = student.baseFee > 0 && student.outstanding <= 0;
    const isPartial = student.paidAmount > 0 && student.outstanding > 0;
    const isUnpaid = student.outstanding > 0 && student.paidAmount <= 0;
    const matchesStatus =
      statusFilter === "All" ||
      (statusFilter === "Paid" && isPaid) ||
      (statusFilter === "Partial" && isPartial) ||
      (statusFilter === "Unpaid" && isUnpaid);

    return matchesName && matchesClass && matchesStatus;
  });

  // Summary balances include monthly carry-forward adjustments.
  const paidRows = allRows.filter(
    (student) => student.baseFee > 0 && student.outstanding <= 0
  );
  const partialRows = allRows.filter(
    (student) => student.paidAmount > 0 && student.outstanding > 0
  );
  const totalDue = allRows.reduce(
    (sum, student) => sum + Number(student.amount || 0),
    0
  );
  const totalReceived = allRows.reduce(
    (sum, student) => sum + Number(student.paidAmount || 0),
    0
  );
  const pending = allRows.reduce(
    (sum, student) => sum + Number(student.outstanding || 0),
    0
  );
  const totalPrepaid = allRows.reduce(
    (sum, student) => sum + Number(student.prepaid || 0),
    0
  );

  const periodPayments = payments.filter((payment) =>
    payment.feeType === feeType &&
    (feeType === "Monthly"
      ? payment.month === month
      : String(payment.month || "").startsWith(String(selectedYear)))
  );
  const cash = periodPayments
    .filter((payment) => payment.mode === "Cash")
    .reduce((sum, payment) => sum + Number(payment.amount || 0), 0);
  const upi = periodPayments
    .filter((payment) => ["UPI", "Google Pay"].includes(payment.mode))
    .reduce((sum, payment) => sum + Number(payment.amount || 0), 0);
  const bank = periodPayments
    .filter((payment) => payment.mode === "Bank Transfer")
    .reduce((sum, payment) => sum + Number(payment.amount || 0), 0);
  const collection = totalDue ? (totalReceived / totalDue) * 100 : 0;

  // Separate previous-month snapshot; it never gets added to current-month received.
  const previousMonth = month ? shiftMonth(month, -1) : "";
  const previousMonthPayments =
    feeType === "Monthly"
      ? payments.filter(
          (payment) =>
            payment.feeType === "Monthly" && payment.month === previousMonth
        )
      : [];
  const previousMonthReceived = previousMonthPayments.reduce(
    (sum, payment) => sum + Number(payment.amount || 0),
    0
  );
  const previousMonthCash = previousMonthPayments
    .filter((payment) => payment.mode === "Cash")
    .reduce((sum, payment) => sum + Number(payment.amount || 0), 0);
  const previousMonthUpi = previousMonthPayments
    .filter((payment) => ["UPI", "Google Pay"].includes(payment.mode))
    .reduce((sum, payment) => sum + Number(payment.amount || 0), 0);
  const previousMonthBank = previousMonthPayments
    .filter((payment) => payment.mode === "Bank Transfer")
    .reduce((sum, payment) => sum + Number(payment.amount || 0), 0);

  const classOptions = [
    ...new Set(
      studentRows.map((s) => s.cls).filter(Boolean)
    ),
  ].sort();

  // Save payment through POST /api/payments
  const savePayment = async (e) => {
    e.preventDefault();

    const student = studentRows.find(
      (item) => item._id === String(form.studentId)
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

    try {
      setSaving(true);
      const paymentMonth =
        feeType === "Monthly" ? month : `${selectedYear}-01`;

      const result = await apiRequest("/payments", {
        method: "POST",
        body: JSON.stringify({
          studentId: student._id,
          amount,
          mode: form.mode,
          paymentDate: form.date,
          feeType,
          month: paymentMonth,
          note: "",
        }),
      });

      setNotice(result.message || `Payment saved for ${student.name}.`);
      await fetchData();
      setForm((value) => ({ ...value, studentId: "", amount: "" }));
      setShowEntry(false);
    } catch (error) {
      console.error("Save Payment Error:", error);
      setNotice(error.message || "Unable to save payment.");
    } finally {
      setSaving(false);
    }
  };

  // Delete all transactions for this student and selected fee period.
  const deletePayment = async (student) => {
    const paymentIds = student.payment?.paymentIds || [];
    if (!paymentIds.length) return;

    const confirmed = window.confirm(
      `Delete all ${feeType.toLowerCase()} fee transactions for ${student.name}?`
    );
    if (!confirmed) return;

    try {
      setSaving(true);
      await Promise.all(
        paymentIds.map((id) =>
          apiRequest(`/payments/${id}`, { method: "DELETE" })
        )
      );
      setNotice("Payment records deleted successfully.");
      await fetchData();
    } catch (error) {
      console.error("Delete Payment Error:", error);
      setNotice(error.message || "Unable to delete payment records.");
      await fetchData();
    } finally {
      setSaving(false);
    }
  };

  // Download CSV
  const generateCSV = () => {
    const data = [
      [
        "Student",
        "Class",
        "Fee Type",
        "Period",
        "Base Fee",
        "Opening Outstanding",
        "Opening Prepaid",
        "Current Payable",
        "Received",
        "Closing Outstanding",
        "Closing Prepaid",
        "Status",
        "Payment Mode",
        "Payment Date",
      ],

      ...visible.map((s) => [
        s.name,
        s.cls,
        `${feeType} Fees`,
        feeType === "Monthly" ? month : selectedYear,
        s.baseFee,
        s.openingOutstanding,
        s.openingPrepaid,
        s.amount,
        s.paidAmount,
        s.outstanding,
        s.prepaid,
        s.baseFee > 0 && s.outstanding <= 0
          ? "Paid"
          : s.paidAmount > 0 && s.outstanding > 0
            ? "Partial"
            : "Unpaid",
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
                <div className="mt-2 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setMonth((value) => shiftMonth(value, -1))}
                    className="rounded-lg border border-white/30 px-2.5 py-1 text-xs font-semibold text-white hover:bg-white/10"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const parts = new Intl.DateTimeFormat("en-CA", {
                        timeZone: "Asia/Kolkata",
                        year: "numeric",
                        month: "2-digit",
                      }).formatToParts(new Date());
                      const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
                      setMonth(`${values.year}-${values.month}`);
                    }}
                    className="rounded-lg border border-white/30 px-2.5 py-1 text-xs font-semibold text-white hover:bg-white/10"
                  >
                    Current Month
                  </button>
                </div>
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
                  <option>Google Pay</option>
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
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-lg bg-[#082B4C] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#10436f] disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Save size={17} />
                {saving ? "Saving..." : "Save Payment"}
              </button>
            </div>
          </form>
        )}

        {/* Main Summary Cards */}
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5">
          <SummaryCard
            title="Current Payable"
            value={totalDue}
            icon={IndianRupee}
            color="text-[#082B4C]"
            subtitle="After prepaid / outstanding adjustment"
          />

          <SummaryCard
            title="Total Received"
            value={totalReceived}
            icon={Wallet}
            color="text-emerald-700"
            subtitle={`${paidRows.length} fully paid · ${partialRows.length} partial · ${feeType === "Monthly" ? monthLabel(month) : selectedYear}`}
          />

          <SummaryCard
            title="Outstanding Balance"
            value={pending}
            icon={Clock3}
            color="text-red-600"
            subtitle="Including previous month balance"
          />

          <SummaryCard
            title="Prepaid Balance"
            value={totalPrepaid}
            icon={Wallet}
            color="text-emerald-700"
            subtitle="Credit available for next month"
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

        {/* Automatic monthly carry-forward explanation */}
        {feeType === "Monthly" && (
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-red-100 bg-red-50 p-4">
              <p className="text-sm font-bold text-red-700">Outstanding Carry Forward</p>
              <p className="mt-1 text-xs text-red-600">
                Previous unpaid fees are added to the current month's payable amount.
              </p>
            </div>
            <div className="rounded-2xl border border-emerald-100 bg-emerald-50 p-4">
              <p className="text-sm font-bold text-emerald-700">Prepaid Carry Forward</p>
              <p className="mt-1 text-xs text-emerald-600">
                Extra payment is kept as credit and automatically deducted from future fees.
              </p>
            </div>
          </div>
        )}

        {/* Payment Mode Cards */}
        <div className="grid gap-4 md:grid-cols-3">
          <SummaryCard
            title="Cash Received"
            value={cash}
            icon={Banknote}
            color="text-[#082B4C]"
            subtitle={feeType === "Monthly" ? `${monthLabel(month)} only` : "Selected year only"}
          />

          <SummaryCard
            title="UPI Received"
            value={upi}
            icon={Smartphone}
            color="text-emerald-700"
            subtitle={feeType === "Monthly" ? `${monthLabel(month)} only` : "Selected year only"}
          />

          <SummaryCard
            title="Bank Transfer"
            value={bank}
            icon={CreditCard}
            color="text-blue-700"
            subtitle={feeType === "Monthly" ? `${monthLabel(month)} only` : "Selected year only"}
          />
        </div>

        {feeType === "Monthly" && (
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-4">
              <h2 className="text-lg font-bold text-[#082B4C]">
                Previous Month Summary — {monthLabel(previousMonth)}
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Separate previous-month collection. These amounts are not added to the selected month's Total Received or payment-mode cards.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <SummaryCard
                title="Previous Month Received"
                value={previousMonthReceived}
                icon={Wallet}
                color="text-emerald-700"
                subtitle="Previous month only"
              />
              <SummaryCard
                title="Previous Month Cash"
                value={previousMonthCash}
                icon={Banknote}
                color="text-[#082B4C]"
                subtitle="Cash payments"
              />
              <SummaryCard
                title="Previous Month UPI"
                value={previousMonthUpi}
                icon={Smartphone}
                color="text-emerald-700"
                subtitle="UPI / Google Pay"
              />
              <SummaryCard
                title="Previous Month Bank"
                value={previousMonthBank}
                icon={CreditCard}
                color="text-blue-700"
                subtitle="Bank transfer"
              />
            </div>
          </div>
        )}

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
              <option value="Partial">Partial Payment</option>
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
                {loading ? (
                  <tr>
                    <td colSpan="9" className="px-4 py-10 text-center text-slate-500">
                      Loading fee records...
                    </td>
                  </tr>
                ) : visible.map((s) => (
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
                      {inr(s.amount)}
                      <p className="mt-1 text-xs font-normal text-slate-500">
                        Base fee: {inr(s.baseFee)}
                      </p>
                      {s.openingOutstanding > 0 && (
                        <p className="text-xs font-normal text-red-600">
                          Previous outstanding: {inr(s.openingOutstanding)}
                        </p>
                      )}
                      {s.openingPrepaid > 0 && (
                        <p className="text-xs font-normal text-emerald-700">
                          Previous prepaid: -{inr(s.openingPrepaid)}
                        </p>
                      )}
                      <p className="mt-1 text-xs font-normal text-emerald-700">
                        Received: {inr(s.paidAmount)}
                      </p>
                      {s.outstanding > 0 && (
                        <p className="text-xs font-bold text-red-600">
                          Outstanding: {inr(s.outstanding)}
                        </p>
                      )}
                      {s.prepaid > 0 && (
                        <p className="text-xs font-bold text-emerald-700">
                          Prepaid: {inr(s.prepaid)}
                        </p>
                      )}
                    </td>

                    <td className="px-4 py-4">
                      {s.baseFee > 0 && s.outstanding <= 0 ? (
                        <span className="rounded-full bg-emerald-100 px-3 py-1.5 text-xs font-bold text-emerald-700">
                          Paid
                        </span>
                      ) : s.paidAmount > 0 && s.outstanding > 0 ? (
                        <span className="rounded-full bg-amber-100 px-3 py-1.5 text-xs font-bold text-amber-700">
                          Partial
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
                          disabled={saving}
                          className="rounded-lg px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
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

                {!loading && !visible.length && (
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
                {allRows.length - paidRows.length - partialRows.length}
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
          Student and payment records are loaded from your backend API. Monthly prepaid
          credits and outstanding balances automatically carry forward. The calculation
          starts from each students join date, admission date, or record creation date;
          if none exists, it starts from the selected month. Yearly payments use the
          YYYY-01 period convention and are calculated separately.
        </p>

      </section>
    </div>
  );
}






// "use client";

// import { useEffect, useMemo, useState } from "react";
// import { useRouter } from "next/navigation";
// import {
//   Search,
//   FileDown,
//   IndianRupee,
//   Wallet,
//   Clock3,
//   CreditCard,
//   Banknote,
//   Smartphone,
//   Plus,
//   X,
//   Save,
// } from "lucide-react";

// const API_URL =
//   process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

// const apiRequest = async (endpoint, options = {}) => {
//   const response = await fetch(`${API_URL}${endpoint}`, {
//     ...options,
//     headers: {
//       "Content-Type": "application/json",
//       ...(options.headers || {}),
//     },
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

// const field =
//   "w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-[#E5A000] focus:ring-2 focus:ring-[#E5A000]/20";

// const inr = (amount) =>
//   `₹${Number(amount || 0).toLocaleString("en-IN")}`;

// const getName = (s) =>
//   s.name || s.studentName || s.fullName || "Unnamed Student";

// const getClass = (s) =>
//   s.cls || s.class || s.standard || "-";

// const getId = (s) => String(s._id || s.id || s.studentId || "");

// const active = (s) =>
//   s.active !== false &&
//   String(s.status || s.studentStatus || "").toLowerCase() !== "left";

// const dateLabel = (value) =>
//   value
//     ? String(value).slice(0, 10).split("-").reverse().join("/")
//     : "-";

// const monthLabel = (value) => {
//   if (!value) return "";

//   const [y, m] = value.split("-");

//   return new Date(
//     Number(y),
//     Number(m) - 1,
//     1
//   ).toLocaleDateString("en-IN", {
//     month: "long",
//     year: "numeric",
//   });
// };

// const shiftMonth = (monthValue, offset = 1) => {
//   const [year, month] = String(monthValue).split("-").map(Number);
//   const date = new Date(year, month - 1 + offset, 1);
//   return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
// };

// const getStudentStartMonth = (student, fallbackMonth) => {
//   const value = student.joinDate || student.admissionDate || student.createdAt;
//   const candidate = value ? String(value).slice(0, 7) : "";
//   return /^\d{4}-(0[1-9]|1[0-2])$/.test(candidate)
//     ? candidate
//     : fallbackMonth;
// };

// const getPaymentStudentId = (payment) =>
//   String(payment.student?._id || payment.student || payment.studentId || "");

// const roundMoney = (value) => Math.round((Number(value || 0) + Number.EPSILON) * 100) / 100;

// function SummaryCard({
//   title,
//   value,
//   icon: Icon,
//   color,
//   subtitle,
// }) {
//   return (
//     <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
//       <div className="flex items-center justify-between gap-3">
//         <div>
//           <p className="text-sm font-medium text-slate-500">
//             {title}
//           </p>

//           <h3 className={`mt-2 text-2xl font-extrabold ${color}`}>
//             {inr(value)}
//           </h3>

//           <p className="mt-1 text-xs text-slate-400">
//             {subtitle}
//           </p>
//         </div>

//         <div className="rounded-xl bg-slate-100 p-3">
//           <Icon size={23} className={color} />
//         </div>
//       </div>
//     </div>
//   );
// }

// export default function RegularFees() {
//   const router = useRouter();

//   const [authChecked, setAuthChecked] = useState(false);
//   const [students, setStudents] = useState([]);
//   const [payments, setPayments] = useState([]);
//   const [loading, setLoading] = useState(false);
//   const [saving, setSaving] = useState(false);

//   const [feeType, setFeeType] = useState("Monthly");
//   const [month, setMonth] = useState("");
//   const [year, setYear] = useState("");

//   const [query, setQuery] = useState("");
//   const [classFilter, setClassFilter] = useState("All");
//   const [statusFilter, setStatusFilter] = useState("All");

//   const [showEntry, setShowEntry] = useState(false);

//   const [form, setForm] = useState({
//     studentId: "",
//     amount: "",
//     mode: "Cash",
//     date: "",
//   });

//   const [notice, setNotice] = useState("");

//   // Authentication and initial date setup
//   useEffect(() => {
//     if (sessionStorage.getItem("scholarpoint_admin") !== "true") {
//       router.replace("/adminlogin");
//       return;
//     }

//     const dateParts = new Intl.DateTimeFormat("en-CA", {
//       timeZone: "Asia/Kolkata",
//       year: "numeric",
//       month: "2-digit",
//       day: "2-digit",
//     }).formatToParts(new Date());

//     const dateValues = Object.fromEntries(
//       dateParts.map((part) => [part.type, part.value])
//     );

//     const currentDate =
//       `${dateValues.year}-${dateValues.month}-${dateValues.day}`;

//     setMonth(currentDate.slice(0, 7));
//     setYear(currentDate.slice(0, 4));
//     setForm((v) => ({ ...v, date: currentDate }));
//     setAuthChecked(true);
//   }, [router]);

//   // Load students and payment records directly from MongoDB APIs
//   const fetchData = async () => {
//     try {
//       setLoading(true);

//       const [studentData, paymentData] = await Promise.all([
//         apiRequest("/students"),
//         apiRequest("/payments"),
//       ]);

//       setStudents(Array.isArray(studentData.students) ? studentData.students : []);
//       setPayments(Array.isArray(paymentData.payments) ? paymentData.payments : []);
//     } catch (error) {
//       console.error("Regular Fees Fetch Error:", error);
//       setNotice(error.message || "Unable to load students and payments.");
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     if (authChecked) fetchData();
//     // fetchData is intentionally called when authentication is ready.
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [authChecked]);

//   // Normalize student records returned by the Students API
//   const studentRows = useMemo(() => {
//     return students
//       .filter(active)
//       .map((s) => ({
//         ...s,
//         _id: getId(s),
//         name: getName(s),
//         cls: getClass(s),
//         // monthlyFee/yearlyFee are set by the Student controller.
//         fee: Number(s.monthlyFee ?? s.fee ?? s.fees ?? 0),
//         yearlyFee: Number(s.yearlyFee ?? s.annualFee ?? 0),
//       }))
//       .filter((s) => s._id);
//   }, [students]);

//   const selectedYear = year;

//   const getPeriodPayments = (studentId, type, period) =>
//     payments.filter((payment) => {
//       const matchesPeriod =
//         type === "Monthly"
//           ? payment.month === period
//           : String(payment.month || "").startsWith(String(period));

//       return (
//         getPaymentStudentId(payment) === String(studentId) &&
//         payment.feeType === type &&
//         matchesPeriod
//       );
//     });

//   // Monthly fees carry forward automatically. Positive balance = outstanding;
//   // negative balance = prepaid credit available for the next month.
//   const monthlyRows = useMemo(() => {
//     return studentRows.map((student) => {
//       const studentMonthlyPayments = payments.filter(
//         (payment) =>
//           getPaymentStudentId(payment) === student._id &&
//           payment.feeType === "Monthly" &&
//           /^\d{4}-(0[1-9]|1[0-2])$/.test(String(payment.month || ""))
//       );
//       const earliestPaymentMonth = studentMonthlyPayments
//         .map((payment) => payment.month)
//         .sort()[0];
//       const startMonth = getStudentStartMonth(
//         student,
//         earliestPaymentMonth || month
//       );
//       const monthlyPayments = studentMonthlyPayments.filter(
//         (payment) => payment.month <= month
//       );

//       const paymentByMonth = new Map();
//       monthlyPayments.forEach((payment) => {
//         paymentByMonth.set(
//           payment.month,
//           roundMoney(
//             (paymentByMonth.get(payment.month) || 0) + Number(payment.amount || 0)
//           )
//         );
//       });

//       let runningBalance = 0;
//       let cursor = startMonth;
//       let loopCount = 0;

//       while (cursor < month && cursor <= month && loopCount < 240) {
//         runningBalance = roundMoney(
//           runningBalance + Number(student.fee || 0) - (paymentByMonth.get(cursor) || 0)
//         );
//         cursor = shiftMonth(cursor, 1);
//         loopCount += 1;
//       }

//       const openingBalance = runningBalance;
//       const currentFee = startMonth <= month ? Number(student.fee || 0) : 0;
//       const studentPayments = getPeriodPayments(student._id, "Monthly", month);
//       const paidAmount = roundMoney(
//         studentPayments.reduce((sum, payment) => sum + Number(payment.amount || 0), 0)
//       );
//       const amount = Math.max(0, roundMoney(currentFee + openingBalance));
//       const closingBalance = roundMoney(openingBalance + currentFee - paidAmount);
//       const outstanding = Math.max(0, closingBalance);
//       const prepaid = Math.max(0, -closingBalance);

//       return {
//         ...student,
//         feeType: "Monthly",
//         baseFee: currentFee,
//         amount,
//         paidAmount,
//         openingBalance,
//         openingOutstanding: Math.max(0, openingBalance),
//         openingPrepaid: Math.max(0, -openingBalance),
//         outstanding,
//         prepaid,
//         payments: studentPayments,
//         payment: studentPayments.length
//           ? {
//               amount: paidAmount,
//               mode: [...new Set(studentPayments.map((p) => p.mode))].join(", "),
//               date: studentPayments
//                 .slice()
//                 .sort((a, b) => new Date(b.paymentDate) - new Date(a.paymentDate))[0]
//                 ?.paymentDate,
//               paymentIds: studentPayments.map((p) => p._id),
//             }
//           : null,
//         period: month,
//       };
//     });
//   }, [studentRows, payments, month]);

//   // Yearly fee rows use YYYY-01 as the payment month convention.
//   const yearlyRows = useMemo(() => {
//     return studentRows.map((student) => {
//       const studentPayments = getPeriodPayments(
//         student._id,
//         "Yearly",
//         selectedYear
//       );
//       const paidAmount = studentPayments.reduce(
//         (sum, payment) => sum + Number(payment.amount || 0),
//         0
//       );

//       return {
//         ...student,
//         feeType: "Yearly",
//         amount: student.yearlyFee,
//         baseFee: student.yearlyFee,
//         paidAmount,
//         openingBalance: 0,
//         openingOutstanding: 0,
//         openingPrepaid: 0,
//         outstanding: Math.max(0, Number(student.yearlyFee || 0) - paidAmount),
//         prepaid: Math.max(0, paidAmount - Number(student.yearlyFee || 0)),
//         payments: studentPayments,
//         payment: studentPayments.length
//           ? {
//               amount: paidAmount,
//               mode: [...new Set(studentPayments.map((p) => p.mode))].join(", "),
//               date: studentPayments
//                 .slice()
//                 .sort((a, b) => new Date(b.paymentDate) - new Date(a.paymentDate))[0]
//                 ?.paymentDate,
//               paymentIds: studentPayments.map((p) => p._id),
//             }
//           : null,
//         period: selectedYear,
//       };
//     });
//   }, [studentRows, payments, selectedYear]);

//   const allRows =
//     feeType === "Monthly" ? monthlyRows : yearlyRows;

//   // Search and filters
//   const visible = allRows.filter((student) => {
//     const searchText = query.trim().toLowerCase();
//     const matchesName =
//       student.name.toLowerCase().includes(searchText) ||
//       String(student.phone || "").includes(searchText) ||
//       String(student.parentName || "").toLowerCase().includes(searchText);
//     const matchesClass =
//       classFilter === "All" || student.cls === classFilter;
//     const isPaid = student.baseFee > 0 && student.outstanding <= 0;
//     const isPartial = student.paidAmount > 0 && student.outstanding > 0;
//     const isUnpaid = student.outstanding > 0 && student.paidAmount <= 0;
//     const matchesStatus =
//       statusFilter === "All" ||
//       (statusFilter === "Paid" && isPaid) ||
//       (statusFilter === "Partial" && isPartial) ||
//       (statusFilter === "Unpaid" && isUnpaid);

//     return matchesName && matchesClass && matchesStatus;
//   });

//   // Summary balances include monthly carry-forward adjustments.
//   const paidRows = allRows.filter(
//     (student) => student.baseFee > 0 && student.outstanding <= 0
//   );
//   const partialRows = allRows.filter(
//     (student) => student.paidAmount > 0 && student.outstanding > 0
//   );
//   const totalDue = allRows.reduce(
//     (sum, student) => sum + Number(student.amount || 0),
//     0
//   );
//   const totalReceived = allRows.reduce(
//     (sum, student) => sum + Number(student.paidAmount || 0),
//     0
//   );
//   const pending = allRows.reduce(
//     (sum, student) => sum + Number(student.outstanding || 0),
//     0
//   );
//   const totalPrepaid = allRows.reduce(
//     (sum, student) => sum + Number(student.prepaid || 0),
//     0
//   );

//   const periodPayments = payments.filter((payment) =>
//     payment.feeType === feeType &&
//     (feeType === "Monthly"
//       ? payment.month === month
//       : String(payment.month || "").startsWith(String(selectedYear)))
//   );
//   const cash = periodPayments
//     .filter((payment) => payment.mode === "Cash")
//     .reduce((sum, payment) => sum + Number(payment.amount || 0), 0);
//   const upi = periodPayments
//     .filter((payment) => ["UPI", "Google Pay"].includes(payment.mode))
//     .reduce((sum, payment) => sum + Number(payment.amount || 0), 0);
//   const bank = periodPayments
//     .filter((payment) => payment.mode === "Bank Transfer")
//     .reduce((sum, payment) => sum + Number(payment.amount || 0), 0);
//   const collection = totalDue ? (totalReceived / totalDue) * 100 : 0;

//   const classOptions = [
//     ...new Set(
//       studentRows.map((s) => s.cls).filter(Boolean)
//     ),
//   ].sort();

//   // Save payment through POST /api/payments
//   const savePayment = async (e) => {
//     e.preventDefault();

//     const student = studentRows.find(
//       (item) => item._id === String(form.studentId)
//     );
//     if (!student) {
//       setNotice("Please select a student.");
//       return;
//     }

//     const amount = Number(form.amount);
//     if (!Number.isFinite(amount) || amount <= 0) {
//       setNotice("Please enter a valid amount.");
//       return;
//     }
//     if (!form.date) {
//       setNotice("Please select payment date.");
//       return;
//     }

//     try {
//       setSaving(true);
//       const paymentMonth =
//         feeType === "Monthly" ? month : `${selectedYear}-01`;

//       const result = await apiRequest("/payments", {
//         method: "POST",
//         body: JSON.stringify({
//           studentId: student._id,
//           amount,
//           mode: form.mode,
//           paymentDate: form.date,
//           feeType,
//           month: paymentMonth,
//           note: "",
//         }),
//       });

//       setNotice(result.message || `Payment saved for ${student.name}.`);
//       await fetchData();
//       setForm((value) => ({ ...value, studentId: "", amount: "" }));
//       setShowEntry(false);
//     } catch (error) {
//       console.error("Save Payment Error:", error);
//       setNotice(error.message || "Unable to save payment.");
//     } finally {
//       setSaving(false);
//     }
//   };

//   // Delete all transactions for this student and selected fee period.
//   const deletePayment = async (student) => {
//     const paymentIds = student.payment?.paymentIds || [];
//     if (!paymentIds.length) return;

//     const confirmed = window.confirm(
//       `Delete all ${feeType.toLowerCase()} fee transactions for ${student.name}?`
//     );
//     if (!confirmed) return;

//     try {
//       setSaving(true);
//       await Promise.all(
//         paymentIds.map((id) =>
//           apiRequest(`/payments/${id}`, { method: "DELETE" })
//         )
//       );
//       setNotice("Payment records deleted successfully.");
//       await fetchData();
//     } catch (error) {
//       console.error("Delete Payment Error:", error);
//       setNotice(error.message || "Unable to delete payment records.");
//       await fetchData();
//     } finally {
//       setSaving(false);
//     }
//   };

//   // Download CSV
//   const generateCSV = () => {
//     const data = [
//       [
//         "Student",
//         "Class",
//         "Fee Type",
//         "Period",
//         "Base Fee",
//         "Opening Outstanding",
//         "Opening Prepaid",
//         "Current Payable",
//         "Received",
//         "Closing Outstanding",
//         "Closing Prepaid",
//         "Status",
//         "Payment Mode",
//         "Payment Date",
//       ],

//       ...visible.map((s) => [
//         s.name,
//         s.cls,
//         `${feeType} Fees`,
//         feeType === "Monthly" ? month : selectedYear,
//         s.baseFee,
//         s.openingOutstanding,
//         s.openingPrepaid,
//         s.amount,
//         s.paidAmount,
//         s.outstanding,
//         s.prepaid,
//         s.baseFee > 0 && s.outstanding <= 0
//           ? "Paid"
//           : s.paidAmount > 0 && s.outstanding > 0
//             ? "Partial"
//             : "Unpaid",
//         s.payment?.mode || "-",
//         s.payment?.date || "-",
//       ]),
//     ];

//     const csv = data
//       .map((row) =>
//         row
//           .map((value) =>
//             `"${String(value ?? "").replace(/"/g, '""')}"`
//           )
//           .join(",")
//       )
//       .join("\n");

//     const url = URL.createObjectURL(
//       new Blob([csv], {
//         type: "text/csv;charset=utf-8",
//       })
//     );

//     const a = document.createElement("a");

//     a.href = url;

//     a.download =
//       `ScholarPoint_${feeType}_Fees_${
//         feeType === "Monthly" ? month : selectedYear
//       }.csv`;

//     a.click();

//     URL.revokeObjectURL(url);
//   };

//   if (!authChecked) {
//     return (
//       <div className="flex min-h-screen items-center justify-center bg-slate-100 text-slate-500">
//         Loading Regular Fees...
//       </div>
//     );
//   }

//   return (
//     <div className="min-h-screen bg-slate-100">
//       <section className="space-y-6 p-4 sm:p-6 lg:p-8">

//         {/* Header */}
//         <div className="flex flex-col gap-4 rounded-2xl bg-[#082B4C] p-6 text-white sm:flex-row sm:items-center sm:justify-between">
//           <div>
//             <h1 className="text-2xl font-extrabold">
//               Regular Fees
//             </h1>

//             <p className="mt-1 text-sm text-blue-100">
//               Monthly and yearly fee collection records
//             </p>

//             <p className="mt-2 text-xs text-blue-200">
//               {paidRows.length} of {allRows.length} students paid
//             </p>
//           </div>

//           <div className="flex flex-wrap items-end gap-3">

//             <label className="text-sm text-blue-100">
//               Fee Type

//               <select
//                 className={`${field} mt-1 min-w-[150px] text-slate-700`}
//                 value={feeType}
//                 onChange={(e) => {
//                   setFeeType(e.target.value);
//                   setNotice("");
//                 }}
//               >
//                 <option value="Monthly">Monthly Fees</option>
//                 <option value="Yearly">Yearly Fees</option>
//               </select>
//             </label>

//             {feeType === "Monthly" ? (
//               <label className="text-sm text-blue-100">
//                 Select Month

//                 <input
//                   type="month"
//                   className={`${field} mt-1 min-w-[165px] text-slate-700`}
//                   value={month}
//                   onChange={(e) =>
//                     e.target.value && setMonth(e.target.value)
//                   }
//                 />
//               </label>
//             ) : (
//               <label className="text-sm text-blue-100">
//                 Select Year

//                 <input
//                   type="number"
//                   min="2000"
//                   max="2100"
//                   className={`${field} mt-1 w-28 text-slate-700`}
//                   value={selectedYear}
//                   onChange={(e) => setYear(e.target.value)}
//                 />
//               </label>
//             )}

//             <button
//               onClick={() => {
//                 setShowEntry(true);
//                 setNotice("");
//               }}
//               className="inline-flex items-center gap-2 rounded-xl bg-[#E5A000] px-4 py-2.5 text-sm font-bold text-[#082B4C] hover:bg-amber-400"
//             >
//               <Plus size={17} />
//               Add Payment
//             </button>

//             <button
//               onClick={generateCSV}
//               className="inline-flex items-center gap-2 rounded-xl border border-white/30 px-4 py-2.5 text-sm font-bold text-white hover:bg-white/10"
//             >
//               <FileDown size={17} />
//               Download CSV
//             </button>
//           </div>
//         </div>

//         {/* Notification */}
//         {notice && (
//           <div className="flex items-center justify-between rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800">
//             <span>{notice}</span>

//             <button onClick={() => setNotice("")}>
//               <X size={16} />
//             </button>
//           </div>
//         )}

//         {/* Add Payment Form */}
//         {showEntry && (
//           <form
//             onSubmit={savePayment}
//             className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
//           >
//             <div className="flex items-center justify-between">
//               <div>
//                 <h2 className="text-lg font-bold text-[#082B4C]">
//                   Add {feeType} Fee Payment
//                 </h2>

//                 <p className="text-xs text-slate-500">
//                   This record will be saved in Regular Fees.
//                 </p>
//               </div>

//               <button
//                 type="button"
//                 onClick={() => setShowEntry(false)}
//                 className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
//               >
//                 <X size={18} />
//               </button>
//             </div>

//             <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

//               <label className="text-xs font-semibold text-slate-600">
//                 Student Name

//                 <select
//                   required
//                   className={`${field} mt-1`}
//                   value={form.studentId}
//                   onChange={(e) => {
//                     const s = studentRows.find(
//                       (x) => x._id === e.target.value
//                     );

//                     setForm((v) => ({
//                       ...v,
//                       studentId: e.target.value,
//                       amount: s
//                         ? String(
//                             feeType === "Monthly"
//                               ? s.fee
//                               : s.yearlyFee ?? s.annualFee ?? ""
//                           )
//                         : "",
//                     }));
//                   }}
//                 >
//                   <option value="">Select Student</option>

//                   {studentRows.map((s) => (
//                     <option key={s._id} value={s._id}>
//                       {s.name} — {s.cls}
//                     </option>
//                   ))}
//                 </select>
//               </label>

//               <label className="text-xs font-semibold text-slate-600">
//                 Amount (₹)

//                 <input
//                   required
//                   type="number"
//                   min="1"
//                   step="0.01"
//                   className={`${field} mt-1`}
//                   placeholder="Enter amount"
//                   value={form.amount}
//                   onChange={(e) =>
//                     setForm((v) => ({
//                       ...v,
//                       amount: e.target.value,
//                     }))
//                   }
//                 />
//               </label>

//               <label className="text-xs font-semibold text-slate-600">
//                 Payment Mode

//                 <select
//                   className={`${field} mt-1`}
//                   value={form.mode}
//                   onChange={(e) =>
//                     setForm((v) => ({
//                       ...v,
//                       mode: e.target.value,
//                     }))
//                   }
//                 >
//                   <option>Cash</option>
//                   <option>UPI</option>
//                   <option>Google Pay</option>
//                   <option>Bank Transfer</option>
//                 </select>
//               </label>

//               <label className="text-xs font-semibold text-slate-600">
//                 Payment Date

//                 <input
//                   required
//                   type="date"
//                   className={`${field} mt-1`}
//                   value={form.date}
//                   onChange={(e) =>
//                     setForm((v) => ({
//                       ...v,
//                       date: e.target.value,
//                     }))
//                   }
//                 />
//               </label>
//             </div>

//             <div className="flex justify-end">
//               <button
//                 type="submit"
//                 disabled={saving}
//                 className="inline-flex items-center gap-2 rounded-lg bg-[#082B4C] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#10436f] disabled:cursor-not-allowed disabled:opacity-50"
//               >
//                 <Save size={17} />
//                 {saving ? "Saving..." : "Save Payment"}
//               </button>
//             </div>
//           </form>
//         )}

//         {/* Main Summary Cards */}
//         <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5">
//           <SummaryCard
//             title="Current Payable"
//             value={totalDue}
//             icon={IndianRupee}
//             color="text-[#082B4C]"
//             subtitle="After prepaid / outstanding adjustment"
//           />

//           <SummaryCard
//             title="Total Received"
//             value={totalReceived}
//             icon={Wallet}
//             color="text-emerald-700"
//             subtitle={`${paidRows.length} fully paid · ${partialRows.length} partial`}
//           />

//           <SummaryCard
//             title="Outstanding Balance"
//             value={pending}
//             icon={Clock3}
//             color="text-red-600"
//             subtitle="Including previous month balance"
//           />

//           <SummaryCard
//             title="Prepaid Balance"
//             value={totalPrepaid}
//             icon={Wallet}
//             color="text-emerald-700"
//             subtitle="Credit available for next month"
//           />

//           <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
//             <p className="text-sm font-medium text-slate-500">
//               Collection
//             </p>

//             <p className="mt-2 text-2xl font-extrabold text-amber-600">
//               {collection.toFixed(1)}%
//             </p>

//             <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
//               <div
//                 className="h-full bg-[#E5A000]"
//                 style={{
//                   width: `${Math.min(collection, 100)}%`,
//                 }}
//               />
//             </div>
//           </div>
//         </div>

//         {/* Automatic monthly carry-forward explanation */}
//         {feeType === "Monthly" && (
//           <div className="grid gap-4 md:grid-cols-2">
//             <div className="rounded-2xl border border-red-100 bg-red-50 p-4">
//               <p className="text-sm font-bold text-red-700">Outstanding Carry Forward</p>
//               <p className="mt-1 text-xs text-red-600">
//                 Previous unpaid fees are added to the current month's payable amount.
//               </p>
//             </div>
//             <div className="rounded-2xl border border-emerald-100 bg-emerald-50 p-4">
//               <p className="text-sm font-bold text-emerald-700">Prepaid Carry Forward</p>
//               <p className="mt-1 text-xs text-emerald-600">
//                 Extra payment is kept as credit and automatically deducted from future fees.
//               </p>
//             </div>
//           </div>
//         )}

//         {/* Payment Mode Cards */}
//         <div className="grid gap-4 md:grid-cols-3">
//           <SummaryCard
//             title="Cash Received"
//             value={cash}
//             icon={Banknote}
//             color="text-[#082B4C]"
//             subtitle="Cash payments"
//           />

//           <SummaryCard
//             title="UPI Received"
//             value={upi}
//             icon={Smartphone}
//             color="text-emerald-700"
//             subtitle="UPI payments"
//           />

//           <SummaryCard
//             title="Bank Transfer"
//             value={bank}
//             icon={CreditCard}
//             color="text-blue-700"
//             subtitle="Bank transfer payments"
//           />
//         </div>

//         {/* Fee Records Table */}
//         <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

//           <div className="border-b border-slate-100 p-5">
//             <h2 className="text-lg font-bold text-[#082B4C]">
//               {feeType} Fee Records
//             </h2>

//             <p className="mt-1 text-xs text-slate-500">
//               {feeType === "Monthly"
//                 ? monthLabel(month)
//                 : `Calendar year ${selectedYear}`}
//               {" "}· Payment history
//             </p>
//           </div>

//           {/* Filters */}
//           <div className="grid gap-3 p-4 md:grid-cols-3">

//             <div className="relative">
//               <Search
//                 size={18}
//                 className="absolute left-3 top-3 text-slate-400"
//               />

//               <input
//                 className={`${field} pl-10`}
//                 value={query}
//                 onChange={(e) => setQuery(e.target.value)}
//                 placeholder="Search student name"
//               />
//             </div>

//             <select
//               className={field}
//               value={classFilter}
//               onChange={(e) => setClassFilter(e.target.value)}
//             >
//               <option value="All">All Classes</option>

//               {classOptions.map((c) => (
//                 <option key={c}>{c}</option>
//               ))}
//             </select>

//             <select
//               className={field}
//               value={statusFilter}
//               onChange={(e) => setStatusFilter(e.target.value)}
//             >
//               <option value="All">All Students</option>
//               <option value="Paid">Paid Students</option>
//               <option value="Partial">Partial Payment</option>
//               <option value="Unpaid">Unpaid Students</option>
//             </select>
//           </div>

//           {/* Table */}
//           <div className="overflow-x-auto">
//             <table className="w-full min-w-[850px] text-left text-sm">
//               <thead className="border-y bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
//                 <tr>
//                   {[
//                     "Student",
//                     "Class",
//                     "Fee Type",
//                     "Period",
//                     "Amount",
//                     "Status",
//                     "Payment Mode",
//                     "Payment Date",
//                     "Action",
//                   ].map((heading) => (
//                     <th
//                       key={heading}
//                       className="px-4 py-4 font-bold"
//                     >
//                       {heading}
//                     </th>
//                   ))}
//                 </tr>
//               </thead>

//               <tbody className="divide-y divide-slate-100">
//                 {loading ? (
//                   <tr>
//                     <td colSpan="9" className="px-4 py-10 text-center text-slate-500">
//                       Loading fee records...
//                     </td>
//                   </tr>
//                 ) : visible.map((s) => (
//                   <tr
//                     key={s._id}
//                     className="hover:bg-amber-50/50"
//                   >
//                     <td className="px-4 py-4 font-semibold text-[#082B4C]">
//                       {s.name}
//                     </td>

//                     <td className="px-4 py-4 text-slate-600">
//                       {s.cls}
//                     </td>

//                     <td className="px-4 py-4">
//                       {feeType} Fees
//                     </td>

//                     <td className="px-4 py-4 text-slate-600">
//                       {feeType === "Monthly"
//                         ? monthLabel(month)
//                         : selectedYear}
//                     </td>

//                     <td className="px-4 py-4 font-semibold">
//                       {inr(s.amount)}
//                       <p className="mt-1 text-xs font-normal text-slate-500">
//                         Base fee: {inr(s.baseFee)}
//                       </p>
//                       {s.openingOutstanding > 0 && (
//                         <p className="text-xs font-normal text-red-600">
//                           Previous outstanding: {inr(s.openingOutstanding)}
//                         </p>
//                       )}
//                       {s.openingPrepaid > 0 && (
//                         <p className="text-xs font-normal text-emerald-700">
//                           Previous prepaid: -{inr(s.openingPrepaid)}
//                         </p>
//                       )}
//                       <p className="mt-1 text-xs font-normal text-emerald-700">
//                         Received: {inr(s.paidAmount)}
//                       </p>
//                       {s.outstanding > 0 && (
//                         <p className="text-xs font-bold text-red-600">
//                           Outstanding: {inr(s.outstanding)}
//                         </p>
//                       )}
//                       {s.prepaid > 0 && (
//                         <p className="text-xs font-bold text-emerald-700">
//                           Prepaid: {inr(s.prepaid)}
//                         </p>
//                       )}
//                     </td>

//                     <td className="px-4 py-4">
//                       {s.baseFee > 0 && s.outstanding <= 0 ? (
//                         <span className="rounded-full bg-emerald-100 px-3 py-1.5 text-xs font-bold text-emerald-700">
//                           Paid
//                         </span>
//                       ) : s.paidAmount > 0 && s.outstanding > 0 ? (
//                         <span className="rounded-full bg-amber-100 px-3 py-1.5 text-xs font-bold text-amber-700">
//                           Partial
//                         </span>
//                       ) : (
//                         <span className="rounded-full bg-red-100 px-3 py-1.5 text-xs font-bold text-red-700">
//                           Unpaid
//                         </span>
//                       )}
//                     </td>

//                     <td className="px-4 py-4 text-slate-600">
//                       {s.payment?.mode || "-"}
//                     </td>

//                     <td className="px-4 py-4 text-slate-600">
//                       {dateLabel(s.payment?.date)}
//                     </td>

//                     <td className="px-4 py-4">
//                       {s.payment ? (
//                         <button
//                           onClick={() => deletePayment(s)}
//                           disabled={saving}
//                           className="rounded-lg px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
//                         >
//                           Delete
//                         </button>
//                       ) : (
//                         <span className="text-xs text-slate-400">
//                           —
//                         </span>
//                       )}
//                     </td>
//                   </tr>
//                 ))}

//                 {!loading && !visible.length && (
//                   <tr>
//                     <td
//                       colSpan="9"
//                       className="px-4 py-10 text-center text-slate-500"
//                     >
//                       No student records found.
//                     </td>
//                   </tr>
//                 )}
//               </tbody>
//             </table>
//           </div>

//           {/* Table Footer */}
//           <div className="grid gap-4 border-t bg-slate-50 p-5 sm:grid-cols-3">
//             <div>
//               <p className="text-xs text-slate-500">
//                 Total Students
//               </p>

//               <p className="mt-1 text-xl font-extrabold text-[#082B4C]">
//                 {allRows.length}
//               </p>
//             </div>

//             <div>
//               <p className="text-xs text-slate-500">
//                 Paid Students
//               </p>

//               <p className="mt-1 text-xl font-extrabold text-emerald-700">
//                 {paidRows.length}
//               </p>
//             </div>

//             <div>
//               <p className="text-xs text-slate-500">
//                 Unpaid Students
//               </p>

//               <p className="mt-1 text-xl font-extrabold text-red-600">
//                 {allRows.length - paidRows.length - partialRows.length}
//               </p>
//             </div>
//           </div>
//         </div>

//         {/* Fee Collection and Payment Distribution */}
//         <div className="grid gap-6 xl:grid-cols-2">

//           {/* Fee Collection Overview */}
//           <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
//             <h2 className="text-lg font-bold text-[#082B4C]">
//               Fee Collection Overview
//             </h2>

//             <p className="mt-1 text-xs text-slate-500">
//               Received vs pending for selected fee type
//             </p>

//             <div className="mt-5 space-y-5">

//               <div>
//                 <div className="mb-2 flex justify-between text-sm">
//                   <span className="font-semibold text-slate-600">
//                     Received
//                   </span>

//                   <b className="text-emerald-700">
//                     {inr(totalReceived)}
//                   </b>
//                 </div>

//                 <div className="h-4 overflow-hidden rounded-full bg-slate-100">
//                   <div
//                     className="h-full bg-emerald-500"
//                     style={{
//                       width: `${Math.min(collection, 100)}%`,
//                     }}
//                   />
//                 </div>
//               </div>

//               <div>
//                 <div className="mb-2 flex justify-between text-sm">
//                   <span className="font-semibold text-slate-600">
//                     Pending
//                   </span>

//                   <b className="text-red-600">
//                     {inr(pending)}
//                   </b>
//                 </div>

//                 <div className="h-4 overflow-hidden rounded-full bg-slate-100">
//                   <div
//                     className="h-full bg-red-400"
//                     style={{
//                       width: `${
//                         totalDue
//                           ? Math.min(
//                               (pending / totalDue) * 100,
//                               100
//                             )
//                           : 0
//                       }%`,
//                     }}
//                   />
//                 </div>
//               </div>

//             </div>
//           </div>

//           {/* Payment Mode Distribution */}
//           <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
//             <h2 className="text-lg font-bold text-[#082B4C]">
//               Payment Mode Distribution
//             </h2>

//             <p className="mt-1 text-xs text-slate-500">
//               Collection breakup by payment method
//             </p>

//             <div className="mt-5 space-y-5">
//               {[
//                 {
//                   label: "Cash",
//                   value: cash,
//                   icon: Banknote,
//                 },
//                 {
//                   label: "UPI",
//                   value: upi,
//                   icon: Smartphone,
//                 },
//                 {
//                   label: "Bank Transfer",
//                   value: bank,
//                   icon: CreditCard,
//                 },
//               ].map((item) => {
//                 const Icon = item.icon;

//                 const pct = totalReceived
//                   ? (item.value / totalReceived) * 100
//                   : 0;

//                 return (
//                   <div key={item.label}>
//                     <div className="mb-2 flex justify-between text-sm">
//                       <span className="flex items-center gap-2 font-semibold text-slate-700">
//                         <Icon size={16} />
//                         {item.label}
//                       </span>

//                       <b>
//                         {inr(item.value)}

//                         <span className="ml-1 text-xs font-normal text-slate-400">
//                           {pct.toFixed(1)}%
//                         </span>
//                       </b>
//                     </div>

//                     <div className="h-3 overflow-hidden rounded-full bg-slate-100">
//                       <div
//                         className="h-full bg-[#082B4C]"
//                         style={{
//                           width: `${pct}%`,
//                         }}
//                       />
//                     </div>
//                   </div>
//                 );
//               })}
//             </div>
//           </div>
//         </div>

//         <p className="text-xs text-slate-400">
//           Student and payment records are loaded from your backend API. Monthly prepaid
//           credits and outstanding balances automatically carry forward. The calculation
//           starts from each students join date, admission date, or record creation date;
//           if none exists, it starts from the selected month. Yearly payments use the
//           YYYY-01 period convention and are calculated separately.
//         </p>

//       </section>
//     </div>
//   );
// }

