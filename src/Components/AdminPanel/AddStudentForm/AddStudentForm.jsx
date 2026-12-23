
"use client";

import { useState } from "react";
import { X, UserPlus, Save } from "lucide-react";

const classes = ["KG", "1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th", "9th", "10th"];

const emptyForm = {
  name: "",
  dob: "",
  gender: "",
  bloodGroup: "",
  cls: "8th",
  school: "",
  board: "SSC State Board",
  medium: "English",
  academicYear: "2026-2027",
  phone: "",
  parentName: "",
  fatherName: "",
  motherName: "",
  parentPhone: "",
  alternatePhone: "",
  email: "",
  address: "",
  area: "",
  pincode: "",
  fee: "",
  admissionFee: "",
  discount: "0",
  paymentMode: "Cash",
  admissionDate: "",
  previousSchool: "",
  remarks: "",
};

const field =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 focus:border-[#E5A000] focus:outline-none focus:ring-2 focus:ring-[#E5A000]/30";

const label = "mb-1.5 block text-sm font-semibold text-slate-700";

export default function AddStudentForm({ onClose, onSave }) {
  const [form, setForm] = useState(emptyForm);

  const update = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const input = (name, title, options = {}) => (
    <div key={name}>
      <label className={label}>
        {title} {options.required && <span className="text-red-500">*</span>}
      </label>
      <input
        className={field}
        name={name}
        type={options.type || "text"}
        value={form[name]}
        onChange={update}
        placeholder={options.placeholder || ""}
        required={options.required || false}
        min={options.min}
        maxLength={options.maxLength}
        pattern={options.pattern}
      />
    </div>
  );

  const select = (name, title, options) => (
    <div key={name}>
      <label className={label}>{title}</label>
      <select
        className={field}
        name={name}
        value={form[name]}
        onChange={update}
      >
        {options.map((option) => (
          <option key={option || "blank"} value={option}>
            {option || "Select"}
          </option>
        ))}
      </select>
    </div>
  );

  const textarea = (name, title, placeholder, wide = false) => (
    <div key={name} className={wide ? "sm:col-span-2" : ""}>
      <label className={label}>{title}</label>
      <textarea
        className={field}
        name={name}
        value={form[name]}
        onChange={update}
        rows={3}
        placeholder={placeholder}
      />
    </div>
  );

  const section = (title, children) => (
    <section className="space-y-4">
      <h4 className="border-b border-slate-200 pb-2 text-sm font-bold uppercase tracking-wide text-[#082B4C]">
        {title}
      </h4>
      <div className="grid gap-4 sm:grid-cols-2">{children}</div>
    </section>
  );

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!/^[0-9]{10}$/.test(form.phone)) {
      alert("Enter a valid 10-digit student mobile number.");
      return;
    }

    if (!/^[0-9]{10}$/.test(form.parentPhone)) {
      alert("Enter a valid 10-digit parent mobile number.");
      return;
    }

    if (form.alternatePhone && !/^[0-9]{10}$/.test(form.alternatePhone)) {
      alert("Enter a valid 10-digit alternate mobile number.");
      return;
    }

    if (form.pincode && !/^[0-9]{6}$/.test(form.pincode)) {
      alert("Enter a valid 6-digit pincode.");
      return;
    }

    const newStudent = {
      id: Date.now(),
      ...form,
      name: form.name.trim(),
      phone: form.phone.trim(),
      parentName: form.parentName.trim(),
      parentPhone: form.parentPhone.trim(),
      fee: Number(form.fee),
      admissionFee: Number(form.admissionFee || 0),
      discount: Number(form.discount || 0),
      paid: false,
      active: true,
      createdAt: new Date().toISOString(),
    };

    onSave(newStudent);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        className="flex max-h-[95vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex shrink-0 items-center justify-between bg-[#082B4C] px-5 py-4 text-white">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E5A000] text-[#082B4C]">
              <UserPlus size={22} />
            </div>
            <div>
              <h3 className="text-lg font-bold">Add New Student</h3>
              <p className="mt-1 text-xs text-blue-100">
                Complete student admission information
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close form"
            className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 hover:bg-white/20"
          >
            <X size={21} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 overflow-y-auto p-5 sm:p-6">
          {section("1. Personal Details", [
            input("name", "Student Full Name", { required: true, placeholder: "Enter student name" }),
            input("dob", "Date of Birth", { type: "date" }),
            select("gender", "Gender", ["", "Male", "Female", "Other"]),
            select("bloodGroup", "Blood Group", ["", "A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"]),
          ])}

          {section("2. Academic Details", [
            select("cls", "Admission Class", classes),
            input("school", "Current School Name", { placeholder: "Enter school name" }),
            select("board", "Board", ["SSC State Board", "CBSE", "ICSE", "Other"]),
            select("medium", "Medium", ["English", "Urdu", "Semi-English"]),
            select("academicYear", "Academic Year", ["2026-2027", "2027-2028", "2028-2029"]),
            input("previousSchool", "Previous School", { placeholder: "Previous school name" }),
          ])}

          {section("3. Contact Details", [
            input("phone", "Student Mobile Number", {
              type: "tel", required: true, placeholder: "10-digit mobile number",
              pattern: "[0-9]{10}", maxLength: 10,
            }),
            input("parentName", "Parent / Guardian Name", {
              required: true, placeholder: "Enter parent name",
            }),
            input("fatherName", "Father's Name"),
            input("motherName", "Mother's Name"),
            input("parentPhone", "Parent Mobile Number", {
              type: "tel", required: true, placeholder: "10-digit mobile number",
              pattern: "[0-9]{10}", maxLength: 10,
            }),
            input("alternatePhone", "Alternate Mobile Number", {
              type: "tel", placeholder: "Optional mobile number",
              pattern: "[0-9]{10}", maxLength: 10,
            }),
            input("email", "Email Address", { type: "email", placeholder: "example@gmail.com" }),
          ])}

          {section("4. Address Details", [
            textarea("address", "Full Residential Address", "Enter complete residential address", true),
            input("area", "Area / Locality", { placeholder: "Asalpha, Saki Naka etc." }),
            input("pincode", "Pincode", {
              placeholder: "6-digit pincode", maxLength: 6, pattern: "[0-9]{6}",
            }),
          ])}

          {section("5. Fees Details", [
            input("fee", "Monthly Tuition Fee (₹)", {
              type: "number", min: "1", required: true, placeholder: "Enter monthly fee",
            }),
            input("admissionFee", "Admission Fee (₹)", {
              type: "number", min: "0", placeholder: "Enter admission fee",
            }),
            input("discount", "Discount (₹)", {
              type: "number", min: "0", placeholder: "Enter discount amount",
            }),
            select("paymentMode", "Preferred Payment Mode", ["Cash", "UPI", "Bank Transfer"]),
          ])}

          {section("6. Admission Details", [
            input("admissionDate", "Admission Date", { type: "date" }),
            textarea("remarks", "Additional Remarks", "Any additional information..."),
          ])}

          <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="flex items-center justify-center gap-2 rounded-lg bg-[#082B4C] px-6 py-2.5 text-sm font-bold text-white transition hover:bg-[#10436E]"
            >
              <Save size={16} />
              Save Student
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
