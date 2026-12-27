"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  XCircle,
  Clock3,
  Search,
  Save,
  Users,
  ClipboardCheck,
  History,
  Eye,
  X,
  RefreshCw,
  CalendarDays,
  AlertCircle,
  Loader2,
  CalendarCheck,
} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const field =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-[#E5A000] focus:ring-2 focus:ring-[#E5A000]/20";

// =====================================
// DATE HELPERS
// =====================================

const getToday = () => {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
};

const formatDate = (date) => {
  if (!date) return "-";

  const parsed = new Date(`${date}T00:00:00`);

  if (Number.isNaN(parsed.getTime())) return date;

  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

// =====================================
// STUDENT HELPERS
// =====================================

const getName = (student) =>
  student?.name ||
  student?.studentName ||
  student?.fullName ||
  "Unknown Student";

const getClass = (student) =>
  student?.cls || student?.class || student?.standard || "-";

const getStudentId = (student) =>
  student?._id || student?.id || student?.studentId || "";

const isActive = (student) =>
  student?.active !== false &&
  String(student?.status || "").toLowerCase() !== "left";

// =====================================
// STATUS STYLES
// =====================================

const statusStyles = {
  Present: "bg-green-50 text-green-700 border-green-200",
  Absent: "bg-red-50 text-red-700 border-red-200",
  Leave: "bg-amber-50 text-amber-700 border-amber-200",
};

// =====================================
// SAFE API HANDLER
// =====================================

const fetchJSON = async (url, options = {}) => {
  const response = await fetch(url, {
    ...options,
    headers: {
      Accept: "application/json",
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
    cache: "no-store",
  });

  const contentType = response.headers.get("content-type") || "";

  if (!contentType.includes("application/json")) {
    const responseText = await response.text();

    console.error("Invalid API Response:", responseText);

    throw new Error(
      `API JSON response nahi de rahi. Status: ${response.status}. Backend route check karo.`,
    );
  }

  const data = await response.json();

  if (!response.ok || data.success === false) {
    throw new Error(data.message || `Request failed: ${response.status}`);
  }

  return data;
};

// =====================================
// MAIN COMPONENT
// =====================================

export default function AttendancePage() {
  const router = useRouter();

  // =====================================
  // MAIN STATES
  // =====================================

  const [authChecked, setAuthChecked] = useState(false);

  const [students, setStudents] = useState([]);

  const [attendance, setAttendance] = useState({});

  // Important: Empty initial value prevents prerender date error
  const [date, setDate] = useState("");

  const [query, setQuery] = useState("");
  const [classFilter, setClassFilter] = useState("All");
  const [filter, setFilter] = useState("All");

  const [loading, setLoading] = useState(true);
  const [attendanceLoading, setAttendanceLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [savedMessage, setSavedMessage] = useState("");
  const [loadError, setLoadError] = useState("");

  // =====================================
  // HISTORY STATES
  // =====================================

  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyError, setHistoryError] = useState("");

  const [showHistory, setShowHistory] = useState(false);
  const [selectedHistory, setSelectedHistory] = useState(null);

  // =====================================
  // AUTH CHECK
  // =====================================

  useEffect(() => {
    const isAdmin = sessionStorage.getItem("scholarpoint_admin") === "true";

    if (!isAdmin) {
      router.replace("/adminlogin");
      return;
    }

    // Calculate date only in browser after mount
    setDate(getToday());

    setAuthChecked(true);
  }, [router]);

  // =====================================
  // LOAD STUDENTS
  // =====================================

  const loadStudents = useCallback(async () => {
    try {
      setLoading(true);
      setLoadError("");

      const data = await fetchJSON(`${API_URL}/students`);

      const studentList = Array.isArray(data.students)
        ? data.students
        : Array.isArray(data.data)
          ? data.data
          : [];

      setStudents(studentList.filter(isActive));
    } catch (error) {
      console.error("Students Error:", error);

      setLoadError(error.message || "Students load nahi hue.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authChecked) return;

    loadStudents();

    const handleDataChange = () => {
      loadStudents();
    };

    window.addEventListener("scholarpoint-data-change", handleDataChange);

    return () => {
      window.removeEventListener("scholarpoint-data-change", handleDataChange);
    };
  }, [authChecked, loadStudents]);

  // =====================================
  // LOAD ATTENDANCE BY DATE
  // =====================================

  const loadAttendance = useCallback(async () => {
    if (!date) return;

    try {
      setAttendanceLoading(true);
      setLoadError("");
      setSavedMessage("");

      const data = await fetchJSON(
        `${API_URL}/attendance?date=${encodeURIComponent(date)}`,
      );

      setAttendance((previous) => ({
        ...previous,
        [date]: data.attendance || {},
      }));
    } catch (error) {
      console.error("Attendance Error:", error);

      setLoadError(error.message || "Attendance load nahi hui.");

      setAttendance((previous) => ({
        ...previous,
        [date]: {},
      }));
    } finally {
      setAttendanceLoading(false);
    }
  }, [date]);

  useEffect(() => {
    if (!authChecked || !date) return;

    loadAttendance();
  }, [authChecked, date, loadAttendance]);

  // =====================================
  // LOAD ATTENDANCE HISTORY
  // =====================================

  const loadHistory = useCallback(async () => {
    try {
      setHistoryLoading(true);
      setHistoryError("");

      const data = await fetchJSON(`${API_URL}/attendance/history`);

      setHistory(Array.isArray(data.history) ? data.history : []);
    } catch (error) {
      console.error("History Error:", error);

      setHistoryError(error.message || "History load nahi hui.");

      setHistory([]);
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  const openHistory = () => {
    setShowHistory(true);
    loadHistory();
  };

  // =====================================
  // ACTIVE STUDENTS
  // =====================================

  const activeStudents = useMemo(() => students.filter(isActive), [students]);

  const dateRecords = attendance[date] || {};

  const getStatus = (studentId) => dateRecords[studentId] || "";

  // =====================================
  // CLASS OPTIONS
  // =====================================

  const classOptions = useMemo(() => {
    return [
      "All",
      ...new Set(
        activeStudents.map(getClass).filter((item) => item && item !== "-"),
      ),
    ];
  }, [activeStudents]);

  // =====================================
  // FILTER STUDENTS
  // =====================================

  const visibleStudents = useMemo(() => {
    return activeStudents.filter((student) => {
      const name = getName(student).toLowerCase();

      const studentClass = getClass(student);

      const studentStatus = dateRecords[getStudentId(student)] || "";

      const matchesSearch = name.includes(query.toLowerCase());

      const matchesClass =
        classFilter === "All" || studentClass === classFilter;

      const matchesStatus =
        filter === "All" ||
        (filter === "Unmarked" && !studentStatus) ||
        studentStatus === filter;

      return matchesSearch && matchesClass && matchesStatus;
    });
  }, [activeStudents, query, classFilter, filter, dateRecords]);

  // =====================================
  // ATTENDANCE COUNTS
  // =====================================

  const counts = useMemo(() => {
    const values = Object.values(dateRecords);

    const present = values.filter((value) => value === "Present").length;

    const absent = values.filter((value) => value === "Absent").length;

    const leave = values.filter((value) => value === "Leave").length;

    const marked = present + absent + leave;

    return {
      present,
      absent,
      leave,
      marked,
      unmarked: Math.max(activeStudents.length - marked, 0),
      total: activeStudents.length,
    };
  }, [dateRecords, activeStudents]);

  const progress =
    counts.total > 0 ? Math.round((counts.marked / counts.total) * 100) : 0;

  // =====================================
  // SET STUDENT STATUS
  // =====================================

  const setStudentStatus = (studentId, status) => {
    setAttendance((previous) => ({
      ...previous,
      [date]: {
        ...(previous[date] || {}),
        [studentId]: status,
      },
    }));

    setSavedMessage("");
  };

  // =====================================
  // MARK ALL STUDENTS
  // =====================================

  const markAll = (status) => {
    const updatedRecords = {};

    activeStudents.forEach((student) => {
      const studentId = getStudentId(student);

      if (studentId) {
        updatedRecords[studentId] = status;
      }
    });

    setAttendance((previous) => ({
      ...previous,
      [date]: {
        ...(previous[date] || {}),
        ...updatedRecords,
      },
    }));

    setSavedMessage("");
  };

  // =====================================
  // SAVE ATTENDANCE
  // =====================================

  const saveAttendance = async () => {
    try {
      if (!date) {
        alert("Please select attendance date.");
        return;
      }

      if (counts.marked === 0) {
        alert("Please mark attendance first.");
        return;
      }

      setSaving(true);
      setSavedMessage("");
      setLoadError("");

      const records = attendance[date] || {};

      const data = await fetchJSON(`${API_URL}/attendance`, {
        method: "POST",
        body: JSON.stringify({
          date,
          records,
        }),
      });

      setAttendance((previous) => ({
        ...previous,
        [date]: data.attendance || records,
      }));

      setSavedMessage(
        data.message || "Attendance saved successfully in database.",
      );

      await loadHistory();
    } catch (error) {
      console.error("Save Attendance Error:", error);

      setLoadError(error.message || "Attendance save nahi hui.");
    } finally {
      setSaving(false);
    }
  };

  // =====================================
  // HISTORY DETAILS
  // =====================================

  const viewHistoryRecord = (item) => {
    setSelectedHistory(item);
  };

  const closeHistoryDetails = () => {
    setSelectedHistory(null);
  };

  const loadHistoryDate = (historyDate) => {
    setDate(historyDate);
    setShowHistory(false);
    setSelectedHistory(null);
  };

  // =====================================
  // INITIAL LOADING
  // =====================================

  if (!authChecked) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F3F6FA]">
        <Loader2 className="animate-spin text-[#E5A000]" size={32} />
      </div>
    );
  }

  // =====================================
  // MAIN UI
  // =====================================

  return (
    <div className="min-h-screen bg-[#F3F6FA] p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        {/* HEADER */}

        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wider text-[#E5A000]">
              Student Management
            </p>

            <h1 className="mt-1 text-2xl font-bold text-[#082B4C] sm:text-3xl">
              Attendance Management
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Manage student attendance and date-wise records.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={openHistory}
              className="inline-flex items-center gap-2 rounded-xl border border-[#082B4C] bg-white px-4 py-2.5 text-sm font-semibold text-[#082B4C] transition hover:bg-slate-50"
            >
              <History size={18} />
              Attendance History
            </button>

            <button
              onClick={loadStudents}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-xl bg-[#082B4C] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#10436f] disabled:opacity-50"
            >
              <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
              Refresh
            </button>
          </div>
        </div>

        {/* ERROR */}

        {loadError && (
          <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={20} className="mt-0.5 shrink-0" />

            <div className="flex-1">
              <p className="font-semibold">Something went wrong</p>

              <p className="mt-1">{loadError}</p>
            </div>

            <button
              onClick={() => setLoadError("")}
              className="text-red-500 hover:text-red-700"
            >
              <X size={18} />
            </button>
          </div>
        )}

        {/* SUCCESS */}

        {savedMessage && (
          <div className="flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 p-4 text-sm font-medium text-green-700">
            <CheckCircle2 size={19} />
            {savedMessage}
          </div>
        )}

        {/* DATE SELECTOR */}

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="grid gap-4 md:grid-cols-2 md:items-end">
            <div>
              <label className="mb-2 block text-sm font-semibold text-[#082B4C]">
                Select Attendance Date
              </label>

              <div className="relative">
                <CalendarDays
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="date"
                  value={date}
                  max={date || undefined}
                  onChange={(e) => setDate(e.target.value)}
                  disabled={!date}
                  className={`${field} pl-10`}
                />
              </div>
            </div>

            <div className="flex items-center gap-2 text-sm text-slate-500">
              <CalendarCheck size={18} className="text-[#E5A000]" />
              Selected Date:
              <span className="font-semibold text-[#082B4C]">
                {date ? formatDate(date) : "Loading..."}
              </span>
            </div>
          </div>
        </div>

        {/* SUMMARY CARDS */}

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">
                Total Students
              </p>
              <Users className="text-[#082B4C]" size={21} />
            </div>

            <h2 className="mt-3 text-2xl font-bold text-[#082B4C]">
              {counts.total}
            </h2>
          </div>

          <div className="rounded-2xl border border-green-100 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">Present</p>
              <CheckCircle2 className="text-green-600" size={21} />
            </div>

            <h2 className="mt-3 text-2xl font-bold text-green-600">
              {counts.present}
            </h2>
          </div>

          <div className="rounded-2xl border border-red-100 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">Absent</p>
              <XCircle className="text-red-600" size={21} />
            </div>

            <h2 className="mt-3 text-2xl font-bold text-red-600">
              {counts.absent}
            </h2>
          </div>

          <div className="rounded-2xl border border-amber-100 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">Leave</p>
              <Clock3 className="text-amber-600" size={21} />
            </div>

            <h2 className="mt-3 text-2xl font-bold text-amber-600">
              {counts.leave}
            </h2>
          </div>
        </div>

        {/* PROGRESS */}

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-3 flex items-center justify-between gap-3">
            <div>
              <h3 className="font-bold text-[#082B4C]">Attendance Progress</h3>

              <p className="mt-1 text-xs text-slate-500">
                {counts.marked} of {counts.total} students marked
              </p>
            </div>

            <span className="text-lg font-bold text-[#E5A000]">
              {progress}%
            </span>
          </div>

          <div className="h-3 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-[#E5A000] transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className="mt-3 flex flex-wrap justify-between gap-2 text-xs text-slate-500">
            <span>Marked: {counts.marked}</span>
            <span>Unmarked: {counts.unmarked}</span>
          </div>
        </div>

        {/* STUDENT ATTENDANCE */}

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 lg:flex-row lg:items-center">
            <div>
              <h2 className="text-lg font-bold text-[#082B4C]">
                Student Attendance
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Mark Present, Absent or Leave for each student.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => markAll("Present")}
                disabled={
                  loading || attendanceLoading || activeStudents.length === 0
                }
                className="rounded-lg bg-green-50 px-3 py-2 text-xs font-semibold text-green-700 hover:bg-green-100 disabled:opacity-50"
              >
                Mark All Present
              </button>

              <button
                onClick={() => markAll("Absent")}
                disabled={
                  loading || attendanceLoading || activeStudents.length === 0
                }
                className="rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
              >
                Mark All Absent
              </button>
            </div>
          </div>

          {/* SEARCH AND FILTER */}

          <div className="grid gap-3 border-b border-slate-100 p-5 md:grid-cols-3">
            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                placeholder="Search student..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className={`${field} pl-10`}
              />
            </div>

            <select
              value={classFilter}
              onChange={(e) => setClassFilter(e.target.value)}
              className={field}
            >
              {classOptions.map((item) => (
                <option key={item} value={item}>
                  {item === "All" ? "All Classes" : item}
                </option>
              ))}
            </select>

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className={field}
            >
              <option value="All">All Students</option>
              <option value="Present">Present</option>
              <option value="Absent">Absent</option>
              <option value="Leave">Leave</option>
              <option value="Unmarked">Unmarked</option>
            </select>
          </div>

          {/* STUDENT TABLE */}

          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] text-left">
              <thead className="bg-slate-50">
                <tr className="text-xs uppercase tracking-wide text-slate-500">
                  <th className="px-5 py-4">#</th>
                  <th className="px-5 py-4">Student Name</th>
                  <th className="px-5 py-4">Class</th>
                  <th className="px-5 py-4">Attendance Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {loading || attendanceLoading ? (
                  <tr>
                    <td colSpan="4" className="py-14 text-center">
                      <Loader2
                        size={28}
                        className="mx-auto animate-spin text-[#E5A000]"
                      />

                      <p className="mt-3 text-sm text-slate-500">
                        Loading attendance...
                      </p>
                    </td>
                  </tr>
                ) : visibleStudents.length === 0 ? (
                  <tr>
                    <td
                      colSpan="4"
                      className="py-14 text-center text-sm text-slate-500"
                    >
                      No students found.
                    </td>
                  </tr>
                ) : (
                  visibleStudents.map((student, index) => {
                    const studentId = getStudentId(student);
                    const status = getStatus(studentId);

                    return (
                      <tr
                        key={studentId || index}
                        className="transition hover:bg-slate-50"
                      >
                        <td className="px-5 py-4 text-sm text-slate-500">
                          {index + 1}
                        </td>

                        <td className="px-5 py-4">
                          <p className="font-semibold text-[#082B4C]">
                            {getName(student)}
                          </p>
                        </td>

                        <td className="px-5 py-4 text-sm text-slate-600">
                          {getClass(student)}
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex flex-wrap gap-2">
                            {["Present", "Absent", "Leave"].map((item) => (
                              <button
                                key={item}
                                onClick={() =>
                                  setStudentStatus(studentId, item)
                                }
                                disabled={!studentId}
                                className={`rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                                  status === item
                                    ? statusStyles[item]
                                    : "border-slate-200 bg-white text-slate-500 hover:bg-slate-50"
                                }`}
                              >
                                {item}
                              </button>
                            ))}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* SAVE FOOTER */}

          <div className="flex flex-col justify-between gap-4 border-t border-slate-100 bg-slate-50 p-5 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-semibold text-[#082B4C]">
                {counts.marked} students marked
              </p>

              <p className="mt-1 text-xs text-slate-500">
                Unmarked students: {counts.unmarked}
              </p>
            </div>

            <button
              onClick={saveAttendance}
              disabled={
                saving || loading || attendanceLoading || counts.marked === 0
              }
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#082B4C] px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#10436f] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save size={18} />
                  Save Attendance
                </>
              )}
            </button>
          </div>
        </div>

        {/* ATTENDANCE HISTORY */}

        {showHistory && (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5">
              <div>
                <h2 className="flex items-center gap-2 text-lg font-bold text-[#082B4C]">
                  <History size={21} className="text-[#E5A000]" />
                  Saved Attendance History
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Date-wise attendance records stored in database.
                </p>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={loadHistory}
                  disabled={historyLoading}
                  className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
                  title="Refresh history"
                >
                  <RefreshCw
                    size={18}
                    className={historyLoading ? "animate-spin" : ""}
                  />
                </button>

                <button
                  onClick={() => {
                    setShowHistory(false);
                    setSelectedHistory(null);
                  }}
                  className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            {historyError && (
              <div className="m-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                <p className="font-semibold">History could not be loaded</p>

                <p className="mt-1">{historyError}</p>

                <p className="mt-2 text-xs">
                  Check GET /api/attendance/history in backend.
                </p>
              </div>
            )}

            <div className="p-5">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm text-slate-500">Total saved dates</p>

                  <h3 className="mt-1 text-2xl font-bold text-[#082B4C]">
                    {history.length}
                  </h3>
                </div>

                <span className="rounded-lg bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-600">
                  All Dates
                </span>
              </div>

              {historyLoading ? (
                <div className="py-12 text-center">
                  <Loader2
                    size={28}
                    className="mx-auto animate-spin text-[#E5A000]"
                  />

                  <p className="mt-3 text-sm text-slate-500">
                    Loading saved records...
                  </p>
                </div>
              ) : history.length === 0 && !historyError ? (
                <div className="rounded-xl border border-dashed border-slate-300 py-12 text-center">
                  <History size={36} className="mx-auto text-slate-300" />

                  <h3 className="mt-3 font-bold text-[#082B4C]">
                    No Attendance History
                  </h3>

                  <p className="mt-1 text-sm text-slate-500">
                    Save attendance to create your first history record.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[650px] text-left">
                    <thead className="bg-slate-50">
                      <tr className="text-xs uppercase tracking-wide text-slate-500">
                        <th className="px-4 py-3">Date</th>
                        <th className="px-4 py-3">Total</th>
                        <th className="px-4 py-3">Present</th>
                        <th className="px-4 py-3">Absent</th>
                        <th className="px-4 py-3">Leave</th>
                        <th className="px-4 py-3">Action</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                      {history.map((item) => (
                        <tr
                          key={item._id || item.date}
                          className="hover:bg-slate-50"
                        >
                          <td className="px-4 py-4">
                            <p className="font-semibold text-[#082B4C]">
                              {formatDate(item.date)}
                            </p>
                          </td>

                          <td className="px-4 py-4 text-sm font-semibold text-slate-700">
                            {item.totalRecords ?? item.records?.length ?? 0}
                          </td>

                          <td className="px-4 py-4 text-sm font-semibold text-green-600">
                            {item.counts?.Present ?? 0}
                          </td>

                          <td className="px-4 py-4 text-sm font-semibold text-red-600">
                            {item.counts?.Absent ?? 0}
                          </td>

                          <td className="px-4 py-4 text-sm font-semibold text-amber-600">
                            {item.counts?.Leave ?? 0}
                          </td>

                          <td className="px-4 py-4">
                            <button
                              onClick={() => viewHistoryRecord(item)}
                              className="inline-flex items-center gap-2 rounded-lg bg-[#082B4C] px-3 py-2 text-xs font-semibold text-white hover:bg-[#10436f]"
                            >
                              <Eye size={15} />
                              View
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* HISTORY DETAILS MODAL */}

        {selectedHistory && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-6">
            <div className="max-h-[90vh] w-full max-w-4xl overflow-hidden rounded-2xl bg-white shadow-2xl">
              <div className="flex items-center justify-between border-b border-slate-100 p-5">
                <div>
                  <h2 className="text-lg font-bold text-[#082B4C]">
                    Attendance Details
                  </h2>

                  <p className="mt-1 text-sm text-slate-500">
                    {formatDate(selectedHistory.date)}
                  </p>
                </div>

                <button
                  onClick={closeHistoryDetails}
                  className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-slate-50"
                >
                  <X size={20} />
                </button>
              </div>

              {/* MODAL COUNTS */}

              <div className="grid grid-cols-2 gap-3 p-5 sm:grid-cols-4">
                <div className="rounded-xl bg-slate-50 p-3">
                  <p className="text-xs text-slate-500">Total</p>

                  <p className="mt-1 text-xl font-bold text-[#082B4C]">
                    {selectedHistory.totalRecords ??
                      selectedHistory.records?.length ??
                      0}
                  </p>
                </div>

                <div className="rounded-xl bg-green-50 p-3">
                  <p className="text-xs text-green-700">Present</p>

                  <p className="mt-1 text-xl font-bold text-green-700">
                    {selectedHistory.counts?.Present ?? 0}
                  </p>
                </div>

                <div className="rounded-xl bg-red-50 p-3">
                  <p className="text-xs text-red-700">Absent</p>

                  <p className="mt-1 text-xl font-bold text-red-700">
                    {selectedHistory.counts?.Absent ?? 0}
                  </p>
                </div>

                <div className="rounded-xl bg-amber-50 p-3">
                  <p className="text-xs text-amber-700">Leave</p>

                  <p className="mt-1 text-xl font-bold text-amber-700">
                    {selectedHistory.counts?.Leave ?? 0}
                  </p>
                </div>
              </div>

              {/* MODAL TABLE */}

              <div className="max-h-[45vh] overflow-auto px-5 pb-5">
                <table className="w-full min-w-[500px] text-left">
                  <thead className="sticky top-0 bg-slate-50">
                    <tr className="text-xs uppercase text-slate-500">
                      <th className="px-3 py-3">#</th>
                      <th className="px-3 py-3">Student Name</th>
                      <th className="px-3 py-3">Class</th>
                      <th className="px-3 py-3">Status</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {(selectedHistory.records || []).map((record, index) => (
                      <tr key={record.studentId || index}>
                        <td className="px-3 py-3 text-sm text-slate-500">
                          {index + 1}
                        </td>

                        <td className="px-3 py-3 text-sm font-semibold text-[#082B4C]">
                          {record.studentName || "Unknown Student"}
                        </td>

                        <td className="px-3 py-3 text-sm text-slate-600">
                          {record.studentClass || "-"}
                        </td>

                        <td className="px-3 py-3">
                          <span
                            className={`inline-flex rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                              statusStyles[record.status] ||
                              "border-slate-200 bg-slate-50 text-slate-600"
                            }`}
                          >
                            {record.status}
                          </span>
                        </td>
                      </tr>
                    ))}

                    {(!selectedHistory.records ||
                      selectedHistory.records.length === 0) && (
                      <tr>
                        <td
                          colSpan="4"
                          className="py-10 text-center text-sm text-slate-500"
                        >
                          No student records found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* MODAL FOOTER */}

              <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 bg-slate-50 p-4">
                <button
                  onClick={() => loadHistoryDate(selectedHistory.date)}
                  className="rounded-xl bg-[#082B4C] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#10436f]"
                >
                  Open This Date
                </button>

                <button
                  onClick={closeHistoryDetails}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* FOOTER INFO */}

        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-blue-100 bg-blue-50 p-4 text-xs text-blue-800">
          <ClipboardCheck size={17} />
          Attendance is saved date-wise in MongoDB. You can view saved records
          from Attendance History.
        </div>
      </div>
    </div>
  );
}
