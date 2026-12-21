"use client";

import { useState } from "react";

/* ---------- Config (same Web3Forms setup as the Contact page) ---------- */
const WEB3FORMS_KEY =
  process.env.NEXT_PUBLIC_WEB3FORMS_KEY ||
  "e40ab269-fe94-435f-997e-26e845e8bd49";
const WEB3FORMS_URL = "https://api.web3forms.com/submit";

const CLASSES = ["Class 1", "Class 2", "Class 3", "Class 4", "Class 5", "Class 6", "Class 7", "Class 8", "Class 9", "Class 10 (SSC)"];
const BOARDS = ["SSC (Maharashtra State)", "CBSE", "ICSE", "Other"];
const MEDIUMS = ["English", "Semi-English", "Marathi", "Hindi"];
const SUBJECTS = ["Maths", "Science", "English", "Hindi", "Marathi", "Social Science", "All subjects"];
const BATCHES = ["Morning (9 am – 12 pm)", "Afternoon (12 pm – 4 pm)", "Evening (4 pm – 7 pm)", "Flexible"];
const RELATIONS = ["Father", "Mother", "Guardian"];
const CALL_TIMES = ["Morning (9 am – 12 pm)", "Afternoon (12 pm – 4 pm)", "Evening (4 pm – 7 pm)"];
const SOURCES = ["Friend / Relative", "Social media", "Banner / Poster", "Passing by the classes", "Other"];

const initial = {
  child: "", cls: "", board: "", medium: "", school: "", prevResult: "",
  subjects: [], batch: "", demo: false,
  parent: "", relation: "", phone: "", altPhone: "", email: "", area: "",
  callTime: "", source: "", budget: "", message: "",
};

const STEPS = [
  { title: "Student", fields: ["child", "cls", "board"] },
  { title: "Tuition", fields: ["subjects"] },
  { title: "Parent", fields: ["parent", "relation", "phone", "altPhone", "email", "area"] },
];

const inputCls =
  "mt-1 w-full rounded-xl border-2 border-[#ffe28a] bg-white px-3 py-2.5 text-base font-semibold sm:px-4 sm:text-sm text-[#071F50] placeholder:font-normal placeholder:text-[#071F50]/50 focus:border-[#071F50] focus:outline-none disabled:opacity-60";

function Field({ id, label, error, optional, children }) {
  return (
    <label className="block text-xs font-bold" htmlFor={id}>
      {label}
      {optional && <span className="font-medium text-[#071F50]/60"> (optional)</span>}
      {children}
      {error && (
        <span id={`err-${id}`} role="alert" className="mt-1 block text-xs font-bold text-[#D71920]">
          {error}
        </span>
      )}
    </label>
  );
}

function Section({ title, children }) {
  return (
    <fieldset className="min-w-0 rounded-2xl border-2 border-[#ffe28a] bg-white/60 p-3 sm:p-5">
      <legend className="rounded-full bg-[#071F50] px-4 py-1 text-sm font-extrabold italic text-white">{title}</legend>
      <div className="grid gap-4 sm:grid-cols-2">{children}</div>
    </fieldset>
  );
}

export default function EnquiryForm() {
  const [d, setD] = useState(initial);
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ state: "idle", message: "" });

  const [step, setStep] = useState(0);
  const isLast = step === STEPS.length - 1;

  const sending = status.state === "sending";
  const sent = status.state === "success";

  const update = (key) => (e) => {
    const value = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setD((cur) => ({ ...cur, [key]: value }));
    if (errors[key]) setErrors((cur) => ({ ...cur, [key]: "" }));
  };

  const toggleSubject = (subject) => {
    setD((cur) => {
      const has = cur.subjects.includes(subject);
      let next;
      if (subject === "All subjects") {
        next = has ? [] : ["All subjects"];
      } else {
        next = has
          ? cur.subjects.filter((s) => s !== subject)
          : [...cur.subjects.filter((s) => s !== "All subjects"), subject];
      }
      return { ...cur, subjects: next };
    });
    if (errors.subjects) setErrors((cur) => ({ ...cur, subjects: "" }));
  };

  const props = (key) => ({
    id: key,
    value: d[key],
    onChange: update(key),
    className: inputCls,
    disabled: sending,
    "aria-invalid": !!errors[key],
    "aria-describedby": errors[key] ? `err-${key}` : undefined,
  });

  function validate() {
    const e = {};
    if (!d.child.trim()) e.child = "Enter the student's name.";
    if (!d.cls) e.cls = "Select the class.";
    if (!d.board) e.board = "Select the board.";
    if (!d.subjects.length) e.subjects = "Select at least one subject.";
    if (!d.parent.trim()) e.parent = "Enter the parent's name.";
    if (!d.relation) e.relation = "Select the relation.";
    if (!/^\d{10}$/.test(d.phone.trim())) e.phone = "Enter a 10-digit mobile number.";
    if (d.altPhone.trim() && !/^\d{10}$/.test(d.altPhone.trim())) e.altPhone = "Enter a 10-digit number or leave it empty.";
    if (d.email.trim() && !/^\S+@\S+\.\S+$/.test(d.email.trim())) e.email = "Enter a valid email or leave it empty.";
    if (!d.area.trim()) e.area = "Enter your area / locality.";
    return e;
  }

  async function submit(ev) {
    ev.preventDefault();
    if (sending) return;

    // Sirf current step ke fields check karo
    const all = validate();
    const e = Object.fromEntries(
      Object.entries(all).filter(([key]) => STEPS[step].fields.includes(key))
    );
    setErrors(e);
    const firstError = Object.keys(e)[0];
    if (firstError) {
      document.getElementById(firstError)?.focus();
      return;
    }

    if (!isLast) {
      setStep(step + 1);
      return;
    }

    setStatus({ state: "sending", message: "" });

    // Readable field names, so the email you receive is easy to scan.
    const payload = {
      "Student Name": d.child.trim(),
      "Class": d.cls,
      "Board": d.board,
      "Medium": d.medium,
      "Current School": d.school.trim(),
      "Last Exam Result": d.prevResult.trim(),
      "Subjects Needed": d.subjects.join(", "),
      "Preferred Batch Timing": d.batch,
      "Wants a Demo Class": d.demo ? "Yes" : "No",
      "Parent / Guardian Name": d.parent.trim(),
      "Relation": d.relation,
      "Mobile Number 1": d.phone.trim(),
      "Mobile Number 2": d.altPhone.trim(),
      "email": d.email.trim(), // Web3Forms uses this as the reply-to address
      "Area": d.area.trim(),
      "Best Time to Call": d.callTime,
      "Budget": d.budget.trim(),
      "Heard About Us From": d.source,
      "Message": d.message.trim(),
    };

    const formData = new FormData();
    Object.entries(payload).forEach(([k, v]) => {
      if (v) formData.append(k, v);
    });
    formData.append("access_key", WEB3FORMS_KEY);
    formData.append("from_name", "Scholar Point Website");
    formData.append("subject", `Scholar Point – Tuition Enquiry (${d.cls})`);
    formData.append("botcheck", ""); // spam trap, must stay empty

    try {
      const response = await fetch(WEB3FORMS_URL, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: formData,
      });
      const data = await response.json();

      if (response.ok && data.success) {
        setStatus({ state: "success", message: "" });
        setD(initial);
        setStep(0);
      } else {
        setStatus({
          state: "error",
          message: data.message || "Could not send your enquiry. Please try again.",
        });
      }
    } catch {
      setStatus({
        state: "error",
        message: "Network problem. Please check your connection or call us directly.",
      });
    }
  }

  if (sent) {
    return (
      <div role="status" className="mx-auto my-6 w-[calc(100%-1.5rem)] max-w-2xl rounded-3xl border-2 border-[#FFD000] bg-[#fffdf5] p-5 text-center text-[#071F50] shadow-md sm:my-12 sm:p-8 lg:my-16">
        <p className="text-xl font-extrabold">Enquiry sent</p>
        <p className="mt-2 text-sm font-medium text-[#071F50]/80">
          Thank you! We have received your details and will call you soon with batch and fee information.
        </p>
        <div className="mt-5 flex justify-center">
          <button
            type="button"
            onClick={() => setStatus({ state: "idle", message: "" })}
            className="rounded-full bg-[#FFD000] px-6 py-2 text-sm font-extrabold transition hover:bg-[#f0c200] focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#071F50]"
          >
            New enquiry
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="mx-auto my-6 w-[calc(100%-1.5rem)] max-w-2xl space-y-5 sm:w-[calc(100%-3rem)] lg:max-w-3xl rounded-3xl border-2 border-[#ffe28a] bg-gradient-to-b from-white to-[#fff8dc] p-4 text-[#071F50] shadow-[0_3px_0_#ffe28a] sm:my-12 sm:p-6 md:p-8 lg:my-16">
      <div>
        <h2 className="text-xl font-extrabold italic sm:text-2xl">Tuition enquiry</h2>
        <p className="mt-1 text-sm font-medium text-[#071F50]/75">
          Tell us about the student and the subjects. We will call you with batch timings and fees.
        </p>
      </div>

      {/* Spam trap for Web3Forms: bots tick it, people never see it */}
      <input type="checkbox" name="botcheck" className="hidden" tabIndex={-1} autoComplete="off" />

      {/* ---------- Progress ---------- */}
      <ol className="grid grid-cols-3 gap-2">
        {STEPS.map((item, i) => (
          <li
            key={item.title}
            aria-current={i === step ? "step" : undefined}
            className={`border-t-4 pt-2 text-center text-[11px] font-bold sm:text-sm ${
              i <= step ? "border-[#071F50]" : "border-[#ffe28a] text-[#071F50]/50"
            }`}
          >
            {i + 1}. {item.title}
          </li>
        ))}
      </ol>

      {/* ---------- STEP 1 ---------- */}
      {step === 0 && (
        <Section title="Student details">
          <Field id="child" label="Student’s full name" error={errors.child}>
            <input {...props("child")} autoComplete="off" />
          </Field>
          <Field id="cls" label="Class" error={errors.cls}>
            <select {...props("cls")}>
              <option value="">Select class</option>
              {CLASSES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </Field>
          <Field id="board" label="Board" error={errors.board}>
            <select {...props("board")}>
              <option value="">Select board</option>
              {BOARDS.map((b) => <option key={b}>{b}</option>)}
            </select>
          </Field>
          <Field id="medium" label="Medium" optional>
            <select {...props("medium")}>
              <option value="">Select medium</option>
              {MEDIUMS.map((m) => <option key={m}>{m}</option>)}
            </select>
          </Field>
          <Field id="school" label="Current school" optional>
            <input {...props("school")} />
          </Field>
          <Field id="prevResult" label="Last exam result" optional>
            <input {...props("prevResult")} placeholder="e.g. 78% / Grade A" />
          </Field>
        </Section>
      )}

      {/* ---------- STEP 2 ---------- */}
      {step === 1 && (
        <Section title="Tuition requirements">
          <div className="sm:col-span-2">
            <fieldset aria-describedby={errors.subjects ? "err-subjects" : undefined}>
              <legend className="text-xs font-bold">Subjects needed</legend>
              <div id="subjects" tabIndex={-1} className="mt-2 flex flex-wrap gap-2 focus:outline-none">
                {SUBJECTS.map((s) => {
                  const on = d.subjects.includes(s);
                  return (
                    <label
                      key={s}
                      className={`cursor-pointer rounded-full border-2 px-4 py-1.5 text-sm font-bold transition has-[:focus-visible]:outline has-[:focus-visible]:outline-4 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[#FFD000] ${
                        on
                          ? "border-[#071F50] bg-[#071F50] text-white"
                          : "border-[#ffe28a] bg-white text-[#071F50] hover:border-[#071F50]"
                      } ${sending ? "pointer-events-none opacity-60" : ""}`}
                    >
                      <input
                        type="checkbox"
                        className="sr-only"
                        checked={on}
                        onChange={() => toggleSubject(s)}
                        disabled={sending}
                      />
                      {s}
                    </label>
                  );
                })}
              </div>
              {errors.subjects && (
                <span id="err-subjects" role="alert" className="mt-1 block text-xs font-bold text-[#D71920]">
                  {errors.subjects}
                </span>
              )}
            </fieldset>
          </div>
          <Field id="batch" label="Preferred batch timing" optional>
            <select {...props("batch")}>
              <option value="">Select timing</option>
              {BATCHES.map((b) => <option key={b}>{b}</option>)}
            </select>
          </Field>
          <Field id="budget" label="Budget" optional>
            <input {...props("budget")} placeholder="e.g. ₹10,000 per year" />
          </Field>
          <label className="flex items-center gap-3 text-sm font-bold sm:col-span-2">
            <input type="checkbox" checked={d.demo} onChange={update("demo")} disabled={sending} className="h-5 w-5 accent-[#071F50]" />
            I would like to attend a demo class
          </label>
        </Section>
      )}

      {/* ---------- STEP 3 ---------- */}
      {step === 2 && (
        <Section title="Parent / guardian">
          <Field id="parent" label="Full name" error={errors.parent}>
            <input {...props("parent")} autoComplete="name" />
          </Field>
          <Field id="relation" label="Relation with student" error={errors.relation}>
            <select {...props("relation")}>
              <option value="">Select</option>
              {RELATIONS.map((r) => <option key={r}>{r}</option>)}
            </select>
          </Field>
          <Field id="phone" label="Phone number" error={errors.phone}>
            <input {...props("phone")} type="tel" inputMode="numeric" maxLength={10} placeholder="10 digits" autoComplete="tel-national" />
          </Field>
          <Field id="altPhone" label="Alternate phone" error={errors.altPhone} optional>
            <input {...props("altPhone")} type="tel" inputMode="numeric" maxLength={10} placeholder="10 digits" />
          </Field>
          <Field id="email" label="Email" error={errors.email} optional>
            <input {...props("email")} type="email" autoComplete="email" />
          </Field>
          <Field id="area" label="Area / locality" error={errors.area}>
            <input {...props("area")} autoComplete="address-level2" />
          </Field>
          <Field id="callTime" label="Best time to call" optional>
            <select {...props("callTime")}>
              <option value="">Any time</option>
              {CALL_TIMES.map((t) => <option key={t}>{t}</option>)}
            </select>
          </Field>
          <Field id="source" label="How did you hear about us?" optional>
            <select {...props("source")}>
              <option value="">Select</option>
              {SOURCES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </Field>
          <div className="sm:col-span-2">
            <Field id="message" label="Anything else we should know?" optional>
              <textarea
                {...props("message")}
                rows={3}
                placeholder="e.g. weak in Maths, preparing for board exams"
              />
            </Field>
          </div>
        </Section>
      )}

      <div className="flex gap-3">
        {step > 0 && (
          <button
            type="button"
            onClick={() => {
              setErrors({});
              setStatus({ state: "idle", message: "" });
              setStep(step - 1);
            }}
            disabled={sending}
            className="rounded-full border-2 border-[#071F50] bg-white px-5 py-3 text-base sm:px-8 font-extrabold disabled:opacity-70"
          >
            Back
          </button>
        )}
        <button
          type="submit"
          disabled={sending}
          className="flex-1 rounded-full bg-[#D71920] px-5 py-3 text-base sm:px-8 font-extrabold text-white shadow-md transition hover:bg-[#b9151c] disabled:cursor-not-allowed disabled:opacity-70 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#FFD000]"
        >
          {sending ? "Sending…" : isLast ? "Send enquiry" : "Next"}
        </button>
      </div>

      <div role="status" aria-live="polite" className="min-h-5">
        {status.state === "error" && (
          <p className="text-center text-sm font-bold text-[#D71920]">{status.message}</p>
        )}
      </div>
    </form>
  );
}

// "use client";

// import { useState } from "react";

// /* ---------- Config (same Web3Forms setup as the Contact page) ---------- */
// const WEB3FORMS_KEY =
//   process.env.NEXT_PUBLIC_WEB3FORMS_KEY ||
//   "e40ab269-fe94-435f-997e-26e845e8bd49";
// const WEB3FORMS_URL = "https://api.web3forms.com/submit";

// const CLASSES = ["Class 1", "Class 2", "Class 3", "Class 4", "Class 5", "Class 6", "Class 7", "Class 8", "Class 9", "Class 10 (SSC)"];
// const BOARDS = ["SSC (Maharashtra State)", "CBSE", "ICSE", "Other"];
// const MEDIUMS = ["English", "Semi-English", "Marathi", "Hindi"];
// const SUBJECTS = ["Maths", "Science", "English", "Hindi", "Marathi", "Social Science", "All subjects"];
// const BATCHES = ["Morning (9 am – 12 pm)", "Afternoon (12 pm – 4 pm)", "Evening (4 pm – 7 pm)", "Flexible"];
// const RELATIONS = ["Father", "Mother", "Guardian"];
// const CALL_TIMES = ["Morning (9 am – 12 pm)", "Afternoon (12 pm – 4 pm)", "Evening (4 pm – 7 pm)"];
// const SOURCES = ["Friend / Relative", "Social media", "Banner / Poster", "Passing by the classes", "Other"];

// const initial = {
//   child: "", cls: "", board: "", medium: "", school: "", prevResult: "",
//   subjects: [], batch: "", demo: false,
//   parent: "", relation: "", phone: "", altPhone: "", email: "", area: "",
//   callTime: "", source: "", budget: "", message: "",
// };

// const inputCls =
//   "mt-1 w-full rounded-xl border-2 border-[#ffe28a] bg-white px-4 py-2.5 text-sm font-semibold text-[#071F50] placeholder:font-normal placeholder:text-[#071F50]/50 focus:border-[#071F50] focus:outline-none disabled:opacity-60";

// function Field({ id, label, error, optional, children }) {
//   return (
//     <label className="block text-xs font-bold" htmlFor={id}>
//       {label}
//       {optional && <span className="font-medium text-[#071F50]/60"> (optional)</span>}
//       {children}
//       {error && (
//         <span id={`err-${id}`} role="alert" className="mt-1 block text-xs font-bold text-[#D71920]">
//           {error}
//         </span>
//       )}
//     </label>
//   );
// }

// function Section({ title, children }) {
//   return (
//     <fieldset className="rounded-2xl border-2 border-[#ffe28a] bg-white/60 p-4 sm:p-5">
//       <legend className="rounded-full bg-[#071F50] px-4 py-1 text-sm font-extrabold italic text-white">{title}</legend>
//       {/* 2 columns on tablet, 1 column inside each half on desktop */}
//       <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">{children}</div>
//     </fieldset>
//   );
// }

// export default function EnquiryForm() {
//   const [d, setD] = useState(initial);
//   const [errors, setErrors] = useState({});
//   const [status, setStatus] = useState({ state: "idle", message: "" });

//   const sending = status.state === "sending";
//   const sent = status.state === "success";

//   const update = (key) => (e) => {
//     const value = e.target.type === "checkbox" ? e.target.checked : e.target.value;
//     setD((cur) => ({ ...cur, [key]: value }));
//     if (errors[key]) setErrors((cur) => ({ ...cur, [key]: "" }));
//   };

//   const toggleSubject = (subject) => {
//     setD((cur) => {
//       const has = cur.subjects.includes(subject);
//       let next;
//       if (subject === "All subjects") {
//         next = has ? [] : ["All subjects"];
//       } else {
//         next = has
//           ? cur.subjects.filter((s) => s !== subject)
//           : [...cur.subjects.filter((s) => s !== "All subjects"), subject];
//       }
//       return { ...cur, subjects: next };
//     });
//     if (errors.subjects) setErrors((cur) => ({ ...cur, subjects: "" }));
//   };

//   const props = (key) => ({
//     id: key,
//     value: d[key],
//     onChange: update(key),
//     className: inputCls,
//     disabled: sending,
//     "aria-invalid": !!errors[key],
//     "aria-describedby": errors[key] ? `err-${key}` : undefined,
//   });

//   function validate() {
//     const e = {};
//     if (!d.child.trim()) e.child = "Enter the student's name.";
//     if (!d.cls) e.cls = "Select the class.";
//     if (!d.board) e.board = "Select the board.";
//     if (!d.subjects.length) e.subjects = "Select at least one subject.";
//     if (!d.parent.trim()) e.parent = "Enter the parent's name.";
//     if (!d.relation) e.relation = "Select the relation.";
//     if (!/^\d{10}$/.test(d.phone.trim())) e.phone = "Enter a 10-digit mobile number.";
//     if (d.altPhone.trim() && !/^\d{10}$/.test(d.altPhone.trim())) e.altPhone = "Enter a 10-digit number or leave it empty.";
//     if (d.email.trim() && !/^\S+@\S+\.\S+$/.test(d.email.trim())) e.email = "Enter a valid email or leave it empty.";
//     if (!d.area.trim()) e.area = "Enter your area / locality.";
//     return e;
//   }

//   async function submit(ev) {
//     ev.preventDefault();
//     if (sending) return;

//     const e = validate();
//     setErrors(e);
//     const firstError = Object.keys(e)[0];
//     if (firstError) {
//       document.getElementById(firstError)?.focus();
//       return;
//     }

//     setStatus({ state: "sending", message: "" });

//     // Readable field names, so the email you receive is easy to scan.
//     const payload = {
//       "Student Name": d.child.trim(),
//       "Class": d.cls,
//       "Board": d.board,
//       "Medium": d.medium,
//       "Current School": d.school.trim(),
//       "Last Exam Result": d.prevResult.trim(),
//       "Subjects Needed": d.subjects.join(", "),
//       "Preferred Batch Timing": d.batch,
//       "Wants a Demo Class": d.demo ? "Yes" : "No",
//       "Parent / Guardian Name": d.parent.trim(),
//       "Relation": d.relation,
//       "Mobile Number 1": d.phone.trim(),
//       "Mobile Number 2": d.altPhone.trim(),
//       "email": d.email.trim(), // Web3Forms uses this as the reply-to address
//       "Area": d.area.trim(),
//       "Best Time to Call": d.callTime,
//       "Budget": d.budget.trim(),
//       "Heard About Us From": d.source,
//       "Message": d.message.trim(),
//     };

//     const formData = new FormData();
//     Object.entries(payload).forEach(([k, v]) => {
//       if (v) formData.append(k, v);
//     });
//     formData.append("access_key", WEB3FORMS_KEY);
//     formData.append("from_name", "Scholar Point Website");
//     formData.append("subject", `Scholar Point – Tuition Enquiry (${d.cls})`);
//     formData.append("botcheck", ""); // spam trap, must stay empty

//     try {
//       const response = await fetch(WEB3FORMS_URL, {
//         method: "POST",
//         headers: { Accept: "application/json" },
//         body: formData,
//       });
//       const data = await response.json();

//       if (response.ok && data.success) {
//         setStatus({ state: "success", message: "" });
//         setD(initial);
//       } else {
//         setStatus({
//           state: "error",
//           message: data.message || "Could not send your enquiry. Please try again.",
//         });
//       }
//     } catch {
//       setStatus({
//         state: "error",
//         message: "Network problem. Please check your connection or call us directly.",
//       });
//     }
//   }

//   if (sent) {
//     return (
//       <div role="status" className="mx-auto my-10 max-w-2xl rounded-3xl border-2 border-[#FFD000] bg-[#fffdf5] p-8 text-center text-[#071F50] shadow-md sm:my-16">
//         <p className="text-xl font-extrabold">Enquiry sent</p>
//         <p className="mt-2 text-sm font-medium text-[#071F50]/80">
//           Thank you! We have received your details and will call you soon with batch and fee information.
//         </p>
//         <div className="mt-5 flex justify-center">
//           <button
//             type="button"
//             onClick={() => setStatus({ state: "idle", message: "" })}
//             className="rounded-full bg-[#FFD000] px-6 py-2 text-sm font-extrabold transition hover:bg-[#f0c200] focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#071F50]"
//           >
//             New enquiry
//           </button>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <form onSubmit={submit} noValidate className="mx-auto my-10 max-w-5xl space-y-5 rounded-3xl border-2 border-[#ffe28a] bg-gradient-to-b from-white to-[#fff8dc] p-5 text-[#071F50] shadow-[0_3px_0_#ffe28a] sm:my-16 sm:p-8">
//       <div>
//         <h2 className="text-2xl font-extrabold italic">Tuition enquiry</h2>
//         <p className="mt-1 text-sm font-medium text-[#071F50]/75">
//           Tell us about the student and the subjects. We will call you with batch timings and fees.
//         </p>
//       </div>

//       {/* Spam trap for Web3Forms: bots tick it, people never see it */}
//       <input type="checkbox" name="botcheck" className="hidden" tabIndex={-1} autoComplete="off" />

//       <div className="grid items-start gap-5 lg:grid-cols-2">
//         {/* ---------- LEFT SIDE ---------- */}
//         <div className="space-y-5">
//           <Section title="Student details">
//             <Field id="child" label="Student’s full name" error={errors.child}>
//               <input {...props("child")} autoComplete="off" />
//             </Field>
//             <Field id="cls" label="Class" error={errors.cls}>
//               <select {...props("cls")}>
//                 <option value="">Select class</option>
//                 {CLASSES.map((c) => <option key={c}>{c}</option>)}
//               </select>
//             </Field>
//             <Field id="board" label="Board" error={errors.board}>
//               <select {...props("board")}>
//                 <option value="">Select board</option>
//                 {BOARDS.map((b) => <option key={b}>{b}</option>)}
//               </select>
//             </Field>
//             <Field id="medium" label="Medium" optional>
//               <select {...props("medium")}>
//                 <option value="">Select medium</option>
//                 {MEDIUMS.map((m) => <option key={m}>{m}</option>)}
//               </select>
//             </Field>
//             <Field id="school" label="Current school" optional>
//               <input {...props("school")} />
//             </Field>
//             <Field id="prevResult" label="Last exam result" optional>
//               <input {...props("prevResult")} placeholder="e.g. 78% / Grade A" />
//             </Field>
//           </Section>

//           <Section title="Tuition requirements">
//             <div className="sm:col-span-2 lg:col-span-1">
//               <fieldset aria-describedby={errors.subjects ? "err-subjects" : undefined}>
//                 <legend className="text-xs font-bold">Subjects needed</legend>
//                 <div id="subjects" tabIndex={-1} className="mt-2 flex flex-wrap gap-2 focus:outline-none">
//                   {SUBJECTS.map((s) => {
//                     const on = d.subjects.includes(s);
//                     return (
//                       <label
//                         key={s}
//                         className={`cursor-pointer rounded-full border-2 px-4 py-1.5 text-sm font-bold transition has-[:focus-visible]:outline has-[:focus-visible]:outline-4 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[#FFD000] ${
//                           on
//                             ? "border-[#071F50] bg-[#071F50] text-white"
//                             : "border-[#ffe28a] bg-white text-[#071F50] hover:border-[#071F50]"
//                         } ${sending ? "pointer-events-none opacity-60" : ""}`}
//                       >
//                         <input
//                           type="checkbox"
//                           className="sr-only"
//                           checked={on}
//                           onChange={() => toggleSubject(s)}
//                           disabled={sending}
//                         />
//                         {s}
//                       </label>
//                     );
//                   })}
//                 </div>
//                 {errors.subjects && (
//                   <span id="err-subjects" role="alert" className="mt-1 block text-xs font-bold text-[#D71920]">
//                     {errors.subjects}
//                   </span>
//                 )}
//               </fieldset>
//             </div>
//             <Field id="batch" label="Preferred batch timing" optional>
//               <select {...props("batch")}>
//                 <option value="">Select timing</option>
//                 {BATCHES.map((b) => <option key={b}>{b}</option>)}
//               </select>
//             </Field>
//             <Field id="budget" label="Budget" optional>
//               <input {...props("budget")} placeholder="e.g. ₹10,000 per year" />
//             </Field>
//             <label className="flex items-center gap-3 text-sm font-bold sm:col-span-2 lg:col-span-1">
//               <input type="checkbox" checked={d.demo} onChange={update("demo")} disabled={sending} className="h-5 w-5 accent-[#071F50]" />
//               I would like to attend a demo class
//             </label>
//           </Section>
//         </div>

//         {/* ---------- RIGHT SIDE ---------- */}
//         <div>
//           <Section title="Parent / guardian">
//             <Field id="parent" label="Full name" error={errors.parent}>
//               <input {...props("parent")} autoComplete="name" />
//             </Field>
//             <Field id="relation" label="Relation with student" error={errors.relation}>
//               <select {...props("relation")}>
//                 <option value="">Select</option>
//                 {RELATIONS.map((r) => <option key={r}>{r}</option>)}
//               </select>
//             </Field>
//             <Field id="phone" label="Phone number" error={errors.phone}>
//               <input {...props("phone")} type="tel" inputMode="numeric" maxLength={10} placeholder="10 digits" autoComplete="tel-national" />
//             </Field>
//             <Field id="altPhone" label="Alternate phone" error={errors.altPhone} optional>
//               <input {...props("altPhone")} type="tel" inputMode="numeric" maxLength={10} placeholder="10 digits" />
//             </Field>
//             <Field id="email" label="Email" error={errors.email} optional>
//               <input {...props("email")} type="email" autoComplete="email" />
//             </Field>
//             <Field id="area" label="Area / locality" error={errors.area}>
//               <input {...props("area")} autoComplete="address-level2" />
//             </Field>
//             <Field id="callTime" label="Best time to call" optional>
//               <select {...props("callTime")}>
//                 <option value="">Any time</option>
//                 {CALL_TIMES.map((t) => <option key={t}>{t}</option>)}
//               </select>
//             </Field>
//             <Field id="source" label="How did you hear about us?" optional>
//               <select {...props("source")}>
//                 <option value="">Select</option>
//                 {SOURCES.map((s) => <option key={s}>{s}</option>)}
//               </select>
//             </Field>
//             <div className="sm:col-span-2 lg:col-span-1">
//               <Field id="message" label="Anything else we should know?" optional>
//                 <textarea
//                   {...props("message")}
//                   rows={3}
//                   placeholder="e.g. weak in Maths, preparing for board exams"
//                 />
//               </Field>
//             </div>
//           </Section>
//         </div>
//       </div>

//       <button
//         type="submit"
//         disabled={sending}
//         className="w-full rounded-full bg-[#D71920] px-6 py-3 text-base font-extrabold text-white shadow-md transition hover:bg-[#b9151c] disabled:cursor-not-allowed disabled:opacity-70 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#FFD000]"
//       >
//         {sending ? "Sending…" : "Send enquiry"}
//       </button>

//       <div role="status" aria-live="polite" className="min-h-5">
//         {status.state === "error" && (
//           <p className="text-center text-sm font-bold text-[#D71920]">{status.message}</p>
//         )}
//       </div>
//     </form>
//   );
// }
