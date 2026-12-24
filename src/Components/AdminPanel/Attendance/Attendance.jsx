"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CalendarDays,
  CheckCircle2,
  XCircle,
  Clock3,
  Search,
  Save,
  Users,
  ClipboardCheck,
} from "lucide-react";

import Sidebar from "../Sidebar/Sidebar";
import Navbar from "../Navbar/Navbar";

const STUDENTS_KEY = "scholarpoint_students_v1";
const ATTENDANCE_KEY = "scholarpoint_attendance_v1";

const field =
  "w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-[#E5A000] focus:ring-2 focus:ring-[#E5A000]/20";

// Build YYYY-MM-DD using the browser's current time, only when called in useEffect.
const getToday = (currentDate) => {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(currentDate);

  const year = parts.find((part) => part.type === "year")?.value;
  const month = parts.find((part) => part.type === "month")?.value;
  const day = parts.find((part) => part.type === "day")?.value;
  return `${year}-${month}-${day}`;
};

const readStorage = (key, fallback) => {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
};

const getName = (student) =>
  student.name || student.studentName || student.fullName || "Unnamed Student";

const getClass = (student) =>
  student.cls || student.class || student.standard || "-";

const isActive = (student) =>
  student.active !== false &&
  student.status !== "Left" &&
  student.studentStatus !== "Left";

const statusStyles = {
  Present: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Absent: "bg-red-50 text-red-700 border-red-200",
  Leave: "bg-amber-50 text-amber-700 border-amber-200",
};

export default function Attendance() {
  const router = useRouter();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState({});
  const [date, setDate] = useState("");
  const [query, setQuery] = useState("");
  const [classFilter, setClassFilter] = useState("All");
  const [filter, setFilter] = useState("All");
  const [savedMessage, setSavedMessage] = useState("");

  useEffect(() => {
    if (sessionStorage.getItem("scholarpoint_admin") !== "true") {
      router.replace("/adminlogin");
      return;
    }

    const savedStudents = readStorage(STUDENTS_KEY, []);
    const savedAttendance = readStorage(ATTENDANCE_KEY, {});

    setStudents(Array.isArray(savedStudents) ? savedStudents : []);
    setAttendance(
      savedAttendance && typeof savedAttendance === "object"
        ? savedAttendance
        : {},
    );
    setDate(getToday(new Date()));
    setAuthChecked(true);
  }, [router]);

  useEffect(() => {
    if (!authChecked) return;

    const refreshStudents = () => {
      const latest = readStorage(STUDENTS_KEY, []);
      setStudents(Array.isArray(latest) ? latest : []);
      setAttendance(readStorage(ATTENDANCE_KEY, {}));
    };

    window.addEventListener("storage", refreshStudents);
    window.addEventListener("scholarpoint-data-change", refreshStudents);

    return () => {
      window.removeEventListener("storage", refreshStudents);
      window.removeEventListener("scholarpoint-data-change", refreshStudents);
    };
  }, [authChecked]);

  const handleLogout = () => {
    sessionStorage.removeItem("scholarpoint_admin");
    router.replace("/adminlogin");
  };

  const activeStudents = useMemo(() => students.filter(isActive), [students]);

  const dateRecords = attendance[date] || {};

  const visibleStudents = useMemo(() => {
    return activeStudents.filter((student) => {
      const nameMatch = getName(student)
        .toLowerCase()
        .includes(query.trim().toLowerCase());

      const classMatch =
        classFilter === "All" || getClass(student) === classFilter;

      const studentStatus = dateRecords[student.id] || "Not Marked";
      const attendanceMatch = filter === "All" || studentStatus === filter;

      return nameMatch && classMatch && attendanceMatch;
    });
  }, [activeStudents, query, classFilter, filter, dateRecords]);

  const counts = useMemo(() => {
    const result = { Present: 0, Absent: 0, Leave: 0, "Not Marked": 0 };
    activeStudents.forEach((student) => {
      const status = dateRecords[student.id] || "Not Marked";
      if (result[status] !== undefined) result[status] += 1;
    });
    return result;
  }, [activeStudents, dateRecords]);

  const setStudentStatus = (studentId, status) => {
    setAttendance((current) => ({
      ...current,
      [date]: {
        ...(current[date] || {}),
        [studentId]: status,
      },
    }));
    setSavedMessage("");
  };

  const markAll = (status) => {
    const updated = { ...(attendance[date] || {}) };
    activeStudents.forEach((student) => {
      updated[student.id] = status;
    });
    setAttendance((current) => ({ ...current, [date]: updated }));
    setSavedMessage("");
  };

  const saveAttendance = () => {
    localStorage.setItem(ATTENDANCE_KEY, JSON.stringify(attendance));
    window.dispatchEvent(new Event("scholarpoint-data-change"));
    setSavedMessage("Attendance saved successfully.");
    window.setTimeout(() => setSavedMessage(""), 3000);
  };

  const classOptions = [
    ...new Set(activeStudents.map(getClass).filter((value) => value !== "-")),
  ].sort();

  if (!authChecked) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-300 border-t-[#E5A000]" />
          <p className="mt-4 text-sm font-medium text-slate-500">
            Loading Attendance...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F3F6FA]">
      <Sidebar
        onLogout={handleLogout}
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />

      <main className="min-h-screen md:ml-64">
        <Navbar
          onLogout={handleLogout}
          onMenuClick={() => setMobileOpen(true)}
        />

        <section className="space-y-6 p-4 sm:p-6 lg:p-8">
          {/* Header */}
          <div className="relative flex flex-col gap-5 overflow-hidden rounded-3xl bg-gradient-to-br from-[#082B4C] via-[#0B3B63] to-[#124B70] p-6 text-white shadow-lg sm:flex-row sm:items-center sm:justify-between sm:p-7">
            <div>
              <div className="flex items-center gap-2">
                <ClipboardCheck size={25} className="text-[#E5A000]" />
                <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
                  Attendance
                </h1>
              </div>
              <p className="mt-2 text-sm text-blue-100/90">
                Manage daily student attendance
              </p>
            </div>

            <label className="text-sm font-medium text-blue-100">
              Select Date
              <input
                type="date"
                value={date}
                onChange={(event) => {
                  setDate(event.target.value);
                  setSavedMessage("");
                }}
                className="mt-1 min-w-[185px] rounded-xl border border-white/20 bg-white px-3 py-2.5 text-sm font-semibold text-slate-700 outline-none focus:border-[#E5A000] focus:ring-2 focus:ring-[#E5A000]/30"
              />
            </label>
          </div>

          {/* Summary */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              {
                title: "Total Students",
                value: activeStudents.length,
                icon: Users,
                color: "text-[#082B4C]",
              },
              {
                title: "Present",
                value: counts.Present,
                icon: CheckCircle2,
                color: "text-emerald-700",
              },
              {
                title: "Absent",
                value: counts.Absent,
                icon: XCircle,
                color: "text-red-600",
              },
              {
                title: "Leave / Not Marked",
                value: counts.Leave + counts["Not Marked"],
                icon: Clock3,
                color: "text-amber-600",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-slate-500">
                        {item.title}
                      </p>
                      <p
                        className={`mt-2 text-2xl font-extrabold ${item.color}`}
                      >
                        {item.value}
                      </p>
                    </div>
                    <div className="rounded-2xl bg-slate-50 p-3">
                      <Icon size={23} className={item.color} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Attendance completion */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-bold text-[#082B4C]">
                  Attendance Progress
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  {counts.Present + counts.Absent + counts.Leave} out of{" "}
                  {activeStudents.length} students marked
                </p>
              </div>
              <span className="rounded-full bg-blue-50 px-3 py-1.5 text-sm font-bold text-[#082B4C]">
                {activeStudents.length
                  ? Math.round(
                      ((counts.Present + counts.Absent + counts.Leave) /
                        activeStudents.length) *
                        100,
                    )
                  : 0}
                % Complete
              </span>
            </div>
            <div className="h-3 overflow-hidden rounded-full bg-slate-100">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#E5A000] to-emerald-500 transition-all duration-300"
                style={{
                  width: `${
                    activeStudents.length
                      ? ((counts.Present + counts.Absent + counts.Leave) /
                          activeStudents.length) *
                        100
                      : 0
                  }%`,
                }}
              />
            </div>
          </div>

          {/* Attendance table */}
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-col gap-4 border-b border-slate-100 p-5 sm:p-6">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <h2 className="text-lg font-extrabold tracking-tight text-[#082B4C]">
                    Daily Attendance Register
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Select Present, Absent or Leave for each student.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => markAll("Present")}
                    className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-bold text-emerald-700 transition hover:bg-emerald-100"
                  >
                    Mark All Present
                  </button>
                  <button
                    type="button"
                    onClick={() => markAll("Absent")}
                    className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-bold text-red-700 transition hover:bg-red-100"
                  >
                    Mark All Absent
                  </button>
                </div>
              </div>

              <div className="grid gap-3 md:grid-cols-3">
                <div className="relative">
                  <Search
                    size={18}
                    className="absolute left-3 top-2.5 text-slate-400"
                  />
                  <input
                    className={`${field} pl-10`}
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="Search student name"
                    aria-label="Search student"
                  />
                </div>

                <select
                  className={field}
                  value={classFilter}
                  onChange={(event) => setClassFilter(event.target.value)}
                  aria-label="Filter by class"
                >
                  <option value="All">All classes</option>
                  {classOptions.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>

                <select
                  className={field}
                  value={filter}
                  onChange={(event) => setFilter(event.target.value)}
                  aria-label="Filter attendance status"
                >
                  <option value="All">All attendance statuses</option>
                  <option value="Present">Present</option>
                  <option value="Absent">Absent</option>
                  <option value="Leave">Leave</option>
                  <option value="Not Marked">Not Marked</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="border-y bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-4 font-bold">Student</th>
                    <th className="px-5 py-4 font-bold">Class</th>
                    <th className="px-5 py-4 font-bold">Attendance Status</th>
                    <th className="px-5 py-4 font-bold">Mark Attendance</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {visibleStudents.map((student) => {
                    const status = dateRecords[student.id] || "Not Marked";

                    return (
                      <tr
                        key={student.id}
                        className="transition-colors hover:bg-amber-50/70"
                      >
                        <td className="px-5 py-4 font-semibold text-[#082B4C]">
                          {getName(student)}
                        </td>
                        <td className="px-5 py-4 text-slate-600">
                          {getClass(student)}
                        </td>
                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex rounded-full border px-3 py-1 text-xs font-bold ${
                              statusStyles[status] ||
                              "border-slate-200 bg-slate-50 text-slate-500"
                            }`}
                          >
                            {status}
                          </span>
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex flex-wrap gap-2">
                            {["Present", "Absent", "Leave"].map((option) => (
                              <button
                                key={option}
                                type="button"
                                onClick={() =>
                                  setStudentStatus(student.id, option)
                                }
                                className={`rounded-lg border px-3 py-2 text-xs font-bold transition ${
                                  status === option
                                    ? option === "Present"
                                      ? "border-emerald-600 bg-emerald-600 text-white"
                                      : option === "Absent"
                                        ? "border-red-600 bg-red-600 text-white"
                                        : "border-amber-500 bg-amber-500 text-white"
                                    : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                                }`}
                              >
                                {option}
                              </button>
                            ))}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {visibleStudents.length === 0 && (
              <p className="p-8 text-center text-sm text-slate-500">
                No students found. Change the search or filters.
              </p>
            )}

            <div className="flex flex-col gap-3 border-t border-slate-100 bg-slate-50 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-slate-500">
                {counts.Present} Present · {counts.Absent} Absent ·{" "}
                {counts.Leave} Leave · {counts["Not Marked"]} Not Marked
              </p>

              <div className="flex flex-wrap items-center gap-3">
                {savedMessage && (
                  <span className="text-sm font-semibold text-emerald-700">
                    {savedMessage}
                  </span>
                )}
                <button
                  type="button"
                  onClick={saveAttendance}
                  disabled={!date}
                  className="flex items-center justify-center gap-2 rounded-xl bg-[#E5A000] px-5 py-3 text-sm font-extrabold text-[#082B4C] shadow-sm transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Save size={17} />
                  Save Attendance
                </button>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-blue-100 bg-blue-50 p-4 text-xs leading-5 text-blue-800">
            Attendance is saved date-wise in this browser. It uses the students
            stored under <strong>scholarpoint_students_v1</strong>. Data is not
            synced between devices unless a backend/database is connected.
          </div>
        </section>
      </main>
    </div>
  );
}
