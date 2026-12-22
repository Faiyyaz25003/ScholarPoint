"use client";

import { useState } from "react";
import { Poppins } from "next/font/google";
import TopBar from "../../../Components/Landingpage/Layout/TopBar/TopBar";
import Navbar from "../../../Components/Landingpage/Layout/Navbar/Navbar";
import Footer from "../../../Components/Landingpage/Layout/Footer/Footer";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

/* ---------- Config ---------- */
// Web3Forms access keys are meant to be public (they are sent from the browser).
// You can move it to .env.local as NEXT_PUBLIC_WEB3FORMS_KEY if you prefer.
const WEB3FORMS_KEY =
  process.env.NEXT_PUBLIC_WEB3FORMS_KEY ||
  "e40ab269-fe94-435f-997e-26e845e8bd49";
const WEB3FORMS_URL = "https://api.web3forms.com/submit";

const PHONE_1 = "918591307228";
const PHONE_2 = "919372381936";
const EMAIL = "scholarpoint2015@gmail.com";
const ADDRESS =
  "Metro, Shankar Nagar Rahivashi Sangh, Near Asalpha, Subhash Nagar, Ghatkopar West, Mumbai, Maharashtra 400084";
const INSTAGRAM_URL = "https://www.instagram.com/scholarpoint_official/";

const subjects = [
  "Admission Enquiry",
  "Course Details",
  "Fees & Budget",
  "Demo Class",
  "Other",
];

// Field names match the Web3Forms payload (and the email you receive).
const emptyForm = {
  name: "",
  email: "",
  mobile_number_1: "",
  mobile_number_2: "",
  enquiry_type: "",
  message: "",
  budget: "",
  address: "",
};

const inputCls =
  "w-full rounded-xl border border-slate-400 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-[#0a2a5e] focus:ring-2 focus:ring-[#ffc41f] disabled:opacity-60";
const labelCls = "mb-1 block text-sm font-bold text-[#0a2a5e]";

/* ---------- Icons ---------- */
function Icon({ name, className = "h-6 w-6" }) {
  const common = {
    className,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
  };

  const paths = {
    phone: (
      <path d="M22 16.9v3a2 2 0 0 1-2.2 2A19.8 19.8 0 0 1 11.2 19a19.4 19.4 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8 10a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.7 2Z" />
    ),
    mail: (
      <>
        <rect x="2" y="4" width="20" height="16" rx="2" />
        <path d="m22 7-10 6L2 7" />
      </>
    ),
    pin: (
      <>
        <path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z" />
        <circle cx="12" cy="10" r="2.5" />
      </>
    ),
    calendar: (
      <>
        <rect x="3" y="4" width="18" height="17" rx="2" />
        <path d="M16 2v4M8 2v4M3 10h18" />
      </>
    ),
    send: (
      <>
        <path d="m22 2-7 20-4-9-9-4Z" />
        <path d="M22 2 11 13" />
      </>
    ),
    message: (
      <path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8Z" />
    ),
    share: (
      <>
        <circle cx="18" cy="5" r="3" />
        <circle cx="6" cy="12" r="3" />
        <circle cx="18" cy="19" r="3" />
        <path d="m8.7 10.7 6.6-4.4M8.7 13.3l6.6 4.4" />
      </>
    ),
    users: (
      <>
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8" />
      </>
    ),
    building: (
      <>
        <rect x="4" y="2" width="16" height="20" rx="2" />
        <path d="M9 22v-4h6v4M8 6h.01M12 6h.01M16 6h.01M8 10h.01M12 10h.01M16 10h.01M8 14h.01M12 14h.01M16 14h.01" />
      </>
    ),
    arrow: <path d="M7 17 17 7M7 7h10v10" />,
    chevron: <path d="m9 18 6-6-6-6" />,
    qr: (
      <>
        <rect x="3" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" />
        <path d="M14 14h3v3h-3zM20 14v.01M14 20h.01M20 17v3h-3" />
      </>
    ),
    instagram: (
      <>
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <path d="M17.5 6.5h.01" />
      </>
    ),
    facebook: (
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3Z" />
    ),
    youtube: (
      <>
        <path d="M2.5 17a24.1 24.1 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.6 49.6 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.1 24.1 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.6 49.6 0 0 1-16.2 0A2 2 0 0 1 2.5 17" />
        <path d="m10 15 5-3-5-3z" />
      </>
    ),
    spark: (
      <path
        fill="currentColor"
        stroke="none"
        d="m12 2 2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2z"
      />
    ),
    check: <path d="m5 12 5 5 9-10" />,
    alert: (
      <>
        <circle cx="12" cy="12" r="10" />
        <path d="M12 8v4M12 16h.01" />
      </>
    ),
  };

  return <svg {...common}>{paths[name] || paths.message}</svg>;
}

/* ---------- Small components ---------- */
function ContactCard({ title, phone }) {
  const display = `+${phone.slice(0, 2)} ${phone.slice(2)}`;
  return (
    <div className="relative rounded-[28px] border-[5px] border-[#ffc41f] bg-gradient-to-br from-[#073b83] via-[#0a2a5e] to-[#06183e] px-5 pb-5 pt-7 text-white shadow-[0_14px_30px_rgba(7,38,93,.18)]">
      <div className="absolute -top-5 left-1/2 flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full border-2 border-white bg-[#ffc41f] px-6 py-2 text-base font-extrabold text-[#071d49] shadow-md sm:text-lg">
        <Icon name="users" className="h-5 w-5" />
        {title}
      </div>
      <div className="mt-1 grid grid-cols-[48px_1fr] items-center gap-x-4 gap-y-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600">
          <Icon name="phone" />
        </div>
        <a
          href={`tel:+${phone}`}
          className="min-w-0 border-b border-white/50 pb-2 leading-tight hover:text-[#ffdc36]"
        >
          <span className="block text-sm font-semibold">Call</span>
          <strong className="text-xl sm:text-2xl">{display}</strong>
        </a>

        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-500">
          <Icon name="message" />
        </div>
        <a
          href={`https://wa.me/${phone}`}
          target="_blank"
          rel="noreferrer"
          className="min-w-0 border-b border-white/50 pb-2 leading-tight hover:text-[#ffdc36]"
        >
          <span className="block text-sm font-semibold">WhatsApp</span>
          <strong className="text-xl sm:text-2xl">{display}</strong>
        </a>

        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#ffc41f] text-[#071d49]">
          <Icon name="mail" />
        </div>
        <a
          href={`mailto:${EMAIL}`}
          className="min-w-0 leading-tight hover:text-[#ffdc36]"
        >
          <span className="block text-sm font-semibold">Email</span>
          <strong className="break-all text-base sm:text-lg">{EMAIL}</strong>
        </a>
      </div>
    </div>
  );
}

function QRCard({ title, subtitle, data, icon }) {
  const qr = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&margin=8&data=${encodeURIComponent(data)}`;
  return (
    <a
      href={data}
      target="_blank"
      rel="noreferrer"
      className="flex flex-col items-center gap-3 rounded-2xl p-3 text-center transition hover:bg-white/10"
    >
      <div className="rounded-2xl bg-white p-2 shadow-lg">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={qr}
          alt={`${title} QR code`}
          className="h-32 w-32 object-contain sm:h-36 sm:w-36"
        />
      </div>
      <span className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#ffc41f] px-3 py-2 text-sm font-bold text-[#071d49]">
        <Icon name={icon} className="h-5 w-5" />
        {title}
      </span>
      <span className="text-xs font-medium text-white">{subtitle}</span>
    </a>
  );
}

/* ---------- Page ---------- */
export default function Contact() {
  const [form, setForm] = useState(emptyForm);
  const [status, setStatus] = useState({ state: "idle", message: "" });

  const sending = status.state === "sending";

  const update = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const submit = async (event) => {
    event.preventDefault();
    if (sending) return;

    setStatus({ state: "sending", message: "Sending your enquiry…" });

    // Every named field in the form goes to the API automatically.
    const formData = new FormData(event.currentTarget);
    formData.append("access_key", WEB3FORMS_KEY);
    formData.append("from_name", "Scholar Point Website");
    // Email subject line is built from what the visitor selected.
    formData.append(
      "subject",
      `Scholar Point – ${form.enquiry_type || "New Enquiry"}`,
    );

    try {
      const response = await fetch(WEB3FORMS_URL, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: formData,
      });
      const data = await response.json();

      if (response.ok && data.success) {
        setStatus({
          state: "success",
          message:
            "Thank you! Your enquiry has been sent. We will contact you soon.",
        });
        setForm(emptyForm);
      } else {
        setStatus({
          state: "error",
          message:
            data.message || "Could not send your enquiry. Please try again.",
        });
      }
    } catch {
      setStatus({
        state: "error",
        message:
          "Network problem. Please check your connection or call us directly.",
      });
    }
  };

  return (
    <>
    
    <TopBar />
    <Navbar />
    <main
      className={`${poppins.className} min-h-screen overflow-x-hidden bg-white text-[#071d49]`}
    >
      {/* Hero banner */}
      <section className="relative isolate overflow-hidden bg-[#0a2a5e] text-white">
        <div className="absolute -right-20 -top-36 -z-10 h-80 w-80 rounded-full border-[24px] border-[#ffc41f]" />
        <div className="absolute -bottom-32 left-[34%] -z-10 h-64 w-64 rounded-full border-[18px] border-white/10" />
        <div className="relative mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 px-5 py-10 text-center sm:px-8 md:flex-row md:text-left">
          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#ffc41f] text-[#ffc41f]">
              <Icon name="message" className="h-8 w-8" />
            </div>
            <div>
              <p className="text-3xl font-extrabold sm:text-4xl">
                Contact{" "}
                <span className="rounded-md bg-[#ffc41f] px-2 text-[#071d49]">
                  Information
                </span>
              </p>
              <p className="text-sm font-medium text-blue-100 sm:text-base">
                We&apos;re Here to Help You
              </p>
            </div>
          </div>
          <div>
            <h1 className="text-3xl font-extrabold sm:text-5xl">
              Reach Out <span className="text-[#ffc41f]">to Us</span>
            </h1>
            <p className="mt-2 text-sm font-medium text-blue-100 sm:text-base">
              For Admissions&nbsp; | &nbsp;Course Details&nbsp; |
              &nbsp;Enquiries
            </p>
          </div>
        </div>
      </section>

      {/* Intro */}
      <section className="mx-auto grid max-w-7xl items-center gap-8 px-5 py-10 sm:px-8 lg:grid-cols-[.9fr_1.1fr]">
        <div className="relative mx-auto flex h-56 w-full max-w-md items-center justify-center rounded-[42%] bg-[#fff3b7] sm:h-64">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/Home/01_hero_students.png"
            alt="Scholar Point students"
            className="h-full w-full object-contain"
          />
          <Icon
            name="spark"
            className="absolute -left-2 top-4 h-9 w-9 text-[#ffc41f]"
          />
          <Icon
            name="spark"
            className="absolute bottom-3 right-2 h-9 w-9 text-[#ffc41f]"
          />
        </div>
        <div className="border-l-4 border-[#ffc41f] pl-6">
          <h2 className="text-3xl font-extrabold sm:text-4xl">
            Get in Touch with Us!
          </h2>
          <p className="mt-3 max-w-2xl text-lg leading-8 text-slate-700">
            We are always happy to help you with admissions, course details or
            any other queries.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            {["Admissions", "Course guidance", "Student support"].map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-[#fff5ca] px-4 py-2 text-sm font-semibold text-[#0a2a5e]"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Contact cards */}
      <section className="mx-auto grid max-w-7xl gap-10 px-5 pb-12 pt-4 sm:px-8 md:grid-cols-2">
        <ContactCard title="Contact Details 1" phone={PHONE_1} />
        <ContactCard title="Contact Details 2" phone={PHONE_2} />
      </section>

      {/* Address + form */}
      <section className="mx-auto grid max-w-7xl items-start gap-8 px-5 pb-14 sm:px-8 lg:grid-cols-[.82fr_1.18fr]">
        <div className="space-y-5">
          <div className="overflow-hidden rounded-[26px] border border-[#0a2a5e]/20 bg-white shadow-md">
            <div className="flex items-center gap-3 bg-[#ffc41f] px-5 py-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#0a2a5e] text-white">
                <Icon name="pin" />
              </span>
              <h2 className="text-xl font-extrabold">Our Address</h2>
            </div>
            <div className="flex gap-4 p-5">
              <Icon
                name="building"
                className="h-8 w-8 shrink-0 text-[#0a2a5e]"
              />
              <p className="text-base leading-7 text-slate-700">{ADDRESS}</p>
            </div>
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ADDRESS)}`}
              target="_blank"
              rel="noreferrer"
              className="m-4 mt-0 inline-flex items-center gap-2 rounded-full bg-[#0a2a5e] px-5 py-2 text-sm font-bold text-white transition hover:bg-blue-800"
            >
              Get Directions <Icon name="arrow" className="h-4 w-4" />
            </a>
          </div>

          <div className="overflow-hidden rounded-[26px] border border-[#0a2a5e]/20 bg-white shadow-md">
            <div className="flex items-center justify-between bg-[#0a2a5e] px-5 py-3 text-white">
              <div className="flex items-center gap-3">
                <Icon name="calendar" className="h-7 w-7 text-[#ffc41f]" />
                <h2 className="text-xl font-extrabold">Working Hours</h2>
              </div>
            </div>
            <div className="space-y-3 p-4">
              {[
                ["Monday", "9:00 AM – 7:00 PM"],
                ["Tuesday", "9:00 AM – 7:00 PM"],
                ["Wednesday", "9:00 AM – 7:00 PM"],
                ["Thursday", "9:00 AM – 7:00 PM"],
                ["Friday", "9:00 AM – 7:00 PM"],
                ["Saturday", "9:00 AM – 7:00 PM"],
                ["Sunday", "11:00 AM – 1:00 PM"],
               
              ].map(([days, hours]) => (
                <div
                  key={days}
                  className="flex items-center gap-4 rounded-2xl bg-[#fff5ce] p-4"
                >
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#ffc41f]">
                    <Icon name="calendar" />
                  </span>
                  <div>
                    <p className="font-bold text-[#0a2a5e]">{days}</p>
                    <p className="font-medium text-slate-700">{hours}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[26px] border-4 border-[#ffc41f] bg-gradient-to-br from-[#073b83] to-[#06183e] p-5 text-white shadow-md">
            <div className="mb-4 flex items-center gap-3">
              <Icon name="share" className="h-9 w-9 text-[#ffc41f]" />
              <h2 className="text-2xl font-extrabold">
                Follow Us on Social Media
              </h2>
            </div>
            <div className="grid grid-cols-3 divide-x divide-white/50 border-t border-white/40 pt-4 text-center">
              {[
                ["instagram", "Instagram", INSTAGRAM_URL],
                ["facebook", "Facebook", "https://www.facebook.com/"],
                ["youtube", "YouTube", "https://www.youtube.com/"],
              ].map(([icon, label, href]) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  className="flex flex-col items-center gap-1 px-2 transition hover:text-[#ffc41f]"
                >
                  <Icon name={icon} className="h-8 w-8" />
                  <span className="text-sm font-semibold">{label}</span>
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Enquiry form */}
        <div className="rounded-[30px] border-[5px] border-[#ffc41f] bg-gradient-to-br from-[#073b83] to-[#06183e] p-3 shadow-[0_16px_38px_rgba(9,38,93,.2)] sm:p-5">
          <div className="relative -mt-1 mb-4 flex justify-center">
            <div className="inline-flex items-center gap-3 rounded-full border-2 border-white bg-[#ffc41f] px-5 py-3 text-[#071d49] shadow-lg sm:px-8">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#0a2a5e] text-white">
                <Icon name="message" />
              </span>
              <h2 className="text-xl font-extrabold sm:text-2xl">
                Enquiry / Contact Form
              </h2>
            </div>
          </div>
          <p className="mb-5 text-center text-sm font-medium text-white">
            Have a Query? Send us a Message. We&apos;ll Get Back to You Soon!
          </p>

          <form
            onSubmit={submit}
            className="space-y-4 rounded-[22px] bg-white p-4 sm:p-6"
          >
            {/* Spam trap for Web3Forms: bots tick it, people never see it */}
            <input
              type="checkbox"
              name="botcheck"
              className="hidden"
              tabIndex={-1}
              autoComplete="off"
            />

            <div>
              <label htmlFor="name" className={labelCls}>
                Name <span className="text-red-600">*</span>
              </label>
              <input
                id="name"
                name="name"
                value={form.name}
                onChange={update}
                required
                disabled={sending}
                placeholder="Enter your full name"
                autoComplete="name"
                className={inputCls}
              />
            </div>

            <div>
              <label htmlFor="email" className={labelCls}>
                Email <span className="text-red-600">*</span>
              </label>
              <input
                id="email"
                type="email"
                name="email"
                value={form.email}
                onChange={update}
                required
                disabled={sending}
                placeholder="Enter your email address"
                autoComplete="email"
                className={inputCls}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="mobile_number_1" className={labelCls}>
                  Mobile Number 1 <span className="text-red-600">*</span>
                </label>
                <input
                  id="mobile_number_1"
                  type="tel"
                  name="mobile_number_1"
                  value={form.mobile_number_1}
                  onChange={update}
                  required
                  disabled={sending}
                  pattern="[0-9+\s\-]{10,16}"
                  title="Enter a valid mobile number"
                  placeholder="Enter mobile number"
                  autoComplete="tel"
                  className={inputCls}
                />
              </div>
              <div>
                <label htmlFor="mobile_number_2" className={labelCls}>
                  Mobile Number 2
                </label>
                <input
                  id="mobile_number_2"
                  type="tel"
                  name="mobile_number_2"
                  value={form.mobile_number_2}
                  onChange={update}
                  disabled={sending}
                  pattern="[0-9+\s\-]{10,16}"
                  title="Enter a valid mobile number"
                  placeholder="Enter mobile number"
                  className={inputCls}
                />
              </div>
            </div>

            <div>
              <label htmlFor="enquiry_type" className={labelCls}>
                Subject <span className="text-red-600">*</span>
              </label>
              <select
                id="enquiry_type"
                name="enquiry_type"
                value={form.enquiry_type}
                onChange={update}
                required
                disabled={sending}
                className={inputCls}
              >
                <option value="">Select a subject</option>
                {subjects.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="message" className={labelCls}>
                Message <span className="text-red-600">*</span>
              </label>
              <textarea
                id="message"
                name="message"
                value={form.message}
                onChange={update}
                required
                disabled={sending}
                rows={4}
                placeholder="Type your message here..."
                className={`${inputCls} resize-y`}
              />
            </div>

            <div>
              <label htmlFor="budget" className={labelCls}>
                Budget
              </label>
              <input
                id="budget"
                name="budget"
                value={form.budget}
                onChange={update}
                disabled={sending}
                placeholder="Enter your budget (e.g. ₹10,000)"
                className={inputCls}
              />
            </div>

            <div>
              <label htmlFor="address" className={labelCls}>
                Address <span className="text-red-600">*</span>
              </label>
              <textarea
                id="address"
                name="address"
                value={form.address}
                onChange={update}
                required
                disabled={sending}
                rows={3}
                placeholder="Enter your full address"
                autoComplete="street-address"
                className={`${inputCls} resize-y`}
              />
            </div>

            <button
              type="submit"
              disabled={sending}
              className="mx-auto flex w-full max-w-xs items-center justify-center gap-3 rounded-full bg-[#ffc41f] px-7 py-4 text-lg font-extrabold text-[#071d49] shadow-md transition hover:bg-[#ffda32] disabled:cursor-not-allowed disabled:opacity-70"
            >
              <Icon name="send" />
              {sending ? "Sending…" : "Submit Enquiry"}
            </button>

            <div role="status" aria-live="polite" className="min-h-6">
              {status.state !== "idle" && (
                <p
                  className={`flex items-start justify-center gap-2 text-center text-sm font-semibold ${
                    status.state === "success"
                      ? "text-green-700"
                      : status.state === "error"
                        ? "text-red-600"
                        : "text-slate-600"
                  }`}
                >
                  {status.state === "success" && (
                    <Icon name="check" className="mt-0.5 h-4 w-4 shrink-0" />
                  )}
                  {status.state === "error" && (
                    <Icon name="alert" className="mt-0.5 h-4 w-4 shrink-0" />
                  )}
                  {status.message}
                </p>
              )}
            </div>
          </form>
        </div>
      </section>

      {/* QR panel */}
      <section className="mx-auto max-w-7xl px-5 pb-16 pt-6 sm:px-8">
        <div className="rounded-[32px] border-[5px] border-[#ffc41f] bg-gradient-to-br from-[#073b83] to-[#06183e] px-4 pb-8 text-white shadow-lg sm:px-8">
          <div className="mx-auto -mt-6 mb-3 flex w-fit items-center gap-3 rounded-full border-2 border-white bg-[#ffc41f] px-6 py-3 text-center text-xl font-extrabold text-[#071d49] shadow-lg sm:text-3xl">
            <Icon name="qr" className="h-7 w-7" />
            Scan &amp; Connect With Us
          </div>
          <p className="mb-7 text-center text-base font-medium text-blue-100 sm:text-lg">
            Scan the QR code to connect instantly
          </p>
          <div className="grid gap-6 sm:grid-cols-3 sm:divide-x sm:divide-white/40">
            <QRCard
              title="WhatsApp"
              subtitle="8591307228"
              data={`https://wa.me/${PHONE_1}`}
              icon="message"
            />
            <QRCard
              title="WhatsApp"
              subtitle="9372381936"
              data={`https://wa.me/${PHONE_2}`}
              icon="message"
            />
            <QRCard
              title="Instagram"
              subtitle="@scholarpoint_official"
              data={INSTAGRAM_URL}
              icon="instagram"
            />
          </div>
        </div>
      </section>
    </main>
    <Footer />
    </> 
  );
}
