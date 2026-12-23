
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Search, Eye, X, UserRound } from "lucide-react";

import Sidebar from "../Sidebar/Sidebar";
import Navbar from "../Navbar/Navbar";
import AddStudentForm from "../AddStudentForm/AddStudentForm";

const initialStudents = [
  {
    id: 1,
    name: "Aarav Sharma",
    cls: "10th",
    phone: "9800000001",
    fee: 1500,
    feeType: "Monthly Fees",
    paymentType: "Cash",
    feeMonth: "January",
    paid: true,
    active: true,
    parentName: "Rajesh Sharma",
    parentPhone: "9811111111",
    medium: "English",
    board: "SSC State Board",
    academicYear: "2026-2027",
    address: "Mumbai",
  },
  {
    id: 2,
    name: "Priya Patel",
    cls: "9th",
    phone: "9800000002",
    fee: 1200,
    feeType: "Monthly Fees",
    paymentType: "UPI",
    feeMonth: "February",
    paid: false,
    active: true,
    parentName: "Amit Patel",
    parentPhone: "9822222222",
    medium: "English",
    board: "SSC State Board",
    academicYear: "2026-2027",
    address: "Mumbai",
  },
  {
    id: 3,
    name: "Rohan Gupta",
    cls: "10th",
    phone: "9800000003",
    fee: 1500,
    feeType: "Regular Fees",
    paymentType: "Cash",
    feeMonth: "March",
    paid: true,
    active: true,
    parentName: "Suresh Gupta",
    parentPhone: "9833333333",
    medium: "Semi-English",
    board: "SSC State Board",
    academicYear: "2026-2027",
    address: "Mumbai",
  },
  {
    id: 4,
    name: "Sneha Joshi",
    cls: "8th",
    phone: "9800000004",
    fee: 1000,
    feeType: "Yearly Fees",
    paymentType: "Bank Transfer",
    feeMonth: "April",
    paid: true,
    active: true,
    parentName: "Meena Joshi",
    parentPhone: "9844444444",
    medium: "English",
    board: "SSC State Board",
    academicYear: "2026-2027",
    address: "Mumbai",
  },
  {
    id: 5,
    name: "Arjun Verma",
    cls: "9th",
    phone: "9800000005",
    fee: 1200,
    feeType: "Monthly Fees",
    paymentType: "UPI",
    feeMonth: "May",
    paid: false,
    active: false,
    parentName: "Ravi Verma",
    parentPhone: "9855555555",
    medium: "Urdu",
    board: "SSC State Board",
    academicYear: "2026-2027",
    address: "Mumbai",
  },
  {
    id: 6,
    name: "Ananya Singh",
    cls: "8th",
    phone: "9800000006",
    fee: 1000,
    feeType: "Regular Fees",
    paymentType: "Cash",
    feeMonth: "June",
    paid: false,
    active: true,
    parentName: "Sunil Singh",
    parentPhone: "9866666666",
    medium: "English",
    board: "SSC State Board",
    academicYear: "2026-2027",
    address: "Mumbai",
  },
];

const classes = [
  "KG", "1st", "2nd", "3rd", "4th", "5th",
  "6th", "7th", "8th", "9th", "10th",
];

const months = [
  "January", "February", "March", "April",
  "May", "June", "July", "August",
  "September", "October", "November", "December",
];

const paymentTypes = [
  "Cash",
  "UPI",
  "Bank Transfer",
];



const field =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 focus:border-[#E5A000] focus:outline-none focus:ring-2 focus:ring-[#E5A000]/30";

const inr = (amount) =>
  `₹${Number(amount || 0).toLocaleString("en-IN")}`;

export default function Students() {
  const router = useRouter();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [authChecked, setAuthChecked] = useState(false);
  const [students, setStudents] = useState(initialStudents);

  const [query, setQuery] = useState("");
  const [cls, setCls] = useState("All");
  const [status, setStatus] = useState("All");

  const [showForm, setShowForm] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);

  useEffect(() => {
    if (sessionStorage.getItem("scholarpoint_admin") !== "true") {
      router.replace("/adminlogin");
    } else {
      setAuthChecked(true);
    }
  }, [router]);

  const handleLogout = () => {
    sessionStorage.removeItem("scholarpoint_admin");
    router.replace("/adminlogin");
  };

  const addStudent = (newStudent) => {
    setStudents((list) => [newStudent, ...list]);
    setQuery("");
    setCls("All");
    setStatus("All");
  };

  // Update student information
  const updateStudentField = (id, key, value) => {
    setStudents((list) =>
      list.map((student) =>
        student.id === id
          ? { ...student, [key]: value }
          : student
      )
    );

    setSelectedStudent((prev) =>
      prev?.id === id
        ? { ...prev, [key]: value }
        : prev
    );
  };

  // Paid / Unpaid and Active / Left
  const toggle = (id, key) => {
    setStudents((list) =>
      list.map((student) =>
        student.id === id
          ? { ...student, [key]: !student[key] }
          : student
      )
    );

    setSelectedStudent((prev) =>
      prev?.id === id
        ? { ...prev, [key]: !prev[key] }
        : prev
    );
  };

  const q = query.trim().toLowerCase();

  const visible = [...students].sort((a, b) => Number(b.active) - Number(a.active)).filter((student) => {
    const matchesSearch =
      (student.name || "").toLowerCase().includes(q) ||
      (student.phone || "").includes(q) ||
      (student.parentName || "").toLowerCase().includes(q);

    const matchesClass =
      cls === "All" || student.cls === cls;

    const matchesStatus =
      status === "All" ||
      student.active === (status === "Active");

    return matchesSearch && matchesClass && matchesStatus;
  });

  const activeCount = students.filter((s) => s.active).length;

  const unpaidStudents = students.filter(
    (s) => s.active && !s.paid
  );

  const unpaidTotal = unpaidStudents.reduce(
    (sum, s) => sum + Number(s.fee || 0),
    0
  );

  if (!authChecked) return null;

  return (
    <div className="min-h-screen bg-slate-100">
      <Sidebar
        onLogout={handleLogout}
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
      />

      <main className="min-h-screen md:ml-64">
        <Navbar
          onLogout={handleLogout}
          onMenuClick={() => setMobileOpen(true)}
          onAddStudentClick={() => setShowForm(true)}
        />

        <section className="space-y-6 p-4 sm:p-6 lg:p-8">

          {/* Page Banner */}
          <div className="rounded-2xl bg-[#082B4C] p-6 text-white">
            <h2 className="text-2xl font-extrabold">
              Students
            </h2>

            <p className="mt-2 text-sm text-blue-100">
              {activeCount} active, {students.length - activeCount} left.
              {" "}{unpaidStudents.length} fees pending ({inr(unpaidTotal)}).
            </p>
          </div>

          {/* Student Summary */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">
                Total Students
              </p>
              <h3 className="mt-2 text-2xl font-bold text-[#082B4C]">
                {students.length}
              </h3>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">
                Active Students
              </p>
              <h3 className="mt-2 text-2xl font-bold text-emerald-600">
                {activeCount}
              </h3>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <p className="text-sm text-slate-500">
                Pending Fees
              </p>
              <h3 className="mt-2 text-2xl font-bold text-red-600">
                {inr(unpaidTotal)}
              </h3>
            </div>

          </div>

          {/* Add Student Form */}
          {showForm && (
            <AddStudentForm
              onClose={() => setShowForm(false)}
              onSave={addStudent}
            />
          )}

          {/* Student List */}
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

            <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between">

              <div>
                <h3 className="font-bold text-[#082B4C]">
                  Student Admission List
                </h3>

                <p className="mt-1 text-xs text-slate-500">
                  Manage student records and fee details
                </p>
              </div>

              <button
                onClick={() => setShowForm(true)}
                className="rounded-lg bg-[#082B4C] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#10436E]"
              >
                + Add Student
              </button>
            </div>

            {/* Filters */}
            <div className="grid gap-3 p-4 sm:grid-cols-[1fr_auto_auto]">

              <div className="relative">
                <Search
                  size={18}
                  className="absolute left-3 top-2.5 text-slate-400"
                />

                <input
                  className={`${field} pl-10`}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search name, student or parent mobile"
                />
              </div>

              <select
                className={field}
                value={cls}
                onChange={(e) => setCls(e.target.value)}
              >
                <option value="All">All classes</option>

                {classes.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>

              <select
                className={field}
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option value="Active">Active</option>
                <option value="Left">Left</option>
                <option value="All">All students</option>
              </select>

            </div>

            {/* Student Table */}
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1250px] text-left text-sm">

                <thead className="border-y bg-slate-50 text-slate-500">
                  <tr>
                    {[
                      "Student",
                      "Class",
                      "Mobile",
                      "Fee Amount",
                      "Fee Type",
                      "Payment Type",
                      "Which Month?",
                      "Fee Status",
                      "Student Status",
                      "Details",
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

                <tbody>
                  {visible.map((student) => (
                    <tr
                      key={student.id}
                      className="border-b border-slate-100 hover:bg-amber-50"
                    >

                      {/* Student */}
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#FFF4D6] font-bold text-[#9A6500]">
                            {student.name?.[0]?.toUpperCase() || "S"}
                          </span>

                          <span className="font-semibold text-[#082B4C]">
                            {student.name}
                          </span>
                        </div>
                      </td>

                      {/* Class */}
                      <td className="px-4 py-3">
                        {student.cls}
                      </td>

                      {/* Mobile */}
                      <td className="px-4 py-3 tabular-nums">
                        {student.phone}
                      </td>

                      {/* Fee Amount */}
                      <td className="px-4 py-3 tabular-nums font-semibold">
                        {inr(student.fee)}
                      </td>

                      {/* Payment Type */}
                      <td className="px-4 py-3">
                        <select
                          className="w-32 rounded-lg border border-slate-300 bg-white px-2 py-2 text-xs"
                          value={student.paymentType || ""}
                          onChange={(e) =>
                            updateStudentField(
                              student.id,
                              "paymentType",
                              e.target.value
                            )
                          }
                        >
                          <option value="">Select Payment</option>

                          {paymentTypes.map((type) => (
                            <option key={type} value={type}>
                              {type}
                            </option>
                          ))}
                        </select>
                      </td>

                      {/* Which Month */}
                      <td className="px-4 py-3">
                        <select
                          className="w-32 rounded-lg border border-slate-300 bg-white px-2 py-2 text-xs"
                          value={student.feeMonth || ""}
                          onChange={(e) =>
                            updateStudentField(
                              student.id,
                              "feeMonth",
                              e.target.value
                            )
                          }
                        >
                          <option value="">Select Month</option>

                          {months.map((month) => (
                            <option key={month} value={month}>
                              {month}
                            </option>
                          ))}
                        </select>
                      </td>

                      {/* Fee Status */}
                      <td className="px-4 py-3">
                        <button
                          onClick={() => toggle(student.id, "paid")}
                          className={`rounded-full px-3 py-1 text-xs font-bold ${
                            student.paid
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-red-100 text-red-700"
                          }`}
                        >
                          {student.paid ? "Paid" : "Unpaid"}
                        </button>
                      </td>

                      {/* Student Status */}
                      <td className="px-4 py-3">
                        <button
                          onClick={() => toggle(student.id, "active")}
                          className={`rounded-full px-3 py-1 text-xs font-bold ${
                            student.active
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-slate-200 text-slate-600"
                          }`}
                        >
                          {student.active ? "Active" : "Left"}
                        </button>
                      </td>

                      {/* Details */}
                      <td className="px-4 py-3">
                        <button
                          onClick={() => setSelectedStudent(student)}
                          className="inline-flex items-center gap-1 font-semibold text-[#082B4C] hover:text-[#E5A000]"
                        >
                          <Eye size={16} />
                          View Details
                        </button>
                      </td>

                    </tr>
                  ))}
                </tbody>

              </table>
            </div>

            {visible.length === 0 && (
              <p className="p-8 text-center text-sm text-slate-500">
                No students found. Change the search or filters.
              </p>
            )}

          </div>

          <p className="text-xs text-slate-500">
            Demo data: student changes are lost when the page is refreshed.
            Database integration is required for permanent records.
          </p>

        </section>
      </main>

      {/* Student Details Modal */}
      {selectedStudent && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center bg-black/50 p-4"
          onClick={() => setSelectedStudent(null)}
        >

          <div
            className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >

            {/* Modal Header */}
            <div className="flex items-center justify-between bg-[#082B4C] px-5 py-4 text-white">

              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E5A000] text-[#082B4C]">
                  <UserRound size={22} />
                </div>

                <div>
                  <h3 className="font-bold">
                    Student Profile
                  </h3>
                  <p className="text-xs text-blue-100">
                    Complete admission details
                  </p>
                </div>
              </div>

              <button
                onClick={() => setSelectedStudent(null)}
                className="rounded-lg bg-white/10 p-2 hover:bg-white/20"
                aria-label="Close details"
              >
                <X size={20} />
              </button>

            </div>

            <div className="space-y-6 p-5">

              {/* Personal Details */}
              <div>
                <h4 className="mb-3 font-bold text-[#082B4C]">
                  Personal Details
                </h4>

                <div className="grid gap-3 sm:grid-cols-2">
                  <Detail label="Student Name" value={selectedStudent.name} />
                  <Detail label="Date of Birth" value={selectedStudent.dob} />
                  <Detail label="Gender" value={selectedStudent.gender} />
                  <Detail label="Blood Group" value={selectedStudent.bloodGroup} />
                </div>
              </div>

              {/* Academic Details */}
              <div>
                <h4 className="mb-3 font-bold text-[#082B4C]">
                  Academic Details
                </h4>

                <div className="grid gap-3 sm:grid-cols-2">
                  <Detail label="Class" value={selectedStudent.cls} />
                  <Detail label="School" value={selectedStudent.school} />
                  <Detail label="Board" value={selectedStudent.board} />
                  <Detail label="Medium" value={selectedStudent.medium} />
                  <Detail label="Academic Year" value={selectedStudent.academicYear} />
                  <Detail label="Previous School" value={selectedStudent.previousSchool} />
                </div>
              </div>

              {/* Contact Details */}
              <div>
                <h4 className="mb-3 font-bold text-[#082B4C]">
                  Contact Details
                </h4>

                <div className="grid gap-3 sm:grid-cols-2">
                  <Detail label="Student Mobile" value={selectedStudent.phone} />
                  <Detail label="Parent / Guardian" value={selectedStudent.parentName} />
                  <Detail label="Father's Name" value={selectedStudent.fatherName} />
                  <Detail label="Mother's Name" value={selectedStudent.motherName} />
                  <Detail label="Parent Mobile" value={selectedStudent.parentPhone} />
                  <Detail label="Alternate Mobile" value={selectedStudent.alternatePhone} />
                  <Detail label="Email" value={selectedStudent.email} />
                </div>
              </div>

              {/* Address Details */}
              <div>
                <h4 className="mb-3 font-bold text-[#082B4C]">
                  Address Details
                </h4>

                <div className="grid gap-3 sm:grid-cols-2">
                  <Detail label="Full Address" value={selectedStudent.address} />
                  <Detail label="Area" value={selectedStudent.area} />
                  <Detail label="Pincode" value={selectedStudent.pincode} />
                </div>
              </div>

              {/* Fees Details */}
              <div>
                <h4 className="mb-3 font-bold text-[#082B4C]">
                  Fees & Admission Details
                </h4>

                <div className="grid gap-3 sm:grid-cols-2">

                  <Detail
                    label="Fee Amount"
                    value={inr(selectedStudent.fee)}
                  />

                  

                  <Detail
                    label="Payment Type"
                    value={selectedStudent.paymentType}
                  />

                  <Detail
                    label="Which Month?"
                    value={selectedStudent.feeMonth}
                  />

                  <Detail
                    label="Discount"
                    value={inr(selectedStudent.discount)}
                  />

                  <Detail
                    label="Fee Status"
                    value={selectedStudent.paid ? "Paid" : "Unpaid"}
                  />

                  <Detail
                    label="Student Status"
                    value={selectedStudent.active ? "Active" : "Left"}
                  />

                  <Detail
                    label="Admission Date"
                    value={selectedStudent.admissionDate}
                  />

                  <Detail
                    label="Remarks"
                    value={selectedStudent.remarks}
                  />

                </div>
              </div>

              <div className="flex justify-end border-t pt-4">
                <button
                  onClick={() => setSelectedStudent(null)}
                  className="rounded-lg bg-[#082B4C] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#10436E]"
                >
                  Close
                </button>
              </div>

            </div>
          </div>
        </div>
      )}

    </div>
  );
}

function Detail({ label, value }) {
  return (
    <div className="rounded-lg bg-slate-50 p-3">
      <p className="text-xs font-medium text-slate-500">
        {label}
      </p>

      <p className="mt-1 break-words text-sm font-semibold text-slate-800">
        {value || "Not provided"}
      </p>
    </div>
  );
}
