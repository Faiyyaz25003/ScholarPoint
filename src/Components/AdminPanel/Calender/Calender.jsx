"use client";

import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Plus,
  Pencil,
  Trash2,
  Clock,
  CalendarCheck,
  X,
  Search,
  IndianRupee,
  Users,
  Loader2,
  AlertCircle,
} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const EVENTS_KEY = "scholarpoint_calendar_events_v1";

// ================= DATE HELPERS =================

const getISTDate = () => {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());

  const values = Object.fromEntries(parts.map((p) => [p.type, p.value]));

  return `${values.year}-${values.month}-${values.day}`;
};

const formatDate = (date) => {
  if (!date) return "";

  return new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

const formatCurrency = (amount) =>
  Number(amount || 0).toLocaleString("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  });

const getDateString = (year, month, day) => {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
};

const emptyForm = (date = "") => ({
  title: "",
  date,
  time: "",
  description: "",
});

// ================= API RESPONSE HELPERS =================

const getArray = (response, keys = []) => {
  if (Array.isArray(response)) return response;

  for (const key of keys) {
    if (Array.isArray(response?.[key])) {
      return response[key];
    }
  }

  return [];
};

const getStudentId = (student) => {
  return String(student?._id || student?.id || "");
};

const getPaymentStudentId = (payment) => {
  const student = payment?.studentId || payment?.student;

  if (typeof student === "object" && student !== null) {
    return String(student._id || student.id || "");
  }

  return String(student || "");
};

const isYearlyFee = (student) => {
  const feeType = String(student?.feeType || "").toLowerCase();

  return feeType.includes("year");
};

const getStudentFee = (student) => {
  const fee = isYearlyFee(student)
    ? student.yearlyFee || student.fee
    : student.monthlyFee || student.fee;

  const discount = Number(student.discount || 0);

  return Math.max(0, Number(fee || 0) - discount);
};

// ================= FEE DUE DATE =================

// Monthly: admission date day of every month.
// Yearly: admission month and day every year.

const getStudentDueDate = (student, year, month) => {
  const admissionDate = student.admissionDate || student.createdAt;

  if (!admissionDate) return null;

  const parsedDate = new Date(admissionDate);

  if (Number.isNaN(parsedDate.getTime())) {
    return null;
  }

  const admissionDay = parsedDate.getDate();

  if (isYearlyFee(student)) {
    if (parsedDate.getMonth() !== month) {
      return null;
    }
  }

  const lastDay = new Date(year, month + 1, 0).getDate();

  const dueDay = Math.min(admissionDay, lastDay);

  return getDateString(year, month, dueDay);
};

// ================= PAYMENT HELPERS =================

const getPaymentMonth = (payment) => {
  if (payment.month) {
    return String(payment.month).slice(0, 7);
  }

  if (payment.paymentDate) {
    return String(payment.paymentDate).slice(0, 7);
  }

  return "";
};

const isPaymentForFeeType = (payment, yearly) => {
  const type = String(payment.feeType || "").toLowerCase();

  if (yearly) {
    return type.includes("year");
  }

  return !type.includes("year");
};

const isStudentPaid = (student, payments, dueDate) => {
  const studentId = getStudentId(student);
  const yearly = isYearlyFee(student);

  const dueMonth = dueDate.slice(0, 7);
  const dueYear = dueDate.slice(0, 4);

  const matchingPayments = payments.filter((payment) => {
    if (getPaymentStudentId(payment) !== studentId) {
      return false;
    }

    if (!isPaymentForFeeType(payment, yearly)) {
      return false;
    }

    const paymentMonth = getPaymentMonth(payment);

    if (yearly) {
      // Yearly payments may use YYYY-01 convention.
      return paymentMonth.startsWith(dueYear);
    }

    return paymentMonth === dueMonth;
  });

  const totalPaid = matchingPayments.reduce(
    (total, payment) => total + Number(payment.amount || 0),
    0,
  );

  return totalPaid >= getStudentFee(student);
};

// ================= MAIN COMPONENT =================

export default function Calender() {
  const [today, setToday] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [viewDate, setViewDate] = useState(null);

  const [events, setEvents] = useState([]);
  const [students, setStudents] = useState([]);
  const [payments, setPayments] = useState([]);

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm());

  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState("");

  // ================= INITIAL DATA =================

  useEffect(() => {
    const currentDate = getISTDate();

    setToday(currentDate);
    setSelectedDate(currentDate);

    const [year, month] = currentDate.split("-").map(Number);

    setViewDate(new Date(year, month - 1, 1));

    try {
      const saved = localStorage.getItem(EVENTS_KEY);

      if (saved) {
        const parsed = JSON.parse(saved);

        if (Array.isArray(parsed)) {
          setEvents(parsed);
        }
      }
    } catch (error) {
      console.error("Event localStorage error:", error);
    }
  }, []);

  // ================= SAVE EVENTS =================

  useEffect(() => {
    if (today) {
      localStorage.setItem(EVENTS_KEY, JSON.stringify(events));
    }
  }, [events, today]);

  // ================= FETCH STUDENTS AND PAYMENTS =================

  const fetchFeeData = async () => {
    try {
      setLoading(true);
      setApiError("");

      const [studentResponse, paymentResponse] = await Promise.all([
        fetch(`${API_URL}/api/students`, {
          cache: "no-store",
        }),
        fetch(`${API_URL}/api/payments`, {
          cache: "no-store",
        }),
      ]);

      if (!studentResponse.ok) {
        throw new Error("Unable to fetch students.");
      }

      if (!paymentResponse.ok) {
        throw new Error("Unable to fetch payments.");
      }

      const studentData = await studentResponse.json();
      const paymentData = await paymentResponse.json();

      const studentList = getArray(studentData, ["students", "data", "result"]);

      const paymentList = getArray(paymentData, ["payments", "data", "result"]);

      setStudents(studentList);
      setPayments(paymentList);
    } catch (error) {
      console.error("Calendar API Error:", error);
      setApiError(error.message || "Unable to load fee data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeeData();

    const handleRefresh = () => {
      fetchFeeData();
    };

    window.addEventListener("scholarpoint-data-change", handleRefresh);

    return () => {
      window.removeEventListener("scholarpoint-data-change", handleRefresh);
    };
  }, []);

  // ================= CALENDAR VALUES =================

  const year = viewDate?.getFullYear();
  const month = viewDate?.getMonth();

  const monthName = viewDate
    ? viewDate.toLocaleDateString("en-IN", {
        month: "long",
        year: "numeric",
      })
    : "";

  const firstDay = viewDate ? new Date(year, month, 1).getDay() : 0;

  const daysInMonth = viewDate ? new Date(year, month + 1, 0).getDate() : 0;

  // ================= MONTHLY FEE DUE STUDENTS =================

  const monthlyDueStudents = useMemo(() => {
    if (!viewDate) return {};

    const result = {};

    students.forEach((student) => {
      if (
        student.active === false ||
        student.isBlocked === true ||
        String(student.status || "").toLowerCase() === "inactive"
      ) {
        return;
      }

      const dueDate = getStudentDueDate(student, year, month);

      if (!dueDate) return;

      const paid = isStudentPaid(student, payments, dueDate);

      if (paid) return;

      if (!result[dueDate]) {
        result[dueDate] = [];
      }

      result[dueDate].push(student);
    });

    return result;
  }, [students, payments, year, month, viewDate]);

  // ================= SELECTED DATE STUDENTS =================

  const selectedDueStudents = useMemo(() => {
    return monthlyDueStudents[selectedDate] || [];
  }, [monthlyDueStudents, selectedDate]);

  // ================= SELECTED DATE EVENTS =================

  const selectedEvents = useMemo(
    () =>
      events
        .filter((event) => event.date === selectedDate)
        .sort((a, b) => (a.time || "").localeCompare(b.time || "")),
    [events, selectedDate],
  );

  // ================= UPCOMING EVENTS =================

  const upcomingEvents = useMemo(
    () =>
      events
        .filter((event) => event.date >= today)
        .sort(
          (a, b) =>
            a.date.localeCompare(b.date) ||
            (a.time || "").localeCompare(b.time || ""),
        )
        .filter((event) =>
          `${event.title} ${event.description || ""}`
            .toLowerCase()
            .includes(search.toLowerCase()),
        ),
    [events, today, search],
  );

  // ================= EVENT FORM =================

  const openAddForm = () => {
    setEditingId(null);
    setForm(emptyForm(selectedDate));
    setFormOpen(true);
  };

  const openEditForm = (event) => {
    setEditingId(event.id);

    setForm({
      title: event.title,
      date: event.date,
      time: event.time || "",
      description: event.description || "",
    });

    setFormOpen(true);
  };

  const saveEvent = (e) => {
    e.preventDefault();

    if (!form.title.trim() || !form.date) {
      return;
    }

    if (editingId) {
      setEvents((previous) =>
        previous.map((event) =>
          event.id === editingId
            ? {
                ...event,
                ...form,
                title: form.title.trim(),
              }
            : event,
        ),
      );
    } else {
      setEvents((previous) => [
        ...previous,
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
          ...form,
          title: form.title.trim(),
        },
      ]);
    }

    setSelectedDate(form.date);

    const [y, m] = form.date.split("-").map(Number);

    setViewDate(new Date(y, m - 1, 1));

    setFormOpen(false);
    setEditingId(null);
    setForm(emptyForm());
  };

  const deleteEvent = (id) => {
    if (window.confirm("Are you sure you want to delete this event?")) {
      setEvents((previous) => previous.filter((event) => event.id !== id));
    }
  };

  // ================= DATE SELECTION =================

  const selectDate = (day) => {
    const date = getDateString(year, month, day);

    setSelectedDate(date);
    setFormOpen(false);
  };

  const goToDate = (date) => {
    if (!date) return;

    setSelectedDate(date);

    const [y, m] = date.split("-").map(Number);

    setViewDate(new Date(y, m - 1, 1));
    setFormOpen(false);
  };

  const goToToday = () => {
    goToDate(today);
  };

  // ================= UI =================

  return (
    <main className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* ================= HEADER ================= */}

        <div className="flex flex-col justify-between gap-4 rounded-2xl bg-[#082B4C] p-5 text-white shadow-sm sm:flex-row sm:items-center sm:p-7">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-white/10 p-3">
              <CalendarDays size={28} />
            </div>

            <div>
              <p className="text-xs font-semibold tracking-widest text-blue-200">
                SCHOLARPOINT MANAGEMENT
              </p>

              <h1 className="mt-1 text-2xl font-bold sm:text-3xl">
                Event Calendar
              </h1>

              <p className="mt-1 text-sm text-blue-100">
                Plan and manage your important dates and events.
              </p>
            </div>
          </div>

          {/* ONLY TOP ADD EVENT BUTTON */}

          <button
            type="button"
            onClick={openAddForm}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#E5A000] px-5 py-3 text-sm font-bold text-[#082B4C] transition hover:bg-amber-300"
          >
            <Plus size={18} />
            Add New Event
          </button>
        </div>

        {/* ================= API ERROR ================= */}

        {apiError && (
          <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={18} />
            {apiError}

            <button
              type="button"
              onClick={fetchFeeData}
              className="ml-auto font-bold underline"
            >
              Retry
            </button>
          </div>
        )}

        {/* ================= CALENDAR AND RIGHT PANEL ================= */}

        <div className="grid gap-6 xl:grid-cols-[1.35fr_0.85fr]">
          {/* ================= CALENDAR ================= */}

          <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
            <div className="mb-6 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setViewDate(new Date(year, month - 1, 1))}
                className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-100"
                aria-label="Previous month"
              >
                <ChevronLeft />
              </button>

              <div className="text-center">
                <h2 className="text-xl font-bold text-[#082B4C]">
                  {monthName}
                </h2>

                <p className="mt-1 text-xs text-slate-400">
                  Select a date to view its fees and events
                </p>
              </div>

              <button
                type="button"
                onClick={() => setViewDate(new Date(year, month + 1, 1))}
                className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-100"
                aria-label="Next month"
              >
                <ChevronRight />
              </button>
            </div>

            {/* WEEK DAYS */}

            <div className="grid grid-cols-7 gap-1 text-center">
              {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
                <div
                  key={day}
                  className="py-3 text-xs font-bold text-slate-400"
                >
                  {day}
                </div>
              ))}

              {/* EMPTY DAYS */}

              {Array.from({ length: firstDay }).map((_, index) => (
                <div key={`blank-${index}`} />
              ))}

              {/* CALENDAR DATES */}

              {Array.from({ length: daysInMonth }, (_, index) => index + 1).map(
                (day) => {
                  const date = getDateString(year, month, day);

                  const isToday = date === today;
                  const isSelected = date === selectedDate;

                  const hasEvents = events.some((event) => event.date === date);

                  const dueCount = monthlyDueStudents[date]?.length || 0;

                  const hasFees = dueCount > 0;

                  return (
                    <button
                      type="button"
                      key={day}
                      onClick={() => selectDate(day)}
                      className={`relative flex min-h-14 flex-col items-center justify-center rounded-xl text-sm font-semibold transition sm:min-h-20
                      ${
                        isSelected
                          ? "bg-[#082B4C] text-white shadow-md"
                          : "text-slate-700 hover:bg-amber-50"
                      }
                      ${
                        isToday && !isSelected
                          ? "border-2 border-[#E5A000] text-[#082B4C]"
                          : ""
                      }`}
                    >
                      <span>{day}</span>

                      {/* FEE AND EVENT INDICATORS */}

                      {(hasEvents || hasFees) && (
                        <div className="mt-1 flex items-center gap-1">
                          {hasFees && (
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                isSelected ? "bg-amber-400" : "bg-amber-500"
                              }`}
                            />
                          )}

                          {hasEvents && (
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                isSelected ? "bg-blue-200" : "bg-blue-500"
                              }`}
                            />
                          )}
                        </div>
                      )}

                      {/* NUMBER OF STUDENTS */}

                      {hasFees && (
                        <span
                          className={`mt-0.5 text-[9px] font-bold ${
                            isSelected ? "text-amber-300" : "text-amber-700"
                          }`}
                        >
                          {dueCount} Due
                        </span>
                      )}
                    </button>
                  );
                },
              )}
            </div>

            {/* CALENDAR LEGEND */}

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
              <div className="flex flex-wrap gap-4 text-xs text-slate-500">
                <span className="inline-flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
                  Fees Due
                </span>

                <span className="inline-flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-blue-500" />
                  Event Scheduled
                </span>

                <span className="inline-flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full border-2 border-[#E5A000]" />
                  Today
                </span>
              </div>

              <button
                type="button"
                onClick={goToToday}
                className="rounded-lg bg-[#FFF4D6] px-4 py-2 text-xs font-bold text-[#082B4C] hover:bg-[#E5A000]"
              >
                Go to Today
              </button>
            </div>
          </section>

          {/* ================= RIGHT PANEL ================= */}

          <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
            {!formOpen ? (
              <>
                {/* SELECTED DATE HEADER */}

                <div className="mb-5">
                  <h2 className="text-lg font-bold text-[#082B4C]">
                    {formatDate(selectedDate)}
                  </h2>

                  <p className="mt-1 text-xs text-slate-500">
                    {selectedDueStudents.length} student(s) with fees due
                    {" · "}
                    {selectedEvents.length} event(s) scheduled
                  </p>
                </div>

                {/* LOADING */}

                {loading ? (
                  <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
                    <Loader2
                      size={30}
                      className="animate-spin text-[#082B4C]"
                    />

                    <p className="mt-3 text-sm font-semibold text-slate-600">
                      Loading fee details...
                    </p>
                  </div>
                ) : (
                  <>
                    {/* STUDENT FEES LIST */}

                    <div className="mb-6">
                      <div className="mb-3 flex items-center gap-2">
                        <Users size={18} className="text-[#E5A000]" />

                        <h3 className="font-bold text-[#082B4C]">
                          Students Fees Due
                        </h3>
                      </div>

                      {selectedDueStudents.length === 0 ? (
                        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-7 text-center">
                          <CalendarCheck
                            size={30}
                            className="mx-auto text-slate-300"
                          />

                          <p className="mt-3 text-sm font-semibold text-slate-600">
                            No fees due on this date
                          </p>

                          <p className="mt-1 text-xs text-slate-400">
                            Students with pending fees will appear here.
                          </p>
                        </div>
                      ) : (
                        <div className="max-h-72 space-y-3 overflow-y-auto">
                          {selectedDueStudents.map((student) => {
                            const studentId = getStudentId(student);

                            return (
                              <article
                                key={studentId}
                                className="rounded-xl border border-slate-200 p-4 transition hover:border-[#E5A000]"
                              >
                                <div className="flex items-start justify-between gap-3">
                                  <div className="min-w-0">
                                    <h4 className="break-words font-bold text-[#082B4C]">
                                      {student.name || "Unnamed Student"}
                                    </h4>

                                    <p className="mt-1 text-xs text-slate-500">
                                      Class:{" "}
                                      {student.cls || student.class || "N/A"}
                                    </p>

                                    {student.rollNo && (
                                      <p className="mt-1 text-xs text-slate-500">
                                        Roll No: {student.rollNo}
                                      </p>
                                    )}
                                  </div>

                                  <span className="shrink-0 rounded-lg bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-700">
                                    Pending
                                  </span>
                                </div>

                                <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3">
                                  <div className="flex items-center gap-1.5 text-xs text-slate-500">
                                    <IndianRupee size={14} />
                                    Fee Amount
                                  </div>

                                  <p className="font-bold text-[#082B4C]">
                                    {formatCurrency(getStudentFee(student))}
                                  </p>
                                </div>

                                <p className="mt-2 text-[11px] text-slate-400">
                                  {isYearlyFee(student)
                                    ? "Yearly Fee"
                                    : "Monthly Fee"}
                                </p>
                              </article>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* EVENTS LIST */}

                    <div className="border-t border-slate-200 pt-5">
                      <div className="mb-3 flex items-center gap-2">
                        <CalendarDays size={18} className="text-blue-600" />

                        <h3 className="font-bold text-[#082B4C]">
                          Scheduled Events
                        </h3>
                      </div>

                      {selectedEvents.length === 0 ? (
                        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center">
                          <CalendarCheck
                            size={28}
                            className="mx-auto text-slate-300"
                          />

                          <p className="mt-3 text-sm font-semibold text-slate-600">
                            No events on this date
                          </p>
                        </div>
                      ) : (
                        <div className="max-h-64 space-y-3 overflow-y-auto">
                          {selectedEvents.map((event) => (
                            <article
                              key={event.id}
                              className="rounded-xl border border-slate-200 p-4"
                            >
                              <div className="flex items-start justify-between gap-3">
                                <div className="min-w-0">
                                  <h4 className="break-words font-bold text-[#082B4C]">
                                    {event.title}
                                  </h4>

                                  {event.time && (
                                    <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                                      <Clock size={13} />
                                      {event.time}
                                    </p>
                                  )}
                                </div>

                                <div className="flex shrink-0 gap-1">
                                  <button
                                    type="button"
                                    onClick={() => openEditForm(event)}
                                    className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                                    title="Edit"
                                  >
                                    <Pencil size={16} />
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => deleteEvent(event.id)}
                                    className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                                    title="Delete"
                                  >
                                    <Trash2 size={16} />
                                  </button>
                                </div>
                              </div>

                              {event.description && (
                                <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-600">
                                  {event.description}
                                </p>
                              )}
                            </article>
                          ))}
                        </div>
                      )}
                    </div>
                  </>
                )}
              </>
            ) : (
              /* ================= ADD / EDIT EVENT FORM ================= */

              <form onSubmit={saveEvent} className="space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-[#082B4C]">
                    {editingId ? "Edit Event" : "Add New Event"}
                  </h2>

                  <button
                    type="button"
                    onClick={() => setFormOpen(false)}
                    className="rounded-lg p-2 hover:bg-slate-100"
                  >
                    <X size={19} />
                  </button>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                    Event Name *
                  </label>

                  <input
                    required
                    value={form.title}
                    onChange={(e) =>
                      setForm((previous) => ({
                        ...previous,
                        title: e.target.value,
                      }))
                    }
                    placeholder="e.g. Parent Teacher Meeting"
                    className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-[#E5A000]"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                    Event Date *
                  </label>

                  <input
                    required
                    type="date"
                    value={form.date}
                    onChange={(e) =>
                      setForm((previous) => ({
                        ...previous,
                        date: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-[#E5A000]"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                    Event Time
                  </label>

                  <input
                    type="time"
                    value={form.time}
                    onChange={(e) =>
                      setForm((previous) => ({
                        ...previous,
                        time: e.target.value,
                      }))
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-[#E5A000]"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                    Description
                  </label>

                  <textarea
                    rows={4}
                    value={form.description}
                    onChange={(e) =>
                      setForm((previous) => ({
                        ...previous,
                        description: e.target.value,
                      }))
                    }
                    placeholder="Write event details..."
                    className="w-full resize-none rounded-xl border border-slate-200 px-3 py-3 text-sm outline-none focus:border-[#E5A000]"
                  />
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setFormOpen(false)}
                    className="flex-1 rounded-xl border border-slate-200 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="flex-1 rounded-xl bg-[#082B4C] py-3 text-sm font-bold text-white hover:bg-[#E5A000] hover:text-[#082B4C]"
                  >
                    {editingId ? "Update Event" : "Save Event"}
                  </button>
                </div>
              </form>
            )}
          </section>
        </div>

        {/* ================= UPCOMING EVENTS ================= */}

        <section className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6">
          <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-bold text-[#082B4C]">
                Upcoming Events
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Your future scheduled activities
              </p>
            </div>

            <div className="relative w-full sm:max-w-xs">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search events..."
                className="w-full rounded-xl border border-slate-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-[#E5A000]"
              />
            </div>
          </div>

          {upcomingEvents.length === 0 ? (
            <p className="rounded-xl bg-slate-50 p-6 text-center text-sm text-slate-500">
              No upcoming events found.
            </p>
          ) : (
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {upcomingEvents.map((event) => (
                <button
                  type="button"
                  key={event.id}
                  onClick={() => goToDate(event.date)}
                  className="rounded-xl border border-slate-200 p-4 text-left transition hover:border-[#E5A000] hover:bg-amber-50/40"
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-bold text-[#082B4C]">{event.title}</h3>

                    <ChevronRight
                      size={17}
                      className="shrink-0 text-slate-400"
                    />
                  </div>

                  <p className="mt-2 text-xs font-semibold text-[#B77900]">
                    {formatDate(event.date)}
                  </p>

                  {event.time && (
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                      <Clock size={13} />
                      {event.time}
                    </p>
                  )}

                  {event.description && (
                    <p className="mt-2 line-clamp-2 text-xs leading-5 text-slate-500">
                      {event.description}
                    </p>
                  )}
                </button>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
