
"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Download,
  Plus,
  Save,
  Trophy,
  BookOpen,
  ClipboardList,
  X,
  MoreVertical,
  Pencil,
  Trash2,
  Check,
} from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const field =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 focus:border-[#E5A000] focus:outline-none focus:ring-2 focus:ring-[#E5A000]/30";

const studentName = (s) =>
  s.name || s.studentName || s.fullName || "Unnamed Student";

const studentClass = (s) =>
  String(s.cls || s.class || s.standard || s.className || "");

const studentId = (s, i) =>
  String(s._id ?? s.id ?? s.studentId ?? i);

const getPayload = (data, key) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.[key])) return data[key];
  if (Array.isArray(data?.data?.[key])) return data.data[key];
  if (Array.isArray(data?.data)) return data.data;
  return [];
};

async function apiRequest(path, options = {}) {
  const token =
    typeof window !== "undefined"
      ? sessionStorage.getItem("scholarpoint_token")
      : "";

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || data.error || "Request failed. Please try again.");
  }
  return data;
}

export default function MathsTestMarks() {
  const router = useRouter();

  const [authChecked, setAuthChecked] = useState(false);
  const [students, setStudents] = useState([]);
  const [tests, setTests] = useState([]);
  const [marks, setMarks] = useState({});

  const [selectedTestId, setSelectedTestId] = useState("");
  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [markValue, setMarkValue] = useState("");

  const [showCreateForm, setShowCreateForm] = useState(false);

  const [newTest, setNewTest] = useState({
    name: "",
    subject: "Maths",
    cls: "10th",
    max: "25",
    date: "",
  });

  const [message, setMessage] = useState("");
  const [openMenuId, setOpenMenuId] = useState(null);
  const [editingStudentId, setEditingStudentId] = useState(null);
  const [editMarkValue, setEditMarkValue] = useState("");

  const [loading, setLoading] = useState(false);

  // Authentication and initial data from backend
  useEffect(() => {
    let cancelled = false;

    const loadInitialData = async () => {
      setNewTest((current) => ({
        ...current,
        date: new Date().toISOString().slice(0, 10),
      }));

      if (sessionStorage.getItem("scholarpoint_admin") !== "true") {
        router.replace("/adminlogin");
        return;
      }

      try {
        setLoading(true);
        const [studentResponse, testResponse] = await Promise.all([
          apiRequest("/api/students"),
          apiRequest("/api/maths-tests"),
        ]);

        if (cancelled) return;

        const studentList = getPayload(studentResponse, "students");
        const testList = getPayload(testResponse, "tests").map((test) => ({
          ...test,
          id: String(test._id || test.id),
          max: Number(test.max),
          cls: String(test.cls || ""),
          date: test.date ? String(test.date).slice(0, 10) : "",
        }));

        setStudents(studentList);
        setTests(testList);
        setSelectedTestId(testList.length ? testList[0].id : "");
      } catch (error) {
        if (!cancelled) setMessage(error.message);
      } finally {
        if (!cancelled) {
          setLoading(false);
          setAuthChecked(true);
        }
      }
    };

    loadInitialData();
    return () => {
      cancelled = true;
    };
  }, [router]);

  // Load marks for the selected test from MongoDB
  useEffect(() => {
    let cancelled = false;

    const loadMarks = async () => {
      if (!selectedTestId) {
        setMarks({});
        return;
      }

      try {
        const response = await apiRequest(
          `/api/maths-tests/${encodeURIComponent(selectedTestId)}/marks`
        );
        const markRows = getPayload(response, "marks");
        const byStudent = {};

        markRows.forEach((row) => {
          const student = row.student;
          const id =
            typeof student === "object"
              ? student?._id || student?.id
              : student;
          if (id) byStudent[String(id)] = String(row.marks ?? row.mark ?? "");
        });

        if (!cancelled) {
          setMarks((current) => ({
            ...current,
            [selectedTestId]: byStudent,
          }));
        }
      } catch (error) {
        if (!cancelled) setMessage(error.message);
      }
    };

    loadMarks();
    return () => {
      cancelled = true;
    };
  }, [selectedTestId]);

  // Active students
  const activeStudents = useMemo(
    () =>
      students
        .map((s, i) => ({
          ...s,
          _id: studentId(s, i),
          _name: studentName(s),
          _class: studentClass(s),
        }))
        .filter(
          (s) =>
            ![
              "left",
              "inactive",
              "discontinued",
            ].includes(
              String(
                s.status || s.studentStatus || "Active"
              ).toLowerCase()
            )
        ),
    [students]
  );

  // Available classes
  const classOptions = useMemo(
    () =>
      [
        ...new Set(
          activeStudents
            .map((s) => s._class)
            .filter(Boolean)
        ),
      ].sort(),
    [activeStudents]
  );

  const selectedTest = tests.find(
    (t) => t.id === selectedTestId
  );

  // Students belonging to selected test class
  const classStudents = useMemo(
    () =>
      activeStudents.filter(
        (s) =>
          !selectedTest ||
          s._class === selectedTest.cls
      ),
    [activeStudents, selectedTest]
  );

  const testMarks = selectedTest
    ? marks[selectedTest.id] || {}
    : {};

  // Ranking
  const rankedRows = useMemo(
    () =>
      classStudents
        .map((s) => ({
          ...s,
          mark: testMarks[s._id] ?? "",
        }))
        .sort((a, b) => {
          const ae = a.mark !== "";
          const be = b.mark !== "";

          if (ae !== be) return ae ? -1 : 1;

          if (
            ae &&
            be &&
            Number(a.mark) !== Number(b.mark)
          ) {
            return Number(b.mark) - Number(a.mark);
          }

          return a._name.localeCompare(b._name);
        }),
    [classStudents, testMarks]
  );

  const enteredScores = rankedRows
    .filter((r) => r.mark !== "")
    .map((r) => Number(r.mark));

  const getRank = (value) =>
    1 +
    enteredScores.filter(
      (score) => score > Number(value)
    ).length;

  const passedCount = selectedTest
    ? enteredScores.filter(
        (score) =>
          (score / Number(selectedTest.max)) * 100 >= 33
      ).length
    : 0;

  // Create a test in MongoDB
  const createTest = async (e) => {
    e.preventDefault();

    const max = Number(newTest.max);
    if (
      !newTest.name.trim() ||
      !newTest.subject.trim() ||
      !newTest.cls ||
      !max ||
      max <= 0
    ) {
      setMessage("Please fill all test details correctly.");
      return;
    }

    try {
      setLoading(true);
      const response = await apiRequest("/api/maths-tests", {
        method: "POST",
        body: JSON.stringify({
          name: newTest.name.trim(),
          subject: newTest.subject.trim(),
          cls: newTest.cls,
          max,
          date: newTest.date || null,
        }),
      });

      const rawTest = response.test || response.data?.test || response.data;
      if (!rawTest?._id && !rawTest?.id) {
        throw new Error("Test was created but the server did not return its ID.");
      }

      const created = {
        ...rawTest,
        id: String(rawTest._id || rawTest.id),
        max: Number(rawTest.max),
        cls: String(rawTest.cls || ""),
        date: rawTest.date ? String(rawTest.date).slice(0, 10) : "",
      };

      setTests((current) => [created, ...current]);
      setSelectedTestId(created.id);
      setMarks((current) => ({ ...current, [created.id]: {} }));
      setSelectedStudentId("");
      setMarkValue("");
      setShowCreateForm(false);
      setNewTest((v) => ({
        ...v,
        name: "",
        date: new Date().toISOString().slice(0, 10),
      }));
      setMessage("New test created successfully.");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  // Add a student's marks through the backend
  const addOrUpdateMark = async (e) => {
    e.preventDefault();

    if (!selectedTest) {
      return setMessage("Please create or select a test first.");
    }
    if (!selectedStudentId) {
      return setMessage("Please select a student.");
    }
    if (
      testMarks[selectedStudentId] !== undefined &&
      testMarks[selectedStudentId] !== ""
    ) {
      return setMessage(
        "Marks are already saved. Use the three-dot menu beside the student's result and choose Edit."
      );
    }
    if (markValue === "" || !Number.isFinite(Number(markValue))) {
      return setMessage("Please enter valid marks.");
    }

    const value = Number(markValue);
    if (value < 0 || value > Number(selectedTest.max)) {
      return setMessage(`Marks must be between 0 and ${selectedTest.max}.`);
    }

    try {
      setLoading(true);
      await apiRequest(
        `/api/maths-tests/${encodeURIComponent(selectedTest.id)}/marks`,
        {
          method: "POST",
          body: JSON.stringify({ studentId: selectedStudentId, marks: value }),
        }
      );

      setMarks((current) => ({
        ...current,
        [selectedTest.id]: {
          ...(current[selectedTest.id] || {}),
          [selectedStudentId]: String(value),
        },
      }));
      setMessage("Marks saved successfully.");
      setMarkValue("");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  // Start editing a mark
  const startEditMark = (id, currentMark) => {
    setEditingStudentId(id);
    setEditMarkValue(String(currentMark));
    setOpenMenuId(null);
  };

  // Save edited mark in MongoDB
  const saveEditedMark = async (id) => {
    if (!selectedTest) return;
    if (editMarkValue === "" || !Number.isFinite(Number(editMarkValue))) {
      setMessage("Please enter valid marks.");
      return;
    }

    const value = Number(editMarkValue);
    if (value < 0 || value > Number(selectedTest.max)) {
      setMessage(`Marks must be between 0 and ${selectedTest.max}.`);
      return;
    }

    try {
      setLoading(true);
      await apiRequest(
        `/api/maths-tests/${encodeURIComponent(selectedTest.id)}/marks/${encodeURIComponent(id)}`,
        {
          method: "PUT",
          body: JSON.stringify({ marks: value }),
        }
      );

      setMarks((current) => ({
        ...current,
        [selectedTest.id]: {
          ...(current[selectedTest.id] || {}),
          [id]: String(value),
        },
      }));
      setEditingStudentId(null);
      setEditMarkValue("");
      setMessage("Student marks updated successfully.");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  // Delete a student's mark from MongoDB
  const deleteStudentMark = async (id, studentLabel) => {
    if (!selectedTest) return;
    if (!window.confirm(`Delete marks for ${studentLabel}?`)) return;

    try {
      setLoading(true);
      await apiRequest(
        `/api/maths-tests/${encodeURIComponent(selectedTest.id)}/marks/${encodeURIComponent(id)}`,
        { method: "DELETE" }
      );

      setMarks((current) => {
        const updatedTestMarks = { ...(current[selectedTest.id] || {}) };
        delete updatedTestMarks[id];
        return { ...current, [selectedTest.id]: updatedTestMarks };
      });
      setOpenMenuId(null);
      if (editingStudentId === id) {
        setEditingStudentId(null);
        setEditMarkValue("");
      }
      setMessage("Student marks deleted.");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  // Download CSV
  const downloadCSV = () => {
    if (!selectedTest) return;

    const data = [
      [
        "Rank",
        "Student Name",
        "Student ID",
        "Class",
        "Subject",
        "Test",
        "Marks",
        "Out of",
        "Percentage",
        "Result",
      ],

      ...rankedRows.map((r) => {
        const entered = r.mark !== "";

        const percent = entered
          ? (Number(r.mark) / selectedTest.max) * 100
          : "";

        return [
          entered ? getRank(r.mark) : "",
          r._name,
          r._id,
          r._class,
          selectedTest.subject,
          selectedTest.name,
          r.mark,
          selectedTest.max,
          entered ? `${percent.toFixed(1)}%` : "",
          !entered
            ? "Not entered"
            : percent >= 33
              ? "Pass"
              : "Fail",
        ];
      }),
    ];

    const csv = data
      .map((row) =>
        row
          .map((cell) =>
            `"${String(cell ?? "").replace(/"/g, '""')}"`
          )
          .join(",")
      )
      .join("\n");

    const url = URL.createObjectURL(
      new Blob([csv], {
        type: "text/csv;charset=utf-8",
      })
    );

    const link = document.createElement("a");

    link.href = url;

    link.download =
      `${selectedTest.subject}-${selectedTest.name}-${selectedTest.cls}.csv`.replace(
        /[^a-z0-9.-]/gi,
        "-"
      );

    link.click();

    URL.revokeObjectURL(url);
  };

  if (!authChecked) return null;

  return (
    <div className="min-h-screen bg-slate-100">
      <section className="space-y-6 p-4 sm:p-6 lg:p-8">

        {/* Header */}
        <div className="flex flex-col justify-between gap-4 rounded-2xl bg-[#082B4C] p-6 text-white sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-[#E5A000]">
              <BookOpen size={18} />
              SCHOLARPOINT ACADEMIC
            </div>

            <h1 className="text-2xl font-extrabold sm:text-3xl">
              Maths Test Marks
            </h1>

            <p className="mt-1 text-sm text-blue-100">
              Create multiple tests, enter marks and view student rankings.
            </p>
          </div>

          <button
            onClick={() => {
              setShowCreateForm((v) => !v);
              setMessage("");
            }}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#E5A000] px-4 py-2.5 text-sm font-bold text-[#082B4C] hover:bg-amber-400"
          >
            {showCreateForm ? (
              <X size={18} />
            ) : (
              <Plus size={18} />
            )}

            {showCreateForm ? "Close" : "Create New Test"}
          </button>
        </div>

        {/* Message */}
        {message && (
          <div className="rounded-lg border border-blue-200 bg-blue-50 px-4 py-3 text-sm text-blue-800">
            {message}
          </div>
        )}

        {loading && (
          <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-800">
            Processing request...
          </div>
        )}

        {/* Create Test Form */}
        {showCreateForm && (
          <form
            onSubmit={createTest}
            className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div>
              <h2 className="text-lg font-bold text-[#082B4C]">
                Create New Test
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Previous tests and marks will remain saved.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">

              <Field label="Test Name">
                <input
                  className={field}
                  placeholder="e.g. Unit Test 2"
                  value={newTest.name}
                  onChange={(e) =>
                    setNewTest({
                      ...newTest,
                      name: e.target.value,
                    })
                  }
                  required
                />
              </Field>

              <Field label="Subject">
                <input
                  className={field}
                  placeholder="e.g. Maths"
                  value={newTest.subject}
                  onChange={(e) =>
                    setNewTest({
                      ...newTest,
                      subject: e.target.value,
                    })
                  }
                  required
                />
              </Field>

              <Field label="Class">
                <select
                  className={field}
                  value={newTest.cls}
                  onChange={(e) =>
                    setNewTest({
                      ...newTest,
                      cls: e.target.value,
                    })
                  }
                >
                  {(classOptions.length
                    ? classOptions
                    : ["8th", "9th", "10th"]
                  ).map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
              </Field>

              <Field label="Total Marks">
                <input
                  type="number"
                  min="1"
                  className={field}
                  placeholder="25"
                  value={newTest.max}
                  onChange={(e) =>
                    setNewTest({
                      ...newTest,
                      max: e.target.value,
                    })
                  }
                  required
                />
              </Field>

              <Field label="Test Date">
                <input
                  type="date"
                  className={field}
                  value={newTest.date}
                  onChange={(e) =>
                    setNewTest({
                      ...newTest,
                      date: e.target.value,
                    })
                  }
                />
              </Field>
            </div>

            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-lg bg-[#082B4C] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#10446f]"
            >
              <Save size={17} />
              Create Test
            </button>
          </form>
        )}

        {/* Select Test */}
        <div className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:grid-cols-2">

          <Field label="Select Existing Test">
            <select
              className={field}
              value={selectedTestId}
              onChange={(e) => {
                setSelectedTestId(e.target.value);
                setSelectedStudentId("");
                setMarkValue("");
                setOpenMenuId(null);
                setEditingStudentId(null);
                setEditMarkValue("");
              }}
            >
              <option value="">Choose a test</option>

              {tests.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} — {t.subject} — Class {t.cls}
                </option>
              ))}
            </select>
          </Field>

          <div className="flex items-end">
            <button
              type="button"
              disabled={!selectedTest}
              onClick={downloadCSV}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-[#082B4C] px-4 py-2.5 text-sm font-bold text-[#082B4C] hover:bg-blue-50 disabled:opacity-40"
            >
              <Download size={17} />
              Download Result CSV
            </button>
          </div>
        </div>

        {/* No Test Selected */}
        {!selectedTest ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <ClipboardList
              className="mx-auto mb-3 text-slate-400"
              size={36}
            />

            <h2 className="font-bold text-[#082B4C]">
              No test selected
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Create a new test or select a previous test to enter marks.
            </p>
          </div>
        ) : (
          <>
            {/* Test Summary */}
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              <SummaryCard
                title="Students in Class"
                value={classStudents.length}
              />

              <SummaryCard
                title="Marks Entered"
                value={`${enteredScores.length} / ${classStudents.length}`}
              />

              <SummaryCard
                title="Highest Marks"
                value={
                  enteredScores.length
                    ? `${Math.max(...enteredScores)} / ${selectedTest.max}`
                    : "—"
                }
              />

              <SummaryCard
                title="Passed Students"
                value={`${passedCount} / ${enteredScores.length}`}
              />
            </div>

            {/* Enter Marks */}
            <form
              onSubmit={addOrUpdateMark}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="mb-4">
                <h2 className="text-lg font-bold text-[#082B4C]">
                  Enter Student Marks
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  {selectedTest.subject} · {selectedTest.name} · Class{" "}
                  {selectedTest.cls} · Out of {selectedTest.max}
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-[1fr_180px_auto] sm:items-end">

                <Field label="Student Name">
                  <select
                    className={field}
                    value={selectedStudentId}
                    onChange={(e) => {
                      setSelectedStudentId(e.target.value);

                      setMarkValue(
                        testMarks[e.target.value] ?? ""
                      );
                    }}
                    required
                  >
                    <option value="">Select Student</option>

                    {classStudents.map((s) => (
                      <option key={s._id} value={s._id}>
                        {s._name}
                      </option>
                    ))}
                  </select>
                </Field>

                <Field label={`Marks (out of ${selectedTest.max})`}>
                  <input
                    type="number"
                    min="0"
                    max={selectedTest.max}
                    step="0.5"
                    className={field}
                    placeholder="Enter marks"
                    value={markValue}
                    onChange={(e) =>
                      setMarkValue(e.target.value)
                    }
                    required
                  />
                </Field>

                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#E5A000] px-5 py-2.5 text-sm font-bold text-[#082B4C] hover:bg-amber-400"
                >
                  <Save size={17} />
                  Save Marks
                </button>
              </div>
            </form>

            {/* Student Ranking */}
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="flex flex-col justify-between gap-2 border-b border-slate-100 p-5 sm:flex-row sm:items-center">
                <div>
                  <h2 className="text-lg font-bold text-[#082B4C]">
                    Student Ranking
                  </h2>

                  <p className="mt-1 text-xs text-slate-500">
                    Highest marks first. Ranking updates automatically.
                  </p>
                </div>

                <span className="text-xs font-semibold text-slate-500">
                  {selectedTest.date || "Test date not set"}
                </span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[680px] text-left text-sm tabular-nums">
                  <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                    <tr>
                      {[
                        "Rank",
                        "Student Name",
                        "Class",
                        "Marks",
                        "Percentage",
                        "Result",
                        "Action",
                      ].map((h) => (
                        <th key={h} className="px-5 py-3">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {rankedRows.map((s) => {
                      const entered = s.mark !== "";

                      const percent = entered
                        ? (Number(s.mark) / selectedTest.max) * 100
                        : 0;

                      return (
                        <tr
                          key={s._id}
                          className="hover:bg-amber-50/60"
                        >
                          <td className="px-5 py-3 font-bold text-[#082B4C]">
                            {entered ? (
                              <span className="inline-flex items-center gap-1">
                                {getRank(s.mark) === 1 && (
                                  <Trophy
                                    size={16}
                                    className="text-amber-500"
                                  />
                                )}

                                #{getRank(s.mark)}
                              </span>
                            ) : (
                              "—"
                            )}
                          </td>

                          <td className="px-5 py-3 font-semibold text-slate-800">
                            {s._name}
                          </td>

                          <td className="px-5 py-3 text-slate-500">
                            {s._class}
                          </td>

                          <td className="px-5 py-3">
                            {editingStudentId === s._id ? (
                              <div className="flex items-center gap-2">
                                <input
                                  type="number"
                                  min="0"
                                  max={selectedTest.max}
                                  step="0.5"
                                  className={`${field} w-24`}
                                  value={editMarkValue}
                                  onChange={(e) =>
                                    setEditMarkValue(e.target.value)
                                  }
                                  autoFocus
                                />

                                <button
                                  type="button"
                                  onClick={() =>
                                    saveEditedMark(s._id)
                                  }
                                  className="rounded-lg bg-emerald-100 p-2 text-emerald-700 hover:bg-emerald-200"
                                  title="Save changes"
                                >
                                  <Check size={16} />
                                </button>

                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingStudentId(null);
                                    setEditMarkValue("");
                                  }}
                                  className="rounded-lg bg-slate-100 p-2 text-slate-600 hover:bg-slate-200"
                                  title="Cancel"
                                >
                                  <X size={16} />
                                </button>
                              </div>
                            ) : (
                              <span className="font-semibold text-slate-700">
                                {entered ? s.mark : "—"}
                              </span>
                            )}
                          </td>

                          <td className="px-5 py-3 text-slate-600">
                            {entered
                              ? `${percent.toFixed(1)}%`
                              : "—"}
                          </td>

                          <td
                            className={`px-5 py-3 font-bold ${
                              !entered
                                ? "text-slate-400"
                                : percent >= 33
                                  ? "text-emerald-700"
                                  : "text-red-600"
                            }`}
                          >
                            {!entered
                              ? "Not entered"
                              : percent >= 33
                                ? "Pass"
                                : "Fail"}
                          </td>

                          <td className="relative px-5 py-3">
                            <button
                              type="button"
                              onClick={() =>
                                setOpenMenuId(
                                  openMenuId === s._id
                                    ? null
                                    : s._id
                                )
                              }
                              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-[#082B4C]"
                              aria-label={`Actions for ${s._name}`}
                              title="More options"
                            >
                              <MoreVertical size={19} />
                            </button>

                            {openMenuId === s._id && (
                              <div className="absolute right-5 top-12 z-20 w-36 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl">
                                <button
                                  type="button"
                                  disabled={!entered}
                                  onClick={() =>
                                    startEditMark(s._id, s.mark)
                                  }
                                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-slate-700 hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                  <Pencil size={15} />
                                  Edit
                                </button>

                                <button
                                  type="button"
                                  disabled={!entered}
                                  onClick={() =>
                                    deleteStudentMark(
                                      s._id,
                                      s._name
                                    )
                                  }
                                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                  <Trash2 size={15} />
                                  Delete
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })}

                    {!rankedRows.length && (
                      <tr>
                        <td
                          colSpan="7"
                          className="px-5 py-10 text-center text-slate-500"
                        >
                          No active students found for this class.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        <p className="text-xs text-slate-500">
          Tests and marks are saved in this browser. Previous tests remain
          available in the test dropdown. For sharing data across devices, a
          database/backend is required.
        </p>

      </section>
    </div>
  );
}

// Reusable field component
function Field({ label, children }) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-semibold text-slate-600">
        {label}
      </label>

      {children}
    </div>
  );
}

// Reusable summary card
function SummaryCard({ title, value }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-2xl font-extrabold text-[#082B4C]">
        {value}
      </p>

      <p className="mt-1 text-sm text-slate-500">
        {title}
      </p>
    </div>
  );
}
