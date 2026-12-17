"use client";

import { useState } from "react";

const classes = [
  "KG (Jr. KG & Sr. KG)",
  "1st to 5th Class",
  "6th to 10th Class",
  "SSC State Board",
  "English Medium",
  "Urdu Medium",
  "Semi-English Medium",
];

function Icon({ name, className = "h-6 w-6" }) {
  const common = {
    className,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
  };

  const paths = {
    phone: (
      <>
        <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.4 19.4 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8 10a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.7 2Z" />
      </>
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
    send: (
      <>
        <path d="m22 2-7 20-4-9-9-4Z" />
        <path d="M22 2 11 13" />
      </>
    ),
    check: (
      <>
        <path d="m5 12 4 4L19 6" />
      </>
    ),
    arrow: (
      <>
        <path d="m9 18 6-6-6-6" />
      </>
    ),
    cap: (
      <>
        <path d="m2 10 10-6 10 6-10 6-10-6Z" />
        <path d="M6 12v5c3.5 3 8.5 3 12 0v-5" />
        <path d="M22 10v6" />
      </>
    ),
    award: (
      <>
        <circle cx="12" cy="8" r="6" />
        <path d="m8.2 13-1.2 9 5-2.5 5 2.5-1.2-9" />
        <path d="m10 8 1.3 1.3L14.5 6" />
      </>
    ),
    users: (
      <>
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8" />
      </>
    ),
  };

  return <svg {...common}>{paths[name] || null}</svg>;
}

function SocialIcon({ type }) {
  if (type === "instagram") {
    return (
      <svg
        viewBox="0 0 24 24"
        className="h-7 w-7"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      >
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <path d="M17.5 6.5h.01" />
      </svg>
    );
  }
  if (type === "youtube") {
    return (
      <svg viewBox="0 0 24 24" className="h-7 w-7" fill="currentColor">
        <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.2 3.6-6.2 3.6Z" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className="h-7 w-7" fill="currentColor">
      <path d="M13.5 21v-8h2.7l.4-3.1h-3.1v-2c0-.9.3-1.5 1.6-1.5h1.7V3.6c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.1H7.3V13h2.8v8h3.4Z" />
    </svg>
  );
}

export default function ScholarPointFooter() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function handleSubscribe(event) {
    event.preventDefault();
    if (!email.trim()) return;
    setSubmitted(true);
  }

  return (
    <footer className="relative isolate overflow-hidden bg-[#061d49] text-white">
      {/* Decorative curved top edge */}
      <div className="pointer-events-none absolute -top-24 left-1/2 -z-10 h-40 w-[115%] -translate-x-1/2 rounded-[50%] border-t-[14px] border-[#ffc400]" />

      <div className="mx-auto max-w-[1500px] px-5 pb-8 pt-14 sm:px-8 lg:px-10 lg:pt-16">
        <div className="grid grid-cols-1 gap-9 sm:grid-cols-2 lg:grid-cols-[1.35fr_0.72fr_1fr_1.12fr_1.05fr] lg:gap-7">
          {/* Brand */}
          <section className="lg:pr-2">
            <a
              href="/"
              className="mb-5 flex items-center gap-3"
              aria-label="Scholar Point home"
            >
              <div className="flex h-[86px] w-[86px] shrink-0 items-center justify-center rounded-full border-[5px] border-white bg-white text-[#061d49] shadow-[0_0_0_3px_#ffc400]">
                <div className="flex flex-col items-center">
                  <Icon name="cap" className="h-9 w-9 text-[#061d49]" />
                  <span className="-mt-1 text-2xl font-black leading-none text-[#eeb900]">
                    ⌁
                  </span>
                </div>
              </div>
              <div className="min-w-0">
                <div className="whitespace-nowrap text-[29px] font-extrabold leading-none tracking-tight sm:text-[31px]">
                  Scholar{" "}
                  <span className="rounded-md bg-[#ffc400] px-1.5 italic text-white">
                    Point
                  </span>
                </div>
                <p className="mt-2 text-[11px] font-semibold sm:text-xs">
                  Quality Education for a Bright Future
                </p>
                <div className="mt-2 h-[3px] w-full -skew-y-2 rounded-full bg-[#ffc400]" />
              </div>
            </a>
            <p className="max-w-md text-[15px] leading-7 text-slate-100 sm:text-base">
              A trusted coaching institute providing quality education from KG
              to 10<sup>th</sup> Class in English, Urdu &amp; Semi-English
              Medium.
            </p>
            <div className="mt-7 grid grid-cols-3 divide-x divide-white/80 text-center">
              <div className="px-2">
                <Icon
                  name="award"
                  className="mx-auto h-10 w-10 text-[#ffc400]"
                />
                <p className="mt-2 text-sm font-bold leading-5">
                  Quality
                  <br />
                  Education
                </p>
              </div>
              <div className="px-2">
                <Icon name="cap" className="mx-auto h-10 w-10 text-[#ffc400]" />
                <p className="mt-2 text-sm font-bold leading-5">
                  Experienced
                  <br />
                  Teachers
                </p>
              </div>
              <div className="px-2">
                <Icon
                  name="users"
                  className="mx-auto h-10 w-10 text-[#ffc400]"
                />
                <p className="mt-2 text-sm font-bold leading-5">
                  Student
                  <br />
                  Support
                </p>
              </div>
            </div>
          </section>

          {/* Quick links */}
          <section className="border-t border-white/30 pt-6 sm:border-t-0 sm:pt-0 lg:border-l lg:border-t-0 lg:pl-6">
            <h2 className="mb-5 inline-flex rounded-full bg-[#ffc400] px-5 py-2 text-lg font-extrabold text-[#061d49]">
              Quick Links
            </h2>
            <ul className="space-y-4">
              {[
                "Home",
                "About Us",
                "Classes",
                "Courses",
                "Gallery",
                "Contact Us",
              ].map((item) => (
                <li key={item}>
                  <a
                    href={
                      item === "Home"
                        ? "/"
                        : `#${item.toLowerCase().replaceAll(" ", "-")}`
                    }
                    className="group flex items-center gap-3 text-[16px] font-semibold text-slate-100 transition hover:text-[#ffc400]"
                  >
                    <Icon
                      name="arrow"
                      className="h-5 w-5 text-[#ffc400] transition group-hover:translate-x-1"
                    />
                    {item}
                  </a>
                </li>
              ))}
            </ul>
          </section>

          {/* Classes */}
          <section className="border-t border-white/30 pt-6 sm:border-t-0 sm:pt-0 lg:border-l lg:border-t-0 lg:pl-6">
            <h2 className="mb-5 inline-flex rounded-full bg-[#ffc400] px-5 py-2 text-lg font-extrabold text-[#061d49]">
              Our Classes
            </h2>
            <ul className="space-y-4">
              {classes.map((item) => (
                <li
                  key={item}
                  className="flex items-center gap-3 text-[15px] font-semibold text-slate-100"
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#ffc400] text-[#061d49]">
                    <Icon name="check" className="h-4 w-4" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </section>

          {/* Contact */}
          <section className="border-t border-white/30 pt-6 sm:border-t-0 sm:pt-0 lg:border-l lg:border-t-0 lg:pl-6">
            <h2 className="mb-5 inline-flex rounded-full bg-[#ffc400] px-5 py-2 text-lg font-extrabold text-[#061d49]">
              Contact Us
            </h2>
            <div className="space-y-5">
              <a
                href="tel:8591307228"
                className="flex items-center gap-3 text-[19px] font-bold leading-6 transition hover:text-[#ffc400]"
              >
                <span className="rounded-lg bg-[#ffc400] p-2.5 text-[#061d49]">
                  <Icon name="phone" />
                </span>
                <span>
                  8591307228
                  <br />
                  9372381936
                </span>
              </a>
              <a
                href="mailto:scholarpoint2015@gmail.com"
                className="flex items-center gap-3 text-sm font-semibold transition hover:text-[#ffc400]"
              >
                <span className="rounded-lg bg-[#ffc400] p-2.5 text-[#061d49]">
                  <Icon name="mail" />
                </span>
                <span className="break-all">scholarpoint2015@gmail.com</span>
              </a>
              <div className="flex items-start gap-3 text-[14px] font-medium leading-[1.55] text-slate-100">
                <span className="mt-1 rounded-lg bg-[#ffc400] p-2.5 text-[#061d49]">
                  <Icon name="pin" />
                </span>
                <span>
                  Sankar Nagar Rahiwashi Sangh,
                  <br />
                  Andheri - Ghatkopar Link Rd,
                  <br />
                  Near Shiv Prabha Society,
                  <br />
                  Badridham Welfare Society,
                  <br />
                  Milind Nagar, Asalpha,
                  <br />
                  Mumbai, Maharashtra 400084.
                </span>
              </div>
            </div>
          </section>

          {/* Newsletter */}
          <section className="border-t border-white/30 pt-6 sm:col-span-2 sm:pt-6 lg:col-span-1 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
            <h2 className="mb-4 inline-flex rounded-full bg-[#ffc400] px-5 py-2 text-lg font-extrabold text-[#061d49]">
              Stay Updated
            </h2>
            <p className="mb-5 text-[15px] leading-6 text-slate-100">
              Subscribe to get updates on new batches, exams and admissions.
            </p>
            <form onSubmit={handleSubscribe} className="space-y-3">
              <label htmlFor="footer-email" className="sr-only">
                Email address
              </label>
              <input
                id="footer-email"
                type="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setSubmitted(false);
                }}
                placeholder="Enter your email address"
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-4 text-sm text-slate-900 outline-none placeholder:text-slate-500 focus:border-[#ffc400] focus:ring-2 focus:ring-[#ffc400]/50"
              />
              <button
                type="submit"
                className="mx-auto flex w-fit items-center gap-3 rounded-xl bg-[#ffc400] px-8 py-3 text-base font-extrabold text-[#061d49] shadow-md transition hover:-translate-y-0.5 hover:bg-yellow-300"
              >
                <Icon name="send" className="h-5 w-5" />
                Subscribe
              </button>
              {submitted && (
                <p
                  role="status"
                  className="text-center text-sm font-semibold text-[#ffc400]"
                >
                  Thank you! Your email has been entered.
                </p>
              )}
            </form>
            <div className="mt-7 border-t border-white/70 pt-4">
              <h3 className="mb-4 text-center text-xl font-bold">Follow Us</h3>
              <div className="flex items-center justify-center gap-7">
                <a
                  href="https://www.instagram.com/"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Instagram"
                  className="rounded-lg bg-white p-2 text-[#061d49] transition hover:bg-[#ffc400]"
                >
                  <SocialIcon type="instagram" />
                </a>
                <a
                  href="https://www.youtube.com/"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="YouTube"
                  className="rounded-lg bg-white p-2 text-[#061d49] transition hover:bg-[#ffc400]"
                >
                  <SocialIcon type="youtube" />
                </a>
                <a
                  href="https://www.facebook.com/"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Facebook"
                  className="rounded-lg bg-white p-2 text-[#061d49] transition hover:bg-[#ffc400]"
                >
                  <SocialIcon type="facebook" />
                </a>
              </div>
            </div>
          </section>
        </div>

        <div className="mt-10 border-t-[5px] border-[#ffc400] pt-5 text-center text-sm text-slate-100 sm:text-base">
          <p>
            <span className="font-bold">© 2026 Scholar Point.</span> All Rights
            Reserved. <span className="mx-2 hidden sm:inline">|</span>
            <span className="block pt-1 sm:inline sm:pt-0">
              Designed for Better Learning.
            </span>
          </p>
        </div>
      </div>

      {/* Bottom white and yellow wave accents */}
      <div
        className="pointer-events-none relative h-7 overflow-hidden"
        aria-hidden="true"
      >
        <div className="absolute -bottom-7 left-[-4%] h-14 w-[108%] rounded-[50%] border-b-[12px] border-white" />
        <div className="absolute -bottom-10 left-[-4%] h-14 w-[108%] rounded-[50%] border-b-[10px] border-[#ffc400]" />
      </div>
    </footer>
  );
}
