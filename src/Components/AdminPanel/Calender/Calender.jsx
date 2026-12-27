"use client";

import { useEffect, useMemo, useState, useCallback } from "react";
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

const EVENTS_API = `${API_URL}/api/events`;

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

const normalizeEvent = (event) => ({
  ...event,
  id: String(event._id || event.id || ""),
  title: event.title || "",
  date: String(event.date || "").slice(0, 10),
  time: event.time || "",
  description: event.description || "",
});

const readApiResponse = async (response) => {
  const text = await response.text();

  let data = {};

  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      throw new Error("Invalid response received from server.");
    }
  }

  if (!response.ok) {
    throw new Error(data.message || `Request failed (${response.status})`);
  }

  return data;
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
  const [eventsLoading, setEventsLoading] = useState(true);

  const [apiError, setApiError] = useState("");
  const [eventError, setEventError] = useState("");

  const [savingEvent, setSavingEvent] = useState(false);
  const [deletingEventId, setDeletingEventId] = useState(null);

  // ================= FETCH EVENTS =================

  const fetchEvents = useCallback(async () => {
    try {
      setEventsLoading(true);
      setEventError("");

      const response = await fetch(EVENTS_API, {
        method: "GET",
        cache: "no-store",
      });

      const data = await readApiResponse(response);

      const eventList = getArray(data, ["events", "data", "result"]);

      setEvents(
        eventList.map(normalizeEvent).filter((event) => event.id && event.date),
      );
    } catch (error) {
      console.error("Fetch Events Error:", error);

      setEventError(error.message || "Unable to load events.");
    } finally {
      setEventsLoading(false);
    }
  }, []);

  // ================= INITIAL DATA =================

  useEffect(() => {
    const currentDate = getISTDate();

    setToday(currentDate);
    setSelectedDate(currentDate);

    const [year, month] = currentDate.split("-").map(Number);

    setViewDate(new Date(year, month - 1, 1));

    fetchEvents();
  }, [fetchEvents]);

  // ================= FETCH STUDENTS AND PAYMENTS =================

  const fetchFeeData = useCallback(async () => {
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

      const studentData = await readApiResponse(studentResponse);
      const paymentData = await readApiResponse(paymentResponse);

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
  }, []);

  useEffect(() => {
    fetchFeeData();

    const handleRefresh = () => {
      fetchFeeData();
    };

    window.addEventListener("scholarpoint-data-change", handleRefresh);

    return () => {
      window.removeEventListener("scholarpoint-data-change", handleRefresh);
    };
  }, [fetchFeeData]);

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
    setEventError("");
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

    setEventError("");
    setFormOpen(true);
  };

  // ================= SAVE EVENT API =================

  const saveEvent = async (e) => {
    e.preventDefault();

    if (!form.title.trim() || !form.date) {
      setEventError("Event title and date are required.");
      return;
    }

    try {
      setSavingEvent(true);
      setEventError("");

      const payload = {
        title: form.title.trim(),
        date: form.date,
        time: form.time || "",
        description: form.description.trim(),
      };

      const isEditing = Boolean(editingId);

      const response = await fetch(
        isEditing ? `${EVENTS_API}/${editingId}` : EVENTS_API,
        {
          method: isEditing ? "PUT" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        },
      );

      const data = await readApiResponse(response);

      const savedEvent = normalizeEvent(data.event || data.data || data);

      if (!savedEvent.id || savedEvent.id === "undefined") {
        throw new Error("Server did not return the saved event ID.");
      }

      if (isEditing) {
        setEvents((previous) =>
          previous.map((event) =>
            event.id === editingId ? savedEvent : event,
          ),
        );
      } else {
        setEvents((previous) => [...previous, savedEvent]);
      }

      setSelectedDate(payload.date);

      const [y, m] = payload.date.split("-").map(Number);

      setViewDate(new Date(y, m - 1, 1));

      setFormOpen(false);
      setEditingId(null);
      setForm(emptyForm());

      window.dispatchEvent(new Event("scholarpoint-data-change"));
    } catch (error) {
      console.error("Save Event Error:", error);

      setEventError(error.message || "Unable to save event.");
    } finally {
      setSavingEvent(false);
    }
  };

  // ================= DELETE EVENT API =================

  const deleteEvent = async (id) => {
    if (!window.confirm("Are you sure you want to delete this event?")) {
      return;
    }

    try {
      setDeletingEventId(id);
      setEventError("");

      const response = await fetch(`${EVENTS_API}/${id}`, {
        method: "DELETE",
      });

      await readApiResponse(response);

      setEvents((previous) => previous.filter((event) => event.id !== id));

      window.dispatchEvent(new Event("scholarpoint-data-change"));
    } catch (error) {
      console.error("Delete Event Error:", error);

      setEventError(error.message || "Unable to delete event.");
    } finally {
      setDeletingEventId(null);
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

          <button
            type="button"
            onClick={openAddForm}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#E5A000] px-5 py-3 text-sm font-bold text-[#082B4C] transition hover:bg-amber-300"
          >
            <Plus size={18} />
            Add New Event
          </button>
        </div>

        {/* ================= FEE API ERROR ================= */}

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

        {/* ================= EVENT API ERROR ================= */}

        {eventError && (
          <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={18} />

            <span className="flex-1">{eventError}</span>

            <button
              type="button"
              onClick={fetchEvents}
              className="font-bold underline"
            >
              Retry
            </button>

            <button
              type="button"
              onClick={() => setEventError("")}
              aria-label="Close error"
            >
              <X size={17} />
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

                {/* FEE LOADING */}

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

                        {eventsLoading && (
                          <Loader2
                            size={15}
                            className="animate-spin text-slate-400"
                          />
                        )}
                      </div>

                      {eventsLoading ? (
                        <div className="flex items-center justify-center rounded-xl bg-slate-50 p-6">
                          <Loader2
                            size={22}
                            className="animate-spin text-[#082B4C]"
                          />
                          <span className="ml-2 text-sm text-slate-500">
                            Loading events...
                          </span>
                        </div>
                      ) : selectedEvents.length === 0 ? (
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
                                    disabled={deletingEventId === event.id}
                                    className="rounded-lg p-2 text-blue-600 hover:bg-blue-50 disabled:opacity-50"
                                    title="Edit"
                                  >
                                    <Pencil size={16} />
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => deleteEvent(event.id)}
                                    disabled={deletingEventId === event.id}
                                    className="rounded-lg p-2 text-red-500 hover:bg-red-50 disabled:opacity-50"
                                    title="Delete"
                                  >
                                    {deletingEventId === event.id ? (
                                      <Loader2
                                        size={16}
                                        className="animate-spin"
                                      />
                                    ) : (
                                      <Trash2 size={16} />
                                    )}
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
                    onClick={() => {
                      setFormOpen(false);
                      setEventError("");
                    }}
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
                    disabled={savingEvent}
                    onClick={() => {
                      setFormOpen(false);
                      setEventError("");
                    }}
                    className="flex-1 rounded-xl border border-slate-200 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={savingEvent}
                    className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#082B4C] py-3 text-sm font-bold text-white hover:bg-[#E5A000] hover:text-[#082B4C] disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {savingEvent && (
                      <Loader2 size={16} className="animate-spin" />
                    )}

                    {savingEvent
                      ? "Saving..."
                      : editingId
                        ? "Update Event"
                        : "Save Event"}
                  </button>
                </div>
              </form>
            )}
          </section>
        </div>

        {/* ================= UPCOMING EVENTS ================= */}

        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          {/* Header */}
          <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:p-6">
            <div>
              <h2 className="text-lg font-bold text-[#082B4C]">
                Upcoming Events
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                View and manage your future scheduled activities.
              </p>
            </div>

            <div className="relative w-full sm:max-w-xs">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search events..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-700 outline-none transition focus:border-[#E5A000] focus:bg-white focus:ring-2 focus:ring-amber-100"
              />
            </div>
          </div>

          {/* Table Content */}
          {eventsLoading ? (
            <div className="flex items-center justify-center gap-3 p-12">
              <Loader2 size={23} className="animate-spin text-[#082B4C]" />
              <span className="text-sm font-medium text-slate-500">
                Loading upcoming events...
              </span>
            </div>
          ) : upcomingEvents.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-4 py-12 text-center">
              <div className="mb-3 rounded-full bg-blue-50 p-4">
                <CalendarDays size={28} className="text-[#082B4C]" />
              </div>
              <h3 className="font-semibold text-[#082B4C]">
                No Upcoming Events
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                There are no future events available right now.
              </p>
            </div>
          ) : (
            <div className="w-full overflow-x-auto">
              <table className="w-full min-w-[750px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50">
                    <th className="px-5 py-4 text-left text-xs font-bold uppercase tracking-wider text-slate-500">
                      Event Name
                    </th>
                    <th className="px-5 py-4 text-center text-xs font-bold uppercase tracking-wider text-slate-500">
                      Event Date
                    </th>
                    <th className="px-5 py-4 text-center text-xs font-bold uppercase tracking-wider text-slate-500">
                      Event Time
                    </th>
                    <th className="px-5 py-4 text-left text-xs font-bold uppercase tracking-wider text-slate-500">
                      Description
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {upcomingEvents.map((event) => (
                    <tr
                      key={event.id}
                      onClick={() => goToDate(event.date)}
                      className="cursor-pointer transition-colors hover:bg-amber-50/60"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-[#082B4C]">
                            <CalendarDays size={17} />
                          </div>
                          <span className="font-semibold text-[#082B4C]">
                            {event.title}
                          </span>
                        </div>
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-center text-sm font-medium text-slate-600">
                        {formatDate(event.date)}
                      </td>

                      <td className="whitespace-nowrap px-5 py-4 text-center text-sm text-slate-600">
                        <span className="inline-flex items-center gap-1.5">
                          <Clock size={14} className="text-slate-400" />
                          {event.time || "-"}
                        </span>
                      </td>

                      <td className="max-w-[300px] px-5 py-4 text-sm text-slate-500">
                        <p className="line-clamp-2">
                          {event.description || "No description available"}
                        </p>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Footer */}
          {!eventsLoading && upcomingEvents.length > 0 && (
            <div className="border-t border-slate-100 bg-slate-50/70 px-5 py-3">
              <p className="text-xs font-medium text-slate-500">
                Showing {upcomingEvents.length} upcoming event
                {upcomingEvents.length !== 1 ? "s" : ""}
              </p>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
