"use client";

import { useState } from "react";
import { X, UserPlus, Save } from "lucide-react";

// Backend API URL
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

// Available Classes
const classes = [
  "KG",
  "1st",
  "2nd",
  "3rd",
  "4th",
  "5th",
  "6th",
  "7th",
  "8th",
  "9th",
  "10th",
];

// Empty Form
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
  feeType: "Monthly Fees",
  discount: "0",
  paymentMode: "Cash",
  admissionDate: "",
  previousSchool: "",
  remarks: "",
};

// Common Styles
const field =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 focus:border-[#E5A000] focus:outline-none focus:ring-2 focus:ring-[#E5A000]/30";

const label = "mb-1.5 block text-sm font-semibold text-slate-700";

export default function AddStudentForm({ onClose, onSave }) {
  const [form, setForm] = useState({ ...emptyForm });
  const [saving, setSaving] = useState(false);

  // Update Form Fields
  const update = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // ================= ADD STUDENT API =================

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (saving) return;

    // Required Fields Validation
    if (
      !form.name.trim() ||
      !form.phone.trim() ||
      !form.parentName.trim() ||
      !form.parentPhone.trim() ||
      !form.fee
    ) {
      alert("Please fill all required fields.");
      return;
    }

    // Student Phone Validation
    if (!/^[0-9]{10}$/.test(form.phone.trim())) {
      alert("Enter a valid 10-digit student mobile number.");
      return;
    }

    // Parent Phone Validation
    if (!/^[0-9]{10}$/.test(form.parentPhone.trim())) {
      alert("Enter a valid 10-digit parent mobile number.");
      return;
    }

    // Alternate Phone Validation
    if (form.alternatePhone && !/^[0-9]{10}$/.test(form.alternatePhone)) {
      alert("Enter a valid 10-digit alternate mobile number.");
      return;
    }

    // Pincode Validation
    if (form.pincode && !/^[0-9]{6}$/.test(form.pincode)) {
      alert("Enter a valid 6-digit pincode.");
      return;
    }

    // Fee Validation
    const feeAmount = Number(form.fee);

    if (!Number.isFinite(feeAmount) || feeAmount < 1) {
      alert("Enter a valid fee amount.");
      return;
    }

    // Discount Validation
    const discountAmount = Number(form.discount || 0);

    if (!Number.isFinite(discountAmount) || discountAmount < 0) {
      alert("Enter a valid discount amount.");
      return;
    }

    const isYearly = form.feeType === "Yearly Fees";

    // Prepare Student Data
    const studentData = {
      ...form,

      name: form.name.trim(),
      phone: form.phone.trim(),
      parentName: form.parentName.trim(),
      parentPhone: form.parentPhone.trim(),
      alternatePhone: form.alternatePhone.trim(),

      dob: form.dob || null,
      admissionDate: form.admissionDate || null,

      fee: feeAmount,

      monthlyFee: isYearly ? 0 : feeAmount,
      yearlyFee: isYearly ? feeAmount : 0,

      discount: discountAmount,

      paid: false,
      active: true,
      status: "Active",
    };

    try {
      setSaving(true);

      const response = await fetch(`${API_URL}/api/students`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(studentData),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Unable to add student.");
      }

      alert("Student added successfully!");

      // Notify Other Components
      window.dispatchEvent(new Event("scholarpoint-data-change"));

      // Return Saved MongoDB Student
      onSave?.(data.student);

      // Reset Form
      setForm({ ...emptyForm });

      // Close Form
      onClose?.();
    } catch (error) {
      console.error("Add Student API Error:", error);

      alert(error.message || "Something went wrong. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  // ================= SECTION HELPER =================
  // Normal functions return JSX. They are not separate
  // React components, so inputs won't remount on typing.

  const renderSection = (title, children) => (
    <div className="space-y-4">
      <h4 className="border-b border-slate-200 pb-2 text-sm font-bold uppercase tracking-wide text-[#082B4C]">
        {title}
      </h4>

      <div className="grid gap-4 sm:grid-cols-2">{children}</div>
    </div>
  );

  // ================= INPUT HELPER =================

  const renderInput = ({
    name,
    title,
    type = "text",
    required = false,
    ...props
  }) => (
    <div key={name}>
      <label className={label}>
        {title} {required && <span className="text-red-500">*</span>}
      </label>

      <input
        className={field}
        name={name}
        type={type}
        value={form[name]}
        onChange={update}
        required={required}
        {...props}
      />
    </div>
  );

  // ================= SELECT HELPER =================

  const renderSelect = ({ name, title, options, required = false }) => (
    <div key={name}>
      <label className={label}>
        {title} {required && <span className="text-red-500">*</span>}
      </label>

      <select
        className={field}
        name={name}
        value={form[name]}
        onChange={update}
        required={required}
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option || "Select"}
          </option>
        ))}
      </select>
    </div>
  );

  // ================= FORM UI =================

  return (
    <div className="min-h-full bg-gray-50 p-3 sm:p-5">
      <div className="mx-auto w-full max-w-6xl overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
        {/* FORM HEADER */}

        <div className="flex items-center justify-between bg-[#082B4C] px-5 py-4 text-white">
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
            className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 transition hover:bg-white/20"
          >
            <X size={21} />
          </button>
        </div>

        {/* FORM BODY */}

        <form onSubmit={handleSubmit} className="space-y-6 p-5 sm:p-6">
          {/* 1. PERSONAL DETAILS */}

          {renderSection(
            "1. Personal Details",
            <>
              {renderInput({
                name: "name",
                title: "Student Full Name",
                required: true,
                placeholder: "Enter student name",
              })}

              {renderInput({
                name: "dob",
                title: "Date of Birth",
                type: "date",
              })}

              {renderSelect({
                name: "gender",
                title: "Gender",
                options: ["", "Male", "Female", "Other"],
              })}

              {renderSelect({
                name: "bloodGroup",
                title: "Blood Group",
                options: ["", "A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"],
              })}
            </>,
          )}

          {/* 2. ACADEMIC DETAILS */}

          {renderSection(
            "2. Academic Details",
            <>
              {renderSelect({
                name: "cls",
                title: "Admission Class",
                options: classes,
                required: true,
              })}

              {renderInput({
                name: "school",
                title: "Current School Name",
                placeholder: "Enter school name",
              })}

              {renderSelect({
                name: "board",
                title: "Board",
                options: ["SSC State Board", "CBSE", "ICSE", "Other"],
              })}

              {renderSelect({
                name: "medium",
                title: "Medium",
                options: ["English", "Urdu", "Semi-English"],
              })}

              {renderSelect({
                name: "academicYear",
                title: "Academic Year",
                options: ["2026-2027", "2027-2028", "2028-2029"],
              })}

              {renderInput({
                name: "previousSchool",
                title: "Previous School",
                placeholder: "Previous school name",
              })}
            </>,
          )}

          {/* 3. CONTACT DETAILS */}

          {renderSection(
            "3. Contact Details",
            <>
              {renderInput({
                name: "phone",
                title: "Student Mobile Number",
                type: "tel",
                required: true,
                placeholder: "10-digit mobile number",
                pattern: "[0-9]{10}",
                maxLength: 10,
              })}

              {renderInput({
                name: "parentName",
                title: "Parent / Guardian Name",
                required: true,
                placeholder: "Enter parent name",
              })}

              {renderInput({
                name: "fatherName",
                title: "Father's Name",
                placeholder: "Enter father's name",
              })}

              {renderInput({
                name: "motherName",
                title: "Mother's Name",
                placeholder: "Enter mother's name",
              })}

              {renderInput({
                name: "parentPhone",
                title: "Parent Mobile Number",
                type: "tel",
                required: true,
                placeholder: "10-digit mobile number",
                pattern: "[0-9]{10}",
                maxLength: 10,
              })}

              {renderInput({
                name: "alternatePhone",
                title: "Alternate Mobile Number",
                type: "tel",
                placeholder: "Optional mobile number",
                pattern: "[0-9]{10}",
                maxLength: 10,
              })}

              {renderInput({
                name: "email",
                title: "Email Address",
                type: "email",
                placeholder: "example@gmail.com",
              })}
            </>,
          )}

          {/* 4. ADDRESS DETAILS */}

          {renderSection(
            "4. Address Details",
            <>
              <div className="sm:col-span-2">
                <label className={label}>Full Residential Address</label>

                <textarea
                  className={field}
                  name="address"
                  value={form.address}
                  onChange={update}
                  rows={3}
                  placeholder="Enter complete residential address"
                />
              </div>

              {renderInput({
                name: "area",
                title: "Area / Locality",
                placeholder: "Asalpha, Saki Naka etc.",
              })}

              {renderInput({
                name: "pincode",
                title: "Pincode",
                type: "text",
                maxLength: 6,
                pattern: "[0-9]{6}",
                placeholder: "6-digit pincode",
              })}
            </>,
          )}

          {/* 5. FEES DETAILS */}

          {renderSection(
            "5. Fees Details",
            <>
              {renderInput({
                name: "fee",
                title: "Fee Amount (₹)",
                type: "number",
                min: "1",
                required: true,
                placeholder: "Enter fee amount",
              })}

              {renderSelect({
                name: "feeType",
                title: "Fee Type",
                options: ["Monthly Fees", "Yearly Fees"],
                required: true,
              })}

              {renderInput({
                name: "discount",
                title: "Discount (₹)",
                type: "number",
                min: "0",
                placeholder: "Enter discount amount",
              })}

              {renderSelect({
                name: "paymentMode",
                title: "Preferred Payment Mode",
                options: ["Cash", "UPI", "Google Pay", "Bank Transfer"],
              })}
            </>,
          )}

          {/* 6. ADMISSION DETAILS */}

          {renderSection(
            "6. Admission Details",
            <>
              {renderInput({
                name: "admissionDate",
                title: "Admission Date",
                type: "date",
              })}

              <div>
                <label className={label}>Additional Remarks</label>

                <textarea
                  className={field}
                  name="remarks"
                  value={form.remarks}
                  onChange={update}
                  rows={3}
                  placeholder="Any additional information..."
                />
              </div>
            </>,
          )}

          {/* ACTION BUTTONS */}

          <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="flex items-center justify-center gap-2 rounded-lg bg-[#082B4C] px-6 py-2.5 text-sm font-bold text-white transition hover:bg-[#10436E] disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Save size={16} />

              {saving ? "Saving Student..." : "Save Student"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// "use client";

// import { useState } from "react";
// import { X, UserPlus, Save } from "lucide-react";

// const classes = [
//   "KG",
//   "1st",
//   "2nd",
//   "3rd",
//   "4th",
//   "5th",
//   "6th",
//   "7th",
//   "8th",
//   "9th",
//   "10th",
// ];

// const emptyForm = {
//   name: "",
//   dob: "",
//   gender: "",
//   bloodGroup: "",
//   cls: "8th",
//   school: "",
//   board: "SSC State Board",
//   medium: "English",
//   academicYear: "2026-2027",
//   phone: "",
//   parentName: "",
//   fatherName: "",
//   motherName: "",
//   parentPhone: "",
//   alternatePhone: "",
//   email: "",
//   address: "",
//   area: "",
//   pincode: "",
//   fee: "",
//   feeType: "Monthly Fees",
//   discount: "0",
//   paymentMode: "Cash",
//   admissionDate: "",
//   previousSchool: "",
//   remarks: "",
// };

// const field =
//   "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 focus:border-[#E5A000] focus:outline-none focus:ring-2 focus:ring-[#E5A000]/30";

// const label = "mb-1.5 block text-sm font-semibold text-slate-700";

// export default function AddStudentForm({ onClose, onSave }) {
//   const [form, setForm] = useState(emptyForm);

//   const update = (e) => {
//     const { name, value } = e.target;

//     setForm((previous) => ({
//       ...previous,
//       [name]: value,
//     }));
//   };

//   const handleSubmit = (e) => {
//     e.preventDefault();

//     if (
//       !form.name.trim() ||
//       !form.phone.trim() ||
//       !form.parentName.trim() ||
//       !form.parentPhone.trim() ||
//       !form.fee
//     ) {
//       alert("Please fill all required fields.");
//       return;
//     }

//     if (!/^[0-9]{10}$/.test(form.phone)) {
//       alert("Enter a valid 10-digit student mobile number.");
//       return;
//     }

//     if (!/^[0-9]{10}$/.test(form.parentPhone)) {
//       alert("Enter a valid 10-digit parent mobile number.");
//       return;
//     }

//     if (form.alternatePhone && !/^[0-9]{10}$/.test(form.alternatePhone)) {
//       alert("Enter a valid 10-digit alternate mobile number.");
//       return;
//     }

//     if (form.pincode && !/^[0-9]{6}$/.test(form.pincode)) {
//       alert("Enter a valid 6-digit pincode.");
//       return;
//     }

//     const feeAmount = Number(form.fee);
//     const isYearly = form.feeType.toLowerCase().includes("year");

//     const newStudent = {
//       id: Date.now(),
//       ...form,
//       name: form.name.trim(),
//       phone: form.phone.trim(),
//       parentName: form.parentName.trim(),
//       parentPhone: form.parentPhone.trim(),
//       fee: feeAmount,
//       monthlyFee: isYearly ? 0 : feeAmount,
//       yearlyFee: isYearly ? feeAmount : 0,
//       feeType: form.feeType,
//       discount: Number(form.discount || 0),
//       paid: false,
//       active: true,
//       status: "Active",
//       createdAt: new Date().toISOString(),
//     };

//     onSave?.(newStudent);
//   };

//   const Section = ({ title, children }) => (
//     <div className="space-y-4">
//       <h4 className="border-b border-slate-200 pb-2 text-sm font-bold uppercase tracking-wide text-[#082B4C]">
//         {title}
//       </h4>

//       <div className="grid gap-4 sm:grid-cols-2">{children}</div>
//     </div>
//   );

//   const Input = ({
//     name,
//     title,
//     type = "text",
//     required = false,
//     ...props
//   }) => (
//     <div>
//       <label className={label}>
//         {title} {required && <span className="text-red-500">*</span>}
//       </label>

//       <input
//         className={field}
//         name={name}
//         type={type}
//         value={form[name]}
//         onChange={update}
//         required={required}
//         {...props}
//       />
//     </div>
//   );

//   const Select = ({ name, title, options, required = false }) => (
//     <div>
//       <label className={label}>
//         {title} {required && <span className="text-red-500">*</span>}
//       </label>

//       <select
//         className={field}
//         name={name}
//         value={form[name]}
//         onChange={update}
//         required={required}
//       >
//         {options.map((option) => (
//           <option key={option} value={option}>
//             {option || "Select"}
//           </option>
//         ))}
//       </select>
//     </div>
//   );

//   return (
//     <div className="min-h-full bg-gray-50 p-3 sm:p-5">
//       <div className="mx-auto w-full max-w-6xl overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
//         {/* FORM HEADER */}
//         <div className="flex items-center justify-between bg-[#082B4C] px-5 py-4 text-white">
//           <div className="flex items-center gap-3">
//             <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E5A000] text-[#082B4C]">
//               <UserPlus size={22} />
//             </div>

//             <div>
//               <h3 className="text-lg font-bold">Add New Student</h3>

//               <p className="mt-1 text-xs text-blue-100">
//                 Complete student admission information
//               </p>
//             </div>
//           </div>

//           <button
//             type="button"
//             onClick={onClose}
//             aria-label="Close form"
//             className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 transition hover:bg-white/20"
//           >
//             <X size={21} />
//           </button>
//         </div>

//         {/* FORM BODY */}
//         <form onSubmit={handleSubmit} className="space-y-6 p-5 sm:p-6">
//           {/* 1. PERSONAL DETAILS */}
//           <Section title="1. Personal Details">
//             <Input
//               name="name"
//               title="Student Full Name"
//               required
//               placeholder="Enter student name"
//             />

//             <Input name="dob" title="Date of Birth" type="date" />

//             <Select
//               name="gender"
//               title="Gender"
//               options={["", "Male", "Female", "Other"]}
//             />

//             <Select
//               name="bloodGroup"
//               title="Blood Group"
//               options={["", "A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"]}
//             />
//           </Section>

//           {/* 2. ACADEMIC DETAILS */}
//           <Section title="2. Academic Details">
//             <Select
//               name="cls"
//               title="Admission Class"
//               options={classes}
//               required
//             />

//             <Input
//               name="school"
//               title="Current School Name"
//               placeholder="Enter school name"
//             />

//             <Select
//               name="board"
//               title="Board"
//               options={["SSC State Board", "CBSE", "ICSE", "Other"]}
//             />

//             <Select
//               name="medium"
//               title="Medium"
//               options={["English", "Urdu", "Semi-English"]}
//             />

//             <Select
//               name="academicYear"
//               title="Academic Year"
//               options={["2026-2027", "2027-2028", "2028-2029"]}
//             />

//             <Input
//               name="previousSchool"
//               title="Previous School"
//               placeholder="Previous school name"
//             />
//           </Section>

//           {/* 3. CONTACT DETAILS */}
//           <Section title="3. Contact Details">
//             <Input
//               name="phone"
//               title="Student Mobile Number"
//               type="tel"
//               required
//               placeholder="10-digit mobile number"
//               pattern="[0-9]{10}"
//               maxLength={10}
//             />

//             <Input
//               name="parentName"
//               title="Parent / Guardian Name"
//               required
//               placeholder="Enter parent name"
//             />

//             <Input
//               name="fatherName"
//               title="Father's Name"
//               placeholder="Enter father's name"
//             />

//             <Input
//               name="motherName"
//               title="Mother's Name"
//               placeholder="Enter mother's name"
//             />

//             <Input
//               name="parentPhone"
//               title="Parent Mobile Number"
//               type="tel"
//               required
//               placeholder="10-digit mobile number"
//               pattern="[0-9]{10}"
//               maxLength={10}
//             />

//             <Input
//               name="alternatePhone"
//               title="Alternate Mobile Number"
//               type="tel"
//               placeholder="Optional mobile number"
//               pattern="[0-9]{10}"
//               maxLength={10}
//             />

//             <Input
//               name="email"
//               title="Email Address"
//               type="email"
//               placeholder="example@gmail.com"
//             />
//           </Section>

//           {/* 4. ADDRESS DETAILS */}
//           <Section title="4. Address Details">
//             <div className="sm:col-span-2">
//               <label className={label}>Full Residential Address</label>

//               <textarea
//                 className={field}
//                 name="address"
//                 value={form.address}
//                 onChange={update}
//                 rows={3}
//                 placeholder="Enter complete residential address"
//               />
//             </div>

//             <Input
//               name="area"
//               title="Area / Locality"
//               placeholder="Asalpha, Saki Naka etc."
//             />

//             <Input
//               name="pincode"
//               title="Pincode"
//               type="text"
//               maxLength={6}
//               pattern="[0-9]{6}"
//               placeholder="6-digit pincode"
//             />
//           </Section>

//           {/* 5. FEES DETAILS */}
//           <Section title="5. Fees Details">
//             <Input
//               name="fee"
//               title="Fee Amount (₹)"
//               type="number"
//               min="1"
//               required
//               placeholder="Enter fee amount"
//             />

//             <Select
//               name="feeType"
//               title="Fee Type"
//               options={["Monthly Fees", "Yearly Fees"]}
//               required
//             />

//             <Input
//               name="discount"
//               title="Discount (₹)"
//               type="number"
//               min="0"
//               placeholder="Enter discount amount"
//             />

//             <Select
//               name="paymentMode"
//               title="Preferred Payment Mode"
//               options={["Cash", "UPI", "Google Pay", "Bank Transfer"]}
//             />
//           </Section>

//           {/* 6. ADMISSION DETAILS */}
//           <Section title="6. Admission Details">
//             <Input name="admissionDate" title="Admission Date" type="date" />

//             <div>
//               <label className={label}>Additional Remarks</label>

//               <textarea
//                 className={field}
//                 name="remarks"
//                 value={form.remarks}
//                 onChange={update}
//                 rows={3}
//                 placeholder="Any additional information..."
//               />
//             </div>
//           </Section>

//           {/* ACTION BUTTONS */}
//           <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:justify-end">
//             <button
//               type="button"
//               onClick={onClose}
//               className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-100"
//             >
//               Cancel
//             </button>

//             <button
//               type="submit"
//               className="flex items-center justify-center gap-2 rounded-lg bg-[#082B4C] px-6 py-2.5 text-sm font-bold text-white transition hover:bg-[#10436E]"
//             >
//               <Save size={16} />
//               Save Student
//             </button>
//           </div>
//         </form>
//       </div>
//     </div>
//   );
// }
