
"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  Save,
  IndianRupee,
  Users,
  CheckCircle2,
  Wallet,
  CalendarDays,
  History,
  Printer,
} from "lucide-react";

import AddStudentForm from "../AddStudentForm/AddStudentForm";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const getStudentId = (student) => String(student?._id || student?.id || "");

const classOptions = [
  "KG", "1st", "2nd", "3rd", "4th", "5th",
  "6th", "7th", "8th", "9th", "10th",
];

const months = [
  ["01", "January"], ["02", "February"], ["03", "March"],
  ["04", "April"], ["05", "May"], ["06", "June"],
  ["07", "July"], ["08", "August"], ["09", "September"],
  ["10", "October"], ["11", "November"], ["12", "December"],
];

const paymentModes = ["Cash", "UPI", "Google Pay", "Bank Transfer"];

const field =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-[#E5A000] focus:ring-2 focus:ring-[#E5A000]/20";

const money = (value) =>
  `₹${Number(value || 0).toLocaleString("en-IN")}`;

const getMonthlyFee = (student) =>
  student?.monthlyFee ?? student?.fee ?? student?.monthlyFees ?? 0;

const getYearlyFee = (student) =>
  student?.yearlyFee ?? student?.annualFee ?? student?.yearlyFees ?? 0;

const getStudentFeeType = (student) => {
  const raw = String(
    student?.feeType ??
    student?.feesType ??
    student?.feeFrequency ??
    student?.feePlan ??
    ""
  ).toLowerCase();

  if (raw.includes("year")) return "Yearly";
  if (raw.includes("month")) return "Monthly";

  const monthly = Number(getMonthlyFee(student)) || 0;
  const yearly = Number(getYearlyFee(student)) || 0;

  return yearly > 0 && monthly <= 0 ? "Yearly" : "Monthly";
};

const makePaymentKey = (month, studentId) =>
  `${month}:${studentId}`;

export default function FeesUpdate() {
  const router = useRouter();

  const [authChecked, setAuthChecked] = useState(false);
  const [students, setStudents] = useState([]);
  const [payments, setPayments] = useState({});
  const [studentsLoading, setStudentsLoading] = useState(true);
  const [paymentSaving, setPaymentSaving] = useState(false);
  const [paymentsLoading, setPaymentsLoading] = useState(false);

  const [search, setSearch] = useState("");
  const [classFilter, setClassFilter] = useState("All");
  const [selectedId, setSelectedId] = useState("");

  const [feeType, setFeeType] = useState("Monthly");
  const [paidAmount, setPaidAmount] = useState("");
  const [paidMonth, setPaidMonth] = useState("");
  const [paymentMode, setPaymentMode] = useState("Cash");
  const [paymentDate, setPaymentDate] = useState("");

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [showAddStudent, setShowAddStudent] = useState(false);

  useEffect(() => {
    if (sessionStorage.getItem("scholarpoint_admin") !== "true") {
      router.replace("/adminlogin");
      return;
    }

    let isMounted = true;

    const loadData = async () => {
      try {
        setStudentsLoading(true);

        const token = sessionStorage.getItem("scholarpoint_token");
        const response = await fetch(`${API_URL}/api/students`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          cache: "no-store",
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.message || "Unable to fetch students.");
        }

        if (isMounted) {
          setStudents(Array.isArray(data.students) ? data.students : []);
        }
      } catch (err) {
        console.error("Fees page student API error:", err);
        if (isMounted) {
          setStudents([]);
          setError(err.message || "Unable to load students from server.");
        }
      } finally {
        if (isMounted) {
          setStudentsLoading(false);
          setAuthChecked(true);
        }
      }
    };

    const loadPayments = async () => {
      try {
        setPaymentsLoading(true);
        const token = sessionStorage.getItem("scholarpoint_token");
        const response = await fetch(`${API_URL}/api/payments`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          cache: "no-store",
        });

        const data = await response.json();
        if (!response.ok || !data.success) {
          throw new Error(data.message || "Unable to fetch payment history.");
        }

        const grouped = {};
        (Array.isArray(data.payments) ? data.payments : []).forEach((payment) => {
          const studentId =
            typeof payment.student === "object"
              ? String(payment.student?._id || "")
              : String(payment.student || "");
          if (!studentId || !payment.month) return;

          const key = makePaymentKey(payment.month, studentId);
          if (!grouped[key]) grouped[key] = { amount: 0, entries: [] };

          const entry = {
            id: payment._id,
            amount: Number(payment.amount) || 0,
            mode: payment.mode || "Cash",
            date: payment.paymentDate
              ? new Date(payment.paymentDate).toISOString().slice(0, 10)
              : "",
            feeType: payment.feeType || "Monthly",
            month: payment.month,
          };

          grouped[key].entries.push(entry);
          grouped[key].amount += entry.amount;
          grouped[key].mode = entry.mode;
          grouped[key].date = entry.date;
          grouped[key].feeType = entry.feeType;
        });

        if (isMounted) {
          setPayments(grouped);
          setError("");
        }
      } catch (err) {
        console.error("Fees page payment API error:", err);
        if (isMounted) {
          setPayments({});
          setError(err.message || "Unable to load payment history.");
        }
      } finally {
        if (isMounted) setPaymentsLoading(false);
      }
    };

    loadPayments();
    loadData();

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

    setPaidMonth(currentDate.slice(0, 7));
    setPaymentDate(currentDate);

    const refreshData = () => {
      loadPayments();
      loadData();
    };

    window.addEventListener("storage", refreshData);
    window.addEventListener("scholarpoint-data-change", refreshData);

    return () => {
      isMounted = false;
      window.removeEventListener("storage", refreshData);
      window.removeEventListener("scholarpoint-data-change", refreshData);
    };
  }, [router]);

  // AddStudentForm already saves the student through POST /api/students.
  // This callback only syncs the returned MongoDB record into this page.
  const handleAddStudent = (newStudent) => {
    if (!newStudent) return;

    const newId = getStudentId(newStudent);
    setStudents((prev) => {
      const exists = prev.some((student) => getStudentId(student) === newId);
      return exists
        ? prev.map((student) =>
            getStudentId(student) === newId ? newStudent : student
          )
        : [newStudent, ...prev];
    });

    setSelectedId(newId);
    setShowAddStudent(false);
    setMessage("Student added successfully.");
    setError("");
    window.dispatchEvent(new Event("scholarpoint-data-change"));
  };

  const visibleStudents = useMemo(() => {
    const q = search.trim().toLowerCase();

    return students.filter((student) => {
      const values = [
        student.name,
        student.phone,
        student.parentPhone,
        getStudentId(student),
        student.admissionNo,
      ];

      const matchesSearch =
        !q ||
        values.some((value) =>
          String(value ?? "").toLowerCase().includes(q)
        );

      return (
        matchesSearch &&
        (classFilter === "All" || student.cls === classFilter)
      );
    });
  }, [students, search, classFilter]);

  const selectedStudent = students.find(
    (student) => getStudentId(student) === selectedId
  );

  const selectedFeeType = selectedStudent
    ? getStudentFeeType(selectedStudent)
    : feeType;

  const selectedFee = selectedStudent
    ? Number(
        selectedFeeType === "Monthly"
          ? getMonthlyFee(selectedStudent)
          : getYearlyFee(selectedStudent)
      ) || 0
    : 0;

  const totalPaidByStudent = selectedStudent
    ? Object.entries(payments).reduce(
        (total, [key, record]) => {
          if (
            !key.endsWith(`:${getStudentId(selectedStudent)}`) ||
            !record
          ) {
            return total;
          }

          if (Array.isArray(record.entries)) {
            return (
              total +
              record.entries.reduce(
                (sum, entry) =>
                  sum + (Number(entry.amount) || 0),
                0
              )
            );
          }

          return total + (Number(record.amount) || 0);
        },
        0
      )
    : 0;

  const selectedMonthPayments = selectedStudent
    ? payments[makePaymentKey(paidMonth, getStudentId(selectedStudent))]
    : null;

  const paymentHistory = selectedMonthPayments
    ? Array.isArray(selectedMonthPayments.entries)
      ? selectedMonthPayments.entries
      : selectedMonthPayments.mode || selectedMonthPayments.amount
        ? [{ ...selectedMonthPayments }]
        : []
    : [];

  const paidForSelectedMonth = paymentHistory
    .filter((item) => (item.feeType || "Monthly") === selectedFeeType)
    .reduce((sum, item) => sum + (Number(item.amount) || 0), 0);

  // Carry forward the running balance from earlier months.
  // Positive = prepaid credit; negative = outstanding dues.
  const getMonthNumber = (month) => {
    const [year, mm] = String(month || "").split("-").map(Number);
    return year && mm ? year * 12 + mm : 0;
  };

  const selectedMonthNumber = getMonthNumber(paidMonth);
  const studentPaymentMonths = selectedStudent
    ? Object.entries(payments)
        .filter(([key, record]) => {
          if (!key.endsWith(`:${getStudentId(selectedStudent)}`)) return false;
          const entries = Array.isArray(record?.entries) ? record.entries : [];
          return entries.some(
            (entry) => (entry.feeType || "Monthly") === selectedFeeType
          );
        })
        .map(([key]) => key.split(":")[0])
        .filter((month) => getMonthNumber(month) > 0)
    : [];

  const earliestPaymentMonth = studentPaymentMonths.length
    ? Math.min(...studentPaymentMonths.map(getMonthNumber))
    : selectedMonthNumber;

  let previousMonthCarry = 0;

  if (
    selectedFeeType === "Monthly" &&
    selectedMonthNumber > 0 &&
    earliestPaymentMonth > 0 &&
    selectedMonthNumber > earliestPaymentMonth
  ) {
    for (
      let monthNumber = earliestPaymentMonth;
      monthNumber < selectedMonthNumber;
      monthNumber += 1
    ) {
      const year = Math.floor((monthNumber - 1) / 12);
      const month = String(((monthNumber - 1) % 12) + 1).padStart(2, "0");
      const monthKey = `${year}-${month}`;
      const record = payments[
        makePaymentKey(monthKey, getStudentId(selectedStudent))
      ];
      const entries = Array.isArray(record?.entries) ? record.entries : [];
      const monthPaid = entries
        .filter((entry) => (entry.feeType || "Monthly") === "Monthly")
        .reduce((sum, entry) => sum + (Number(entry.amount) || 0), 0);

      // Include every intervening month, even when no payment was recorded.
      previousMonthCarry += monthPaid - selectedFee;
    }
  }

  const previousPrepaid = Math.max(0, previousMonthCarry);
  const previousOutstanding = Math.max(0, -previousMonthCarry);
  const prepaidAdjustedThisMonth = Math.min(previousPrepaid, selectedFee);
  const amountDueThisMonth = Math.max(
    0,
    selectedFee + previousOutstanding - previousPrepaid
  );
  const currentMonthNet =
    previousMonthCarry + paidForSelectedMonth + (Number(paidAmount) || 0) - selectedFee;
  const prepaidForSelectedMonth = Math.max(0, currentMonthNet);
  const outstandingForSelectedMonth = Math.max(0, -currentMonthNet);

  // Build a complete month-by-month ledger for the selected student.
  const allMonthsHistory = useMemo(() => {
    if (!selectedStudent || !paidMonth) return [];

    const studentId = getStudentId(selectedStudent);
    const paymentMonths = Object.keys(payments)
      .filter((key) => key.endsWith(`:${studentId}`))
      .map((key) => key.split(":")[0])
      .filter((month) => getMonthNumber(month) > 0);

    const admissionDate = selectedStudent.admissionDate
      ? new Date(selectedStudent.admissionDate)
      : null;
    const admissionMonth = admissionDate && !Number.isNaN(admissionDate.getTime())
      ? getMonthNumber(
          `${admissionDate.getFullYear()}-${String(admissionDate.getMonth() + 1).padStart(2, "0")}`
        )
      : 0;
    const firstMonthCandidates = [
      ...paymentMonths.map(getMonthNumber),
      admissionMonth,
    ].filter((value) => value > 0);
    const firstMonth = firstMonthCandidates.length
      ? Math.min(...firstMonthCandidates)
      : selectedMonthNumber;

    const nowParts = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
    }).format(new Date());
    const lastMonth = Math.max(
      selectedMonthNumber,
      getMonthNumber(nowParts)
    );

    if (!firstMonth || lastMonth < firstMonth) return [];

    let runningBalance = 0;
    const rows = [];

    for (let monthNumber = firstMonth; monthNumber <= lastMonth; monthNumber += 1) {
      const year = Math.floor((monthNumber - 1) / 12);
      const month = String(((monthNumber - 1) % 12) + 1).padStart(2, "0");
      const monthKey = `${year}-${month}`;
      const record = payments[makePaymentKey(monthKey, studentId)];
      const entries = (Array.isArray(record?.entries) ? record.entries : [])
        .filter((entry) => (entry.feeType || "Monthly") === selectedFeeType)
        .sort((a, b) => String(a.date || "").localeCompare(String(b.date || "")));

      const openingBalance = runningBalance;
      const feeAmount = selectedFee;
      const monthPaid = entries.reduce(
        (sum, entry) => sum + (Number(entry.amount) || 0),
        0
      );
      runningBalance = openingBalance + monthPaid - feeAmount;

      rows.push({
        month: monthKey,
        fee: feeAmount,
        openingBalance,
        payable: Math.max(0, feeAmount - openingBalance),
        paid: monthPaid,
        prepaid: Math.max(0, runningBalance),
        outstanding: Math.max(0, -runningBalance),
        entries,
      });
    }

    return rows.reverse();
  }, [selectedStudent, paidMonth, payments, selectedFeeType, selectedFee, selectedMonthNumber]);

  const selectStudent = (id) => {
    const student = students.find(
      (item) => getStudentId(item) === String(id)
    );

    setSelectedId(String(id));
    setFeeType(getStudentFeeType(student));
    setPaidAmount("");
    setMessage("");
    setError("");
  };

  // Save payment through the MongoDB Payment API
  const savePayment = async () => {
    setMessage("");
    setError("");

    if (!selectedStudent) {
      setError("Please select a student first.");
      return;
    }

    const amount = Number(paidAmount);
    if (!paidAmount.trim() || !Number.isFinite(amount) || amount <= 0) {
      setError("Enter a valid payment amount greater than zero.");
      return;
    }

    if (!paidMonth || !/^\d{4}-(0[1-9]|1[0-2])$/.test(paidMonth)) {
      setError("Please select a valid fee month and year.");
      return;
    }

    if (!paymentDate) {
      setError("Please select the payment date.");
      return;
    }

    try {
      setPaymentSaving(true);
      const token = sessionStorage.getItem("scholarpoint_token");
      const response = await fetch(`${API_URL}/api/payments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          studentId: getStudentId(selectedStudent),
          amount,
          mode: paymentMode,
          paymentDate,
          feeType: selectedFeeType,
          month: paidMonth,
          note: "",
        }),
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to save payment.");
      }

      setPaidAmount("");
      await loadPaymentsForCurrentSelection();
      setMessage(data.message || "Payment saved successfully.");
      window.dispatchEvent(new Event("scholarpoint-data-change"));
    } catch (err) {
      console.error("Save payment API error:", err);
      setError(err.message || "Unable to save payment. Please try again.");
    } finally {
      setPaymentSaving(false);
    }
  };

  const loadPaymentsForCurrentSelection = async () => {
    try {
      const token = sessionStorage.getItem("scholarpoint_token");
      const response = await fetch(`${API_URL}/api/payments`, {
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        cache: "no-store",
      });
      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to refresh payment history.");
      }

      const grouped = {};
      (Array.isArray(data.payments) ? data.payments : []).forEach((payment) => {
        const studentId =
          typeof payment.student === "object"
            ? String(payment.student?._id || "")
            : String(payment.student || "");
        if (!studentId || !payment.month) return;

        const key = makePaymentKey(payment.month, studentId);
        if (!grouped[key]) grouped[key] = { amount: 0, entries: [] };
        const entry = {
          id: payment._id,
          amount: Number(payment.amount) || 0,
          mode: payment.mode || "Cash",
          date: payment.paymentDate
            ? new Date(payment.paymentDate).toISOString().slice(0, 10)
            : "",
          feeType: payment.feeType || "Monthly",
          month: payment.month,
        };
        grouped[key].entries.push(entry);
        grouped[key].amount += entry.amount;
        grouped[key].mode = entry.mode;
        grouped[key].date = entry.date;
        grouped[key].feeType = entry.feeType;
      });
      setPayments(grouped);
    } catch (err) {
      setError(err.message || "Unable to refresh payment history.");
    }
  };

  const printReceipt = (entry) => {
    if (!selectedStudent || !entry) return;

    const escapeHtml = (value) =>
      String(value ?? "").replace(/[&<>"']/g, (char) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      }[char]));

    const receiptNo = entry.id || `SP-${entry.month || paidMonth}-${Date.now()}`;
    const monthLabel = (() => {
      const [year, mm] = String(entry.month || paidMonth).split("-");
      return `${months.find(([m]) => m === mm)?.[1] || mm} ${year}`;
    })();

    const printWindow = window.open("", "_blank", "width=760,height=850");
    if (!printWindow) {
      setError("Receipt popup blocked. Please allow popups and try again.");
      return;
    }

    printWindow.document.write(`
      <!doctype html>
      <html>
        <head>
          <title>Fee Receipt - ${escapeHtml(receiptNo)}</title>
          <meta charset="utf-8" />
          <style>
            * { box-sizing: border-box; }
            body { font-family: Arial, sans-serif; color: #1e293b; padding: 32px; }
            .receipt { max-width: 680px; margin: auto; border: 2px solid #082B4C; padding: 28px; }
            .head { text-align: center; border-bottom: 3px solid #E5A000; padding-bottom: 18px; }
            h1 { color: #082B4C; margin: 0 0 6px; font-size: 27px; }
            .muted { color: #64748b; font-size: 12px; }
            .title { text-align: center; margin: 22px 0; color: #082B4C; font-size: 18px; font-weight: bold; letter-spacing: 1px; }
            .meta { display: flex; justify-content: space-between; gap: 16px; font-size: 13px; margin-bottom: 18px; }
            table { width: 100%; border-collapse: collapse; margin-top: 14px; }
            td { padding: 12px 10px; border: 1px solid #cbd5e1; font-size: 14px; }
            td:first-child { width: 42%; background: #f8fafc; font-weight: bold; }
            .amount { margin-top: 18px; padding: 16px; background: #fef3c7; color: #082B4C; font-size: 22px; font-weight: bold; text-align: right; }
            .foot { display: flex; justify-content: space-between; margin-top: 65px; font-size: 12px; }
            @media print { body { padding: 0; } .receipt { border: 2px solid #082B4C; } }
          </style>
        </head>
        <body>
          <div class="receipt">
            <div class="head">
              <h1>SCHOLAR POINT</h1>
              <div class="muted">Tuition Classes · Fee Payment Receipt</div>
            </div>
            <div class="title">PAYMENT RECEIPT</div>
            <div class="meta">
              <span><b>Receipt No:</b> ${escapeHtml(receiptNo)}</span>
              <span><b>Date:</b> ${escapeHtml(entry.date || "—")}</span>
            </div>
            <table>
              <tr><td>Student Name</td><td>${escapeHtml(selectedStudent.name)}</td></tr>
              <tr><td>Class</td><td>${escapeHtml(selectedStudent.cls || "—")}</td></tr>
              <tr><td>Parent / Contact</td><td>${escapeHtml(selectedStudent.parentName || selectedStudent.parentPhone || selectedStudent.phone || "—")}</td></tr>
              <tr><td>Fee Month</td><td>${escapeHtml(monthLabel)}</td></tr>
              <tr><td>Fee Type</td><td>${escapeHtml(entry.feeType || selectedFeeType)}</td></tr>
              <tr><td>Payment Mode</td><td>${escapeHtml(entry.mode || "—")}</td></tr>
            </table>
            <div class="amount">Amount Received: ${escapeHtml(money(entry.amount))}</div>
            <div class="foot">
              <span>Thank you for your payment.</span>
              <span>Authorized Signature</span>
            </div>
          </div>
          <script>window.onload = () => window.print();</script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  if (!authChecked) return null;

  return (
    <div className="min-h-screen bg-slate-100">

      {/* Add Student Form */}
      {showAddStudent && (
        <AddStudentForm
          onClose={() => setShowAddStudent(false)}
          onSave={handleAddStudent}
        />
      )}

      <section className="space-y-6 p-4 sm:p-6 lg:p-8">

        {/* Header */}
        <div className="rounded-2xl bg-[#082B4C] p-6 text-white">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-extrabold">
                Fees Update & Payment Entry
              </h1>

              <p className="mt-1 text-sm text-blue-100">
                Update student fees and record monthly or yearly fee payments.
              </p>
            </div>

            <div className="flex items-center gap-2 rounded-xl bg-white/10 px-4 py-3">
              <Users size={20} className="text-[#E5A000]" />

              <div>
                <p className="text-xl font-bold">{students.length}</p>
                <p className="text-xs text-blue-100">Total students</p>
              </div>
            </div>
          </div>
        </div>

        {/* Main Grid */}
        <div className="grid gap-6 xl:grid-cols-[1.05fr_1fr]">

          {/* Student Selection */}
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="border-b border-slate-100 p-5">
              <h2 className="font-bold text-[#082B4C]">
                Select Student
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Search by student name, mobile number or admission number.
              </p>

              <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_150px]">
                <div className="relative">
                  <Search
                    size={17}
                    className="absolute left-3 top-3 text-slate-400"
                  />

                  <input
                    className={`${field} pl-9`}
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search student..."
                  />
                </div>

                <select
                  className={field}
                  value={classFilter}
                  onChange={(e) => setClassFilter(e.target.value)}
                >
                  <option value="All">All classes</option>

                  {classOptions.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="max-h-[620px] overflow-y-auto">
              {studentsLoading ? (
                <p className="p-8 text-center text-sm text-slate-500">
                  Loading students from database...
                </p>
              ) : visibleStudents.length ? (
                visibleStudents.map((student) => {
                  const active =
                    getStudentId(student) === selectedId;

                  return (
                    <button
                      key={getStudentId(student)}
                      type="button"
                      onClick={() => selectStudent(getStudentId(student))}
                      className={`flex w-full items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 text-left transition hover:bg-amber-50 ${
                        active
                          ? "bg-amber-50 ring-1 ring-inset ring-[#E5A000]"
                          : ""
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-[#082B4C]">
                          {student.name || "Unnamed Student"}
                        </p>

                        <p className="mt-1 text-xs text-slate-500">
                          {student.cls || "Class not set"} ·{" "}
                          {student.phone || "Mobile not set"}
                        </p>
                      </div>

                      <div className="shrink-0 text-right">
                        <p className="text-xs text-slate-500">
                          {getStudentFeeType(student)} Fee
                        </p>

                        <p className="text-sm font-bold text-slate-700">
                          {money(
                            getStudentFeeType(student) === "Monthly"
                              ? getMonthlyFee(student)
                              : getYearlyFee(student)
                          )}
                        </p>
                      </div>
                    </button>
                  );
                })
              ) : (
                <p className="p-8 text-center text-sm text-slate-500">
                  {students.length
                    ? "No students match your search."
                    : "No student records found. Add students from Student Details first."}
                </p>
              )}
            </div>
          </div>

          {/* Right Section */}
          <div className="space-y-6">

            {/* Fee Details */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-4">
                <h2 className="font-bold text-[#082B4C]">
                  Update Fee Details
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  Selected student’s current fee structure.
                </p>
              </div>

              {selectedStudent ? (
                <>
                  <div className="mb-4 rounded-xl bg-slate-50 p-4">
                    <p className="text-xs text-slate-500">
                      Name of Student
                    </p>

                    <p className="mt-1 text-lg font-extrabold text-[#082B4C]">
                      {selectedStudent.name || "Unnamed Student"}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      {selectedStudent.cls || "Class not set"} ·{" "}
                      {selectedStudent.phone || "Mobile not set"}
                    </p>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Student Fee Type
                      </p>

                      <p className="mt-1 text-sm font-bold text-[#082B4C]">
                        {selectedFeeType} Fee
                      </p>

                      <p className="mt-2 text-2xl font-extrabold text-[#082B4C]">
                        {money(selectedFee)}
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        Fee from student profile; cannot be edited here.
                      </p>
                    </div>

                    <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                      <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
                        Total Fees Paid
                      </p>

                      <p className="mt-1 text-sm font-bold text-emerald-800">
                        All recorded payments
                      </p>

                      <p className="mt-2 text-2xl font-extrabold text-emerald-800">
                        {money(totalPaidByStudent)}
                      </p>

                      <p className="mt-1 text-xs text-emerald-700">
                        Total received from this student.
                      </p>
                    </div>
                  </div>
                </>
              ) : (
                <div className="rounded-xl border border-dashed border-slate-300 px-5 py-10 text-center">
                  <IndianRupee
                    size={28}
                    className="mx-auto text-slate-300"
                  />

                  <p className="mt-3 text-sm font-semibold text-slate-600">
                    Select a student first
                  </p>
                </div>
              )}
            </div>

            {/* Receive Payment */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="mb-4 flex items-center gap-2">
                <Wallet size={19} className="text-[#E5A000]" />

                <div>
                  <h2 className="font-bold text-[#082B4C]">
                    Receive Fee Payment
                  </h2>

                  <p className="text-xs text-slate-500">
                    Enter the amount received from the selected student.
                  </p>
                </div>
              </div>

              {selectedStudent ? (
                <>
                  <div className="mb-4 rounded-xl bg-blue-50 p-3">
                    <p className="text-xs text-slate-500">
                      {selectedFeeType} Fee
                    </p>

                    <p className="mt-1 text-lg font-extrabold text-[#082B4C]">
                      {money(selectedFee)}
                    </p>
                  </div>

                  <div className="space-y-4">
                    <label className="block">
                      <span className="mb-1.5 block text-sm font-semibold text-slate-700">
                        Amount Paid (₹)
                      </span>

                      <div className="relative">
                        <IndianRupee
                          size={16}
                          className="absolute left-3 top-3 text-slate-400"
                        />

                        <input
                          className={`${field} pl-9`}
                          type="number"
                          min="1"
                          step="0.01"
                          value={paidAmount}
                          onChange={(e) =>
                            setPaidAmount(e.target.value)
                          }
                          placeholder="Enter amount received"
                        />
                      </div>
                    </label>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <label className="block">
                        <span className="mb-1.5 block text-sm font-semibold text-slate-700">
                          Which Month?
                        </span>

                        <select
                          className={field}
                          value={paidMonth.slice(5, 7)}
                          onChange={(e) =>
                            setPaidMonth((prev) => {
                              const year = prev.slice(0, 4) || String(new Date().getFullYear());
                              return `${year}-${e.target.value}`;
                            })
                          }
                        >
                          {months.map(([value, label]) => (
                            <option key={value} value={value}>
                              {label}
                            </option>
                          ))}
                        </select>
                      </label>

                      <label className="block">
                        <span className="mb-1.5 block text-sm font-semibold text-slate-700">
                          Year
                        </span>

                        <input
                          className={field}
                          type="number"
                          min="2020"
                          max="2100"
                          value={paidMonth.slice(0, 4)}
                          onChange={(e) =>
                            setPaidMonth((prev) => {
                              const month = prev.slice(5, 7) || "01";
                              const year = e.target.value;
                              return year ? `${year}-${month}` : "";
                            })
                          }
                        />
                      </label>
                    </div>

                    <label className="block">
                      <span className="mb-1.5 block text-sm font-semibold text-slate-700">
                        Payment Mode
                      </span>

                      <select
                        className={field}
                        value={paymentMode}
                        onChange={(e) =>
                          setPaymentMode(e.target.value)
                        }
                      >
                        {paymentModes.map((mode) => (
                          <option key={mode}>{mode}</option>
                        ))}
                      </select>
                    </label>

                    <label className="block">
                      <span className="mb-1.5 block text-sm font-semibold text-slate-700">
                        Payment Date
                      </span>

                      <div className="relative">
                        <CalendarDays
                          size={16}
                          className="absolute left-3 top-3 text-slate-400"
                        />

                        <input
                          className={`${field} pl-9`}
                          type="date"
                          value={paymentDate}
                          onChange={(e) =>
                            setPaymentDate(e.target.value)
                          }
                        />
                      </div>
                    </label>
                  </div>

                  <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-slate-500">
                        Selected {selectedFeeType.toLowerCase()} fee
                      </span>

                      <strong className="text-[#082B4C]">
                        {money(selectedFee)}
                      </strong>
                    </div>

                    <div className="mt-2 flex items-center justify-between text-sm">
                      <span className="text-slate-500">
                        Already paid for selected month
                      </span>

                      <strong className="text-emerald-700">
                        {money(paidForSelectedMonth)}
                      </strong>
                    </div>

                    <div className="mt-2 flex items-center justify-between text-sm">
                      <span className="text-slate-500">
                        Previous outstanding
                      </span>
                      <strong className="text-red-700">
                        {money(previousOutstanding)}
                      </strong>
                    </div>

                    <div className="mt-2 flex items-center justify-between text-sm">
                      <span className="text-slate-500">
                        Previous prepaid adjusted
                      </span>
                      <strong className="text-emerald-700">
                        {money(prepaidAdjustedThisMonth)}
                      </strong>
                    </div>

                    <div className="mt-2 flex items-center justify-between border-t border-slate-200 pt-2 text-sm">
                      <span className="font-semibold text-slate-700">
                        This month's payable (after adjustment)
                      </span>
                      <strong className="text-[#082B4C]">
                        {money(amountDueThisMonth)}
                      </strong>
                    </div>

                    <div className="mt-2 flex items-center justify-between text-sm">
                      <span className="font-semibold text-slate-700">
                        Outstanding after this payment
                      </span>
                      <strong className={outstandingForSelectedMonth > 0 ? "text-red-700" : "text-slate-500"}>
                        {money(outstandingForSelectedMonth)}
                      </strong>
                    </div>

                    <div className="mt-2 flex items-center justify-between text-sm">
                      <span className="font-semibold text-slate-700">
                        Prepaid for next month
                      </span>
                      <strong className={prepaidForSelectedMonth > 0 ? "text-emerald-700" : "text-slate-500"}>
                        {money(prepaidForSelectedMonth)}
                      </strong>
                    </div>

                    <p className="mt-2 text-xs text-slate-500">
                      {outstandingForSelectedMonth > 0
                        ? "Outstanding balance will be added to next month's payable."
                        : prepaidForSelectedMonth > 0
                          ? "Prepaid balance will be deducted from next month's payable."
                          : "This month's fee is fully settled."}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={savePayment}
                    disabled={paymentSaving}
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-[#E5A000] px-4 py-3 text-sm font-bold text-[#082B4C] hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <Save size={17} />
                    {paymentSaving ? "Saving Payment..." : "Save Payment"}
                  </button>

                  {/* Complete Month-wise Fee History */}
                  <div className="mt-5 border-t border-slate-100 pt-4">
                    <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <History size={17} className="text-slate-500" />
                        <h3 className="text-sm font-bold text-[#082B4C]">
                          Complete Fee History
                        </h3>
                      </div>
                      <span className="text-xs text-slate-500">
                        All available months · Latest first
                      </span>
                    </div>

                    {paymentsLoading ? (
                      <p className="rounded-lg bg-slate-50 p-3 text-xs text-slate-500">
                        Loading complete fee history...
                      </p>
                    ) : allMonthsHistory.length ? (
                      <div className="overflow-x-auto rounded-xl border border-slate-200">
                        <table className="min-w-[760px] w-full text-left text-xs">
                          <thead className="bg-[#082B4C] text-white">
                            <tr>
                              <th className="px-3 py-3">Month</th>
                              <th className="px-3 py-3">Fee</th>
                              <th className="px-3 py-3">Opening Balance</th>
                              <th className="px-3 py-3">Paid</th>
                              <th className="px-3 py-3">Prepaid</th>
                              <th className="px-3 py-3">Outstanding</th>
                              <th className="px-3 py-3">Receipts</th>
                            </tr>
                          </thead>
                          <tbody>
                            {allMonthsHistory.map((row) => {
                              const [year, mm] = row.month.split("-");
                              const monthLabel = `${months.find(([m]) => m === mm)?.[1] || mm} ${year}`;
                              return (
                                <tr key={row.month} className="border-t border-slate-100 even:bg-slate-50">
                                  <td className="whitespace-nowrap px-3 py-3 font-semibold text-[#082B4C]">
                                    {monthLabel}
                                  </td>
                                  <td className="whitespace-nowrap px-3 py-3">{money(row.fee)}</td>
                                  <td className={`whitespace-nowrap px-3 py-3 ${row.openingBalance < 0 ? "text-red-700" : "text-emerald-700"}`}>
                                    {row.openingBalance < 0 ? `-${money(Math.abs(row.openingBalance))}` : money(row.openingBalance)}
                                  </td>
                                  <td className="whitespace-nowrap px-3 py-3 font-semibold text-emerald-700">
                                    {money(row.paid)}
                                  </td>
                                  <td className="whitespace-nowrap px-3 py-3 font-semibold text-emerald-700">
                                    {money(row.prepaid)}
                                  </td>
                                  <td className="whitespace-nowrap px-3 py-3 font-semibold text-red-700">
                                    {money(row.outstanding)}
                                  </td>
                                  <td className="px-3 py-3">
                                    {row.entries.length ? (
                                      <div className="flex flex-col gap-1.5">
                                        {row.entries.map((entry, index) => (
                                          <button
                                            key={entry.id || index}
                                            type="button"
                                            onClick={() => printReceipt(entry)}
                                            className="inline-flex w-fit items-center gap-1 rounded-md border border-[#E5A000] px-2 py-1 font-semibold text-[#082B4C] hover:bg-amber-50"
                                          >
                                            <Printer size={13} />
                                            Receipt {index + 1}
                                          </button>
                                        ))}
                                      </div>
                                    ) : (
                                      <span className="text-slate-400">No payment</span>
                                    )}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <p className="rounded-lg bg-slate-50 p-3 text-xs text-slate-500">
                        No fee history found for this student yet.
                      </p>
                    )}

                    <p className="mt-2 text-xs text-slate-500">
                      Receipt opens in a print-ready window. Choose Save as PDF in the print dialog to keep a PDF copy.
                    </p>
                  </div>
                </>
              ) : (
                <div className="rounded-xl border border-dashed border-slate-300 px-5 py-10 text-center">
                  <Wallet
                    size={28}
                    className="mx-auto text-slate-300"
                  />

                  <p className="mt-3 text-sm font-semibold text-slate-600">
                    Select a student to receive payment
                  </p>
                </div>
              )}
            </div>

            {error && (
              <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
                {error}
              </p>
            )}

            {message && (
              <p className="flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-700">
                <CheckCircle2 size={17} />
                {message}
              </p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}


// "use client";

// import { useEffect, useMemo, useState } from "react";
// import { useRouter } from "next/navigation";
// import {
//   Search,
//   Save,
//   IndianRupee,
//   Users,
//   CheckCircle2,
//   Wallet,
//   CalendarDays,
//   History,
// } from "lucide-react";

// import AddStudentForm from "../AddStudentForm/AddStudentForm";

// const STUDENTS_KEY = "scholarpoint_students_v1";
// const PAYMENTS_KEY = "scholarpoint_payments_v1";

// const classOptions = [
//   "KG", "1st", "2nd", "3rd", "4th", "5th",
//   "6th", "7th", "8th", "9th", "10th",
// ];

// const months = [
//   ["01", "January"], ["02", "February"], ["03", "March"],
//   ["04", "April"], ["05", "May"], ["06", "June"],
//   ["07", "July"], ["08", "August"], ["09", "September"],
//   ["10", "October"], ["11", "November"], ["12", "December"],
// ];

// const paymentModes = ["Cash", "UPI", "Google Pay", "Bank Transfer"];

// const field =
//   "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-[#E5A000] focus:ring-2 focus:ring-[#E5A000]/20";

// const money = (value) =>
//   `₹${Number(value || 0).toLocaleString("en-IN")}`;

// const getMonthlyFee = (student) =>
//   student?.monthlyFee ?? student?.fee ?? student?.monthlyFees ?? 0;

// const getYearlyFee = (student) =>
//   student?.yearlyFee ?? student?.annualFee ?? student?.yearlyFees ?? 0;

// const getStudentFeeType = (student) => {
//   const raw = String(
//     student?.feeType ??
//     student?.feesType ??
//     student?.feeFrequency ??
//     student?.feePlan ??
//     ""
//   ).toLowerCase();

//   if (raw.includes("year")) return "Yearly";
//   if (raw.includes("month")) return "Monthly";

//   const monthly = Number(getMonthlyFee(student)) || 0;
//   const yearly = Number(getYearlyFee(student)) || 0;

//   return yearly > 0 && monthly <= 0 ? "Yearly" : "Monthly";
// };

// const makePaymentKey = (month, studentId) =>
//   `${month}:${studentId}`;

// export default function FeesUpdate() {
//   const router = useRouter();

//   const [authChecked, setAuthChecked] = useState(false);
//   const [students, setStudents] = useState([]);
//   const [payments, setPayments] = useState({});

//   const [search, setSearch] = useState("");
//   const [classFilter, setClassFilter] = useState("All");
//   const [selectedId, setSelectedId] = useState("");

//   const [feeType, setFeeType] = useState("Monthly");
//   const [paidAmount, setPaidAmount] = useState("");
//   const [paidMonth, setPaidMonth] = useState("");
//   const [paymentMode, setPaymentMode] = useState("Cash");
//   const [paymentDate, setPaymentDate] = useState("");

//   const [message, setMessage] = useState("");
//   const [error, setError] = useState("");
//   const [showAddStudent, setShowAddStudent] = useState(false);

//   useEffect(() => {
//     if (sessionStorage.getItem("scholarpoint_admin") !== "true") {
//       router.replace("/adminlogin");
//       return;
//     }

//     const loadData = () => {
//       try {
//         const savedStudents = JSON.parse(
//           localStorage.getItem(STUDENTS_KEY) || "[]"
//         );

//         const savedPayments = JSON.parse(
//           localStorage.getItem(PAYMENTS_KEY) || "{}"
//         );

//         setStudents(
//           Array.isArray(savedStudents) ? savedStudents : []
//         );

//         setPayments(
//           savedPayments && typeof savedPayments === "object"
//             ? savedPayments
//             : {}
//         );
//       } catch {
//         setStudents([]);
//         setPayments({});
//       }
//     };

//     loadData();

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

//     setPaidMonth(currentDate.slice(0, 7));
//     setPaymentDate(currentDate);
//     setAuthChecked(true);

//     window.addEventListener("storage", loadData);
//     window.addEventListener("scholarpoint-data-change", loadData);

//     return () => {
//       window.removeEventListener("storage", loadData);
//       window.removeEventListener("scholarpoint-data-change", loadData);
//     };
//   }, [router]);

//   // Add Student
//   const handleAddStudent = (newStudent) => {
//     try {
//       const existing = JSON.parse(
//         localStorage.getItem(STUDENTS_KEY) || "[]"
//       );

//       const safeStudents = Array.isArray(existing) ? existing : [];
//       const nextNumber = safeStudents.length + 1;

//       const studentToSave = {
//         ...newStudent,
//         admissionNo:
//           newStudent.admissionNo ||
//           `SP-${String(nextNumber).padStart(3, "0")}`,
//         status: newStudent.status || "Active",
//         active: true,
//       };

//       const updated = [...safeStudents, studentToSave];

//       localStorage.setItem(
//         STUDENTS_KEY,
//         JSON.stringify(updated)
//       );

//       setStudents(updated);
//       setSelectedId(String(studentToSave.id));
//       setShowAddStudent(false);
//       setMessage("Student added successfully.");
//       setError("");

//       window.dispatchEvent(
//         new Event("scholarpoint-data-change")
//       );
//     } catch {
//       setError(
//         "Unable to save student. Please check browser storage."
//       );
//     }
//   };

//   const visibleStudents = useMemo(() => {
//     const q = search.trim().toLowerCase();

//     return students.filter((student) => {
//       const values = [
//         student.name,
//         student.phone,
//         student.parentPhone,
//         student.id,
//         student.admissionNo,
//       ];

//       const matchesSearch =
//         !q ||
//         values.some((value) =>
//           String(value ?? "").toLowerCase().includes(q)
//         );

//       return (
//         matchesSearch &&
//         (classFilter === "All" || student.cls === classFilter)
//       );
//     });
//   }, [students, search, classFilter]);

//   const selectedStudent = students.find(
//     (student) => String(student.id) === selectedId
//   );

//   const selectedFeeType = selectedStudent
//     ? getStudentFeeType(selectedStudent)
//     : feeType;

//   const selectedFee = selectedStudent
//     ? Number(
//         selectedFeeType === "Monthly"
//           ? getMonthlyFee(selectedStudent)
//           : getYearlyFee(selectedStudent)
//       ) || 0
//     : 0;

//   const totalPaidByStudent = selectedStudent
//     ? Object.entries(payments).reduce(
//         (total, [key, record]) => {
//           if (
//             !key.endsWith(`:${selectedStudent.id}`) ||
//             !record
//           ) {
//             return total;
//           }

//           if (Array.isArray(record.entries)) {
//             return (
//               total +
//               record.entries.reduce(
//                 (sum, entry) =>
//                   sum + (Number(entry.amount) || 0),
//                 0
//               )
//             );
//           }

//           return total + (Number(record.amount) || 0);
//         },
//         0
//       )
//     : 0;

//   const selectedMonthPayments = selectedStudent
//     ? payments[makePaymentKey(paidMonth, selectedStudent.id)]
//     : null;

//   const paymentHistory = selectedMonthPayments
//     ? Array.isArray(selectedMonthPayments.entries)
//       ? selectedMonthPayments.entries
//       : selectedMonthPayments.mode || selectedMonthPayments.amount
//         ? [{ ...selectedMonthPayments }]
//         : []
//     : [];

//   const paidForSelectedMonth = paymentHistory.reduce(
//     (sum, item) => sum + (Number(item.amount) || 0),
//     0
//   );

//   const balanceForSelectedMonth = Math.max(
//     0,
//     selectedFee - paidForSelectedMonth
//   );

//   const selectStudent = (id) => {
//     const student = students.find(
//       (item) => String(item.id) === String(id)
//     );

//     setSelectedId(String(id));
//     setFeeType(getStudentFeeType(student));
//     setPaidAmount("");
//     setMessage("");
//     setError("");
//   };

//   // Save Payment
//   const savePayment = () => {
//     setMessage("");
//     setError("");

//     if (!selectedStudent) {
//       return setError("Please select a student first.");
//     }

//     const amount = Number(paidAmount);

//     if (
//       !paidAmount.trim() ||
//       !Number.isFinite(amount) ||
//       amount <= 0
//     ) {
//       return setError(
//         "Enter a valid payment amount greater than zero."
//       );
//     }

//     if (!paidMonth) {
//       return setError("Please select the fee month.");
//     }

//     if (!paymentDate) {
//       return setError("Please select the payment date.");
//     }

//     const key = makePaymentKey(
//       paidMonth,
//       selectedStudent.id
//     );

//     const existing = payments[key] || {};

//     const previousEntries = Array.isArray(existing.entries)
//       ? existing.entries
//       : existing.mode || existing.amount
//         ? [
//             {
//               amount:
//                 Number(existing.amount) ||
//                 Number(selectedFee) ||
//                 0,
//               mode: existing.mode || "Cash",
//               date: existing.date || "",
//             },
//           ]
//         : [];

//     const entry = {
//       id: `${Date.now()}-${Math.random()
//         .toString(36)
//         .slice(2, 8)}`,
//       amount,
//       mode: paymentMode,
//       date: paymentDate,
//       feeType: selectedFeeType,
//       month: paidMonth,
//     };

//     const entries = [...previousEntries, entry];

//     const updatedRecord = {
//       ...existing,
//       amount: entries.reduce(
//         (sum, item) => sum + (Number(item.amount) || 0),
//         0
//       ),
//       mode: entries[entries.length - 1].mode,
//       date: entries[entries.length - 1].date,
//       feeType: selectedFeeType,
//       entries,
//     };

//     const updatedPayments = {
//       ...payments,
//       [key]: updatedRecord,
//     };

//     try {
//       localStorage.setItem(
//         PAYMENTS_KEY,
//         JSON.stringify(updatedPayments)
//       );

//       setPayments(updatedPayments);
//       setPaidAmount("");

//       window.dispatchEvent(
//         new Event("scholarpoint-data-change")
//       );

//       setMessage("Payment saved successfully.");
//     } catch {
//       setError("Unable to save payment in this browser.");
//     }
//   };

//   if (!authChecked) return null;

//   return (
//     <div className="min-h-screen bg-slate-100">

//       {/* Add Student Form */}
//       {showAddStudent && (
//         <AddStudentForm
//           onClose={() => setShowAddStudent(false)}
//           onSave={handleAddStudent}
//         />
//       )}

//       <section className="space-y-6 p-4 sm:p-6 lg:p-8">

//         {/* Header */}
//         <div className="rounded-2xl bg-[#082B4C] p-6 text-white">
//           <div className="flex flex-wrap items-center justify-between gap-4">
//             <div>
//               <h1 className="text-2xl font-extrabold">
//                 Fees Update & Payment Entry
//               </h1>

//               <p className="mt-1 text-sm text-blue-100">
//                 Update student fees and record monthly or yearly fee payments.
//               </p>
//             </div>

//             <div className="flex items-center gap-2 rounded-xl bg-white/10 px-4 py-3">
//               <Users size={20} className="text-[#E5A000]" />

//               <div>
//                 <p className="text-xl font-bold">{students.length}</p>
//                 <p className="text-xs text-blue-100">Total students</p>
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* Main Grid */}
//         <div className="grid gap-6 xl:grid-cols-[1.05fr_1fr]">

//           {/* Student Selection */}
//           <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
//             <div className="border-b border-slate-100 p-5">
//               <h2 className="font-bold text-[#082B4C]">
//                 Select Student
//               </h2>

//               <p className="mt-1 text-xs text-slate-500">
//                 Search by student name, mobile number or admission number.
//               </p>

//               <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_150px]">
//                 <div className="relative">
//                   <Search
//                     size={17}
//                     className="absolute left-3 top-3 text-slate-400"
//                   />

//                   <input
//                     className={`${field} pl-9`}
//                     value={search}
//                     onChange={(e) => setSearch(e.target.value)}
//                     placeholder="Search student..."
//                   />
//                 </div>

//                 <select
//                   className={field}
//                   value={classFilter}
//                   onChange={(e) => setClassFilter(e.target.value)}
//                 >
//                   <option value="All">All classes</option>

//                   {classOptions.map((item) => (
//                     <option key={item}>{item}</option>
//                   ))}
//                 </select>
//               </div>
//             </div>

//             <div className="max-h-[620px] overflow-y-auto">
//               {visibleStudents.length ? (
//                 visibleStudents.map((student) => {
//                   const active =
//                     String(student.id) === selectedId;

//                   return (
//                     <button
//                       key={student.id}
//                       type="button"
//                       onClick={() => selectStudent(student.id)}
//                       className={`flex w-full items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 text-left transition hover:bg-amber-50 ${
//                         active
//                           ? "bg-amber-50 ring-1 ring-inset ring-[#E5A000]"
//                           : ""
//                       }`}
//                     >
//                       <div className="min-w-0">
//                         <p className="truncate text-sm font-bold text-[#082B4C]">
//                           {student.name || "Unnamed Student"}
//                         </p>

//                         <p className="mt-1 text-xs text-slate-500">
//                           {student.cls || "Class not set"} ·{" "}
//                           {student.phone || "Mobile not set"}
//                         </p>
//                       </div>

//                       <div className="shrink-0 text-right">
//                         <p className="text-xs text-slate-500">
//                           {getStudentFeeType(student)} Fee
//                         </p>

//                         <p className="text-sm font-bold text-slate-700">
//                           {money(
//                             getStudentFeeType(student) === "Monthly"
//                               ? getMonthlyFee(student)
//                               : getYearlyFee(student)
//                           )}
//                         </p>
//                       </div>
//                     </button>
//                   );
//                 })
//               ) : (
//                 <p className="p-8 text-center text-sm text-slate-500">
//                   {students.length
//                     ? "No students match your search."
//                     : "No student records found. Add students from Student Details first."}
//                 </p>
//               )}
//             </div>
//           </div>

//           {/* Right Section */}
//           <div className="space-y-6">

//             {/* Fee Details */}
//             <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
//               <div className="mb-4">
//                 <h2 className="font-bold text-[#082B4C]">
//                   Update Fee Details
//                 </h2>

//                 <p className="mt-1 text-xs text-slate-500">
//                   Selected student’s current fee structure.
//                 </p>
//               </div>

//               {selectedStudent ? (
//                 <>
//                   <div className="mb-4 rounded-xl bg-slate-50 p-4">
//                     <p className="text-xs text-slate-500">
//                       Name of Student
//                     </p>

//                     <p className="mt-1 text-lg font-extrabold text-[#082B4C]">
//                       {selectedStudent.name || "Unnamed Student"}
//                     </p>

//                     <p className="mt-1 text-xs text-slate-500">
//                       {selectedStudent.cls || "Class not set"} ·{" "}
//                       {selectedStudent.phone || "Mobile not set"}
//                     </p>
//                   </div>

//                   <div className="grid gap-3 sm:grid-cols-2">
//                     <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
//                       <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
//                         Student Fee Type
//                       </p>

//                       <p className="mt-1 text-sm font-bold text-[#082B4C]">
//                         {selectedFeeType} Fee
//                       </p>

//                       <p className="mt-2 text-2xl font-extrabold text-[#082B4C]">
//                         {money(selectedFee)}
//                       </p>

//                       <p className="mt-1 text-xs text-slate-500">
//                         Fee from student profile; cannot be edited here.
//                       </p>
//                     </div>

//                     <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
//                       <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
//                         Total Fees Paid
//                       </p>

//                       <p className="mt-1 text-sm font-bold text-emerald-800">
//                         All recorded payments
//                       </p>

//                       <p className="mt-2 text-2xl font-extrabold text-emerald-800">
//                         {money(totalPaidByStudent)}
//                       </p>

//                       <p className="mt-1 text-xs text-emerald-700">
//                         Total received from this student.
//                       </p>
//                     </div>
//                   </div>
//                 </>
//               ) : (
//                 <div className="rounded-xl border border-dashed border-slate-300 px-5 py-10 text-center">
//                   <IndianRupee
//                     size={28}
//                     className="mx-auto text-slate-300"
//                   />

//                   <p className="mt-3 text-sm font-semibold text-slate-600">
//                     Select a student first
//                   </p>
//                 </div>
//               )}
//             </div>

//             {/* Receive Payment */}
//             <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
//               <div className="mb-4 flex items-center gap-2">
//                 <Wallet size={19} className="text-[#E5A000]" />

//                 <div>
//                   <h2 className="font-bold text-[#082B4C]">
//                     Receive Fee Payment
//                   </h2>

//                   <p className="text-xs text-slate-500">
//                     Enter the amount received from the selected student.
//                   </p>
//                 </div>
//               </div>

//               {selectedStudent ? (
//                 <>
//                   <div className="mb-4 rounded-xl bg-blue-50 p-3">
//                     <p className="text-xs text-slate-500">
//                       {selectedFeeType} Fee
//                     </p>

//                     <p className="mt-1 text-lg font-extrabold text-[#082B4C]">
//                       {money(selectedFee)}
//                     </p>
//                   </div>

//                   <div className="space-y-4">
//                     <label className="block">
//                       <span className="mb-1.5 block text-sm font-semibold text-slate-700">
//                         Amount Paid (₹)
//                       </span>

//                       <div className="relative">
//                         <IndianRupee
//                           size={16}
//                           className="absolute left-3 top-3 text-slate-400"
//                         />

//                         <input
//                           className={`${field} pl-9`}
//                           type="number"
//                           min="1"
//                           step="0.01"
//                           value={paidAmount}
//                           onChange={(e) =>
//                             setPaidAmount(e.target.value)
//                           }
//                           placeholder="Enter amount received"
//                         />
//                       </div>
//                     </label>

//                     <div className="grid gap-3 sm:grid-cols-2">
//                       <label className="block">
//                         <span className="mb-1.5 block text-sm font-semibold text-slate-700">
//                           Which Month?
//                         </span>

//                         <select
//                           className={field}
//                           value={paidMonth.slice(5, 7)}
//                           onChange={(e) =>
//                             setPaidMonth(
//                               `${paidMonth.slice(0, 4)}-${e.target.value}`
//                             )
//                           }
//                         >
//                           {months.map(([value, label]) => (
//                             <option key={value} value={value}>
//                               {label}
//                             </option>
//                           ))}
//                         </select>
//                       </label>

//                       <label className="block">
//                         <span className="mb-1.5 block text-sm font-semibold text-slate-700">
//                           Year
//                         </span>

//                         <input
//                           className={field}
//                           type="number"
//                           min="2020"
//                           max="2100"
//                           value={paidMonth.slice(0, 4)}
//                           onChange={(e) =>
//                             setPaidMonth(
//                               `${e.target.value}-${paidMonth.slice(5, 7)}`
//                             )
//                           }
//                         />
//                       </label>
//                     </div>

//                     <label className="block">
//                       <span className="mb-1.5 block text-sm font-semibold text-slate-700">
//                         Payment Mode
//                       </span>

//                       <select
//                         className={field}
//                         value={paymentMode}
//                         onChange={(e) =>
//                           setPaymentMode(e.target.value)
//                         }
//                       >
//                         {paymentModes.map((mode) => (
//                           <option key={mode}>{mode}</option>
//                         ))}
//                       </select>
//                     </label>

//                     <label className="block">
//                       <span className="mb-1.5 block text-sm font-semibold text-slate-700">
//                         Payment Date
//                       </span>

//                       <div className="relative">
//                         <CalendarDays
//                           size={16}
//                           className="absolute left-3 top-3 text-slate-400"
//                         />

//                         <input
//                           className={`${field} pl-9`}
//                           type="date"
//                           value={paymentDate}
//                           onChange={(e) =>
//                             setPaymentDate(e.target.value)
//                           }
//                         />
//                       </div>
//                     </label>
//                   </div>

//                   <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4">
//                     <div className="flex items-center justify-between text-sm">
//                       <span className="text-slate-500">
//                         Selected {selectedFeeType.toLowerCase()} fee
//                       </span>

//                       <strong className="text-[#082B4C]">
//                         {money(selectedFee)}
//                       </strong>
//                     </div>

//                     <div className="mt-2 flex items-center justify-between text-sm">
//                       <span className="text-slate-500">
//                         Already paid for selected month
//                       </span>

//                       <strong className="text-emerald-700">
//                         {money(paidForSelectedMonth)}
//                       </strong>
//                     </div>

//                     <div className="mt-2 flex items-center justify-between border-t border-slate-200 pt-2 text-sm">
//                       <span className="font-semibold text-slate-700">
//                         Balance (before this payment)
//                       </span>

//                       <strong className="text-[#082B4C]">
//                         {money(balanceForSelectedMonth)}
//                       </strong>
//                     </div>
//                   </div>

//                   <button
//                     onClick={savePayment}
//                     className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-[#E5A000] px-4 py-3 text-sm font-bold text-[#082B4C] hover:bg-amber-400"
//                   >
//                     <Save size={17} />
//                     Save Payment
//                   </button>

//                   {/* Payment History */}
//                   <div className="mt-5 border-t border-slate-100 pt-4">
//                     <div className="mb-3 flex items-center gap-2">
//                       <History size={17} className="text-slate-500" />

//                       <h3 className="text-sm font-bold text-[#082B4C]">
//                         Payment History —{" "}
//                         {
//                           months.find(
//                             ([month]) =>
//                               month === paidMonth.slice(5, 7)
//                           )?.[1]
//                         }{" "}
//                         {paidMonth.slice(0, 4)}
//                       </h3>
//                     </div>

//                     {paymentHistory.length ? (
//                       <div className="space-y-2">
//                         {paymentHistory.map((entry, index) => (
//                           <div
//                             key={entry.id || index}
//                             className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-100 px-3 py-2.5 text-sm"
//                           >
//                             <div>
//                               <p className="font-semibold text-slate-700">
//                                 {entry.mode || "Payment"}

//                                 <span className="font-normal text-slate-400">
//                                   {" "}· {entry.date || "Date not set"}
//                                 </span>
//                               </p>

//                               <p className="text-xs text-slate-500">
//                                 {entry.feeType || "Fee"} payment
//                               </p>
//                             </div>

//                             <strong className="text-emerald-700">
//                               {money(entry.amount)}
//                             </strong>
//                           </div>
//                         ))}
//                       </div>
//                     ) : (
//                       <p className="rounded-lg bg-slate-50 p-3 text-xs text-slate-500">
//                         No payment recorded for this month yet.
//                       </p>
//                     )}
//                   </div>
//                 </>
//               ) : (
//                 <div className="rounded-xl border border-dashed border-slate-300 px-5 py-10 text-center">
//                   <Wallet
//                     size={28}
//                     className="mx-auto text-slate-300"
//                   />

//                   <p className="mt-3 text-sm font-semibold text-slate-600">
//                     Select a student to receive payment
//                   </p>
//                 </div>
//               )}
//             </div>

//             {error && (
//               <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">
//                 {error}
//               </p>
//             )}

//             {message && (
//               <p className="flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-700">
//                 <CheckCircle2 size={17} />
//                 {message}
//               </p>
//             )}
//           </div>
//         </div>
//       </section>
//     </div>
//   );
// }
