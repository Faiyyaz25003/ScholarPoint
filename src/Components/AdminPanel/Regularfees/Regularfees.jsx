
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";

import Sidebar from "../Sidebar/Sidebar";
import Navbar from "../Navbar/Navbar";

// Demo Student Data
const students = [
  [1, "Aarav Sharma", "10th", 1500, "2026-06"],
  [2, "Priya Patel", "9th", 1200, "2026-06"],
  [3, "Rohan Gupta", "10th", 1500, "2026-07"],
  [4, "Sneha Joshi", "8th", 1000, "2026-11"],
  [6, "Ananya Singh", "8th", 1000, "2026-12"],
].map(([id, name, cls, fee, joined]) => ({
  id,
  name,
  cls,
  fee,
  joined,
}));

// Demo Payment Records
const initialPayments = {
  "2026-12:1": { mode: "Cash", date: "2026-12-05" },
  "2026-12:3": { mode: "UPI", date: "2026-12-08" },
  "2026-12:4": { mode: "UPI", date: "2026-12-10" },
};

// India Local Date
// Called only inside useEffect or event handlers
const getTodayDate = () => {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const year = parts.find((p) => p.type === "year").value;
  const month = parts.find((p) => p.type === "month").value;
  const day = parts.find((p) => p.type === "day").value;

  return `${year}-${month}-${day}`;
};

// Date Display
const formatDate = (date) => {
  if (!date) return "-";

  const parts = date.split("-");

  if (parts.length !== 3) return date;

  return `${parts[2]}/${parts[1]}/${parts[0]}`;
};

// Currency Format
const inr = (amount) =>
  `₹${Number(amount || 0).toLocaleString("en-IN")}`;

// Input Styling
const field =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-700 focus:border-[#E5A000] focus:outline-none focus:ring-2 focus:ring-[#E5A000]/30";

export default function RegularFees() {
  const router = useRouter();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);

  // Initially empty to avoid prerender time-dependent values
  const [month, setMonth] = useState("");

  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All");
  const [payments, setPayments] = useState(initialPayments);

  // Authentication and current month initialization
  useEffect(() => {
    const isLoggedIn = sessionStorage.getItem(
      "scholarpoint_admin"
    );

    if (isLoggedIn !== "true") {
      router.replace("/adminlogin");
      return;
    }

    // Set current month after browser loads
    setMonth(getTodayDate().slice(0, 7));
    setAuthChecked(true);
  }, [router]);

  // Logout
  const handleLogout = () => {
    sessionStorage.removeItem("scholarpoint_admin");
    router.replace("/adminlogin");
  };

  // Eligible Students for Selected Month
  const due = month
    ? students
        .filter((student) => student.joined <= month)
        .map((student) => ({
          ...student,
          payment: payments[`${month}:${student.id}`] || null,
        }))
    : [];

  // Calculate Total
  const total = (list) =>
    list.reduce((sum, student) => sum + student.fee, 0);

  // Paid Students
  const paid = due.filter((student) => student.payment);

  // Payment Summary
  const totalDue = total(due);
  const totalPaid = total(paid);

  const cashReceived = total(
    paid.filter((student) => student.payment.mode === "Cash")
  );

  const upiReceived = total(
    paid.filter((student) => student.payment.mode === "UPI")
  );

  const pending = totalDue - totalPaid;

  const summary = [
    {
      title: "Total Due",
      value: totalDue,
      color: "text-[#082B4C]",
    },
    {
      title: "Received in Cash",
      value: cashReceived,
      color: "text-emerald-700",
    },
    {
      title: "Received by UPI",
      value: upiReceived,
      color: "text-emerald-700",
    },
    {
      title: "Pending",
      value: pending,
      color: "text-red-600",
    },
  ];

  // Search and Filter
  const visible = due.filter((student) => {
    const matchesName = student.name
      .toLowerCase()
      .includes(query.trim().toLowerCase());

    const matchesStatus =
      status === "All" ||
      (status === "Paid" && Boolean(student.payment)) ||
      (status === "Unpaid" && !student.payment);

    return matchesName && matchesStatus;
  });

  // Mark Payment
  const markPaid = (id, mode) => {
    if (!month) return;

    setPayments((previous) => ({
      ...previous,
      [`${month}:${id}`]: {
        mode,
        date: getTodayDate(),
      },
    }));
  };

  // Undo Payment
  const undo = (id) => {
    if (!month) return;

    setPayments((previous) => {
      const next = { ...previous };

      delete next[`${month}:${id}`];

      return next;
    });
  };

  // Loading
  if (!authChecked || !month) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-300 border-t-[#E5A000]" />

          <p className="mt-4 text-sm font-medium text-slate-500">
            Loading Regular Fees...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100">

      {/* Sidebar */}
      <Sidebar
        onLogout={handleLogout}
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />

      {/* Main Content */}
      <main className="min-h-screen md:ml-64">

        {/* Navbar */}
        <Navbar
          onLogout={handleLogout}
          onMenuClick={() => setMobileOpen(true)}
        />

        <section className="space-y-6 p-4 sm:p-6 lg:p-8">

          {/* Header */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#082B4C] p-6 text-white">

            <div>
              <h2 className="text-2xl font-extrabold">
                Regular Fees
              </h2>

              <p className="mt-1 text-sm text-blue-100">
                {paid.length} of {due.length} students have paid
              </p>
            </div>

            {/* Month Selector */}
            <label className="text-sm text-blue-100">
              Fee Month

              <input
                type="month"
                className={`${field} mt-1`}
                value={month}
                onChange={(e) => {
                  if (e.target.value) {
                    setMonth(e.target.value);
                  }
                }}
              />
            </label>

          </div>

          {/* Summary Cards */}
          <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">

            {summary.map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
              >
                <p
                  className={`text-xl font-extrabold sm:text-2xl ${item.color}`}
                >
                  {inr(item.value)}
                </p>

                <p className="mt-2 text-sm text-slate-500">
                  {item.title}
                </p>
              </div>
            ))}

          </div>

          {/* Student Fees Table */}
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

            {/* Search and Filter */}
            <div className="grid gap-3 p-4 sm:grid-cols-[1fr_auto]">

              <div className="relative">
                <Search
                  size={18}
                  className="absolute left-3 top-2.5 text-slate-400"
                />

                <input
                  className={`${field} pl-10`}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search student name"
                  aria-label="Search student"
                />
              </div>

              <select
                className={field}
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                aria-label="Filter by fee status"
              >
                <option value="All">All Students</option>
                <option value="Paid">Paid</option>
                <option value="Unpaid">Unpaid</option>
              </select>

            </div>

            {/* Table */}
            <div className="overflow-x-auto">

              <table className="w-full min-w-[620px] text-left text-sm">

                <thead className="border-y bg-slate-50 text-slate-500">
                  <tr>
                    {[
                      "Student",
                      "Class",
                      "Fee",
                      "Status",
                      "Payment",
                    ].map((heading) => (
                      <th
                        key={heading}
                        className="px-4 py-3 font-semibold"
                      >
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody className="tabular-nums">

                  {visible.map((student) => (
                    <tr
                      key={student.id}
                      className="border-b border-slate-100 hover:bg-amber-50"
                    >

                      <td className="px-4 py-3 font-semibold text-[#082B4C]">
                        {student.name}
                      </td>

                      <td className="px-4 py-3">
                        {student.cls}
                      </td>

                      <td className="px-4 py-3">
                        {inr(student.fee)}
                      </td>

                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-bold ${
                            student.payment
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-red-100 text-red-700"
                          }`}
                        >
                          {student.payment ? "Paid" : "Unpaid"}
                        </span>
                      </td>

                      <td className="px-4 py-3">

                        {student.payment ? (

                          <div className="flex flex-wrap items-center gap-3">

                            <span className="text-slate-600">
                              {student.payment.mode},{" "}
                              {formatDate(student.payment.date)}
                            </span>

                            <button
                              onClick={() => undo(student.id)}
                              className="font-semibold text-slate-500 underline hover:text-red-600"
                            >
                              Undo
                            </button>

                          </div>

                        ) : (

                          <div className="flex flex-wrap gap-2">

                            <button
                              onClick={() =>
                                markPaid(student.id, "Cash")
                              }
                              className="rounded-lg bg-[#082B4C] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#10436E]"
                            >
                              Paid in Cash
                            </button>

                            <button
                              onClick={() =>
                                markPaid(student.id, "UPI")
                              }
                              className="rounded-lg bg-[#E5A000] px-3 py-1.5 text-xs font-bold text-[#082B4C] hover:bg-yellow-400"
                            >
                              Paid by UPI
                            </button>

                          </div>

                        )}

                      </td>

                    </tr>
                  ))}

                </tbody>

              </table>

            </div>

            {/* No Records */}
            {visible.length === 0 && (
              <p className="p-8 text-center text-sm text-slate-500">
                No students found for this month and filter.
              </p>
            )}

            {/* Footer */}
            <div className="grid grid-cols-1 gap-3 border-t bg-slate-50 p-4 sm:grid-cols-3">

              <div>
                <p className="text-xs text-slate-500">
                  Total Students
                </p>

                <p className="mt-1 font-bold text-[#082B4C]">
                  {due.length}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-500">
                  Paid Students
                </p>

                <p className="mt-1 font-bold text-emerald-700">
                  {paid.length}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-500">
                  Unpaid Students
                </p>

                <p className="mt-1 font-bold text-red-600">
                  {due.length - paid.length}
                </p>
              </div>

            </div>

          </div>

          <p className="text-xs text-slate-500">
            Note: Demo data only. Payment changes will reset after
            refreshing the page.
          </p>

        </section>
      </main>
    </div>
  );
}
