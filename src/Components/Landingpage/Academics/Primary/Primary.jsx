import Image from "next/image";
import { Poppins } from "next/font/google";

const poppins = Poppins({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"] });

export const metadata = {
  title: "Primary Classes (Class 1 to 4) | Admissions Open",
  description:
    "Concept clarity, regular practice and personal attention for Class 1 to 4 — a strong academic foundation for higher classes.",
};

const P = "/Academics/Primary/";
const WHATSAPP_NUMBER = "91XXXXXXXXXX"; // country code + number, bina + ya spaces ke
const WHATSAPP_TEXT = "Hello ScholarPoint, I would like to enquire about Primary Classes (Class 1 to 4) admission.";
const ENQUIRY_LINK = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(WHATSAPP_TEXT)}`;

const highlights = ["Build Strong Basics", "Improve Learning Skills", "Develop Confidence", "Caring Teachers"];

const goals = [
  ["📖", "Concept Clarity"],
  ["📈", "Regular Practice"],
  ["👨‍👩‍👧", "Personal Attention"],
  ["⭐", "Overall Development"],
];

const subjects = [
  ["EnglishIcon.webp", "English", "Reading, Writing & Grammar"],
  ["UrduIcon.webp", "Urdu", "Reading, Writing & Vocabulary"],
  ["MathematicsIcon.webp", "Mathematics", "Numbers, Calculations & Problem Solving"],
  ["General.webp", "General Science", "Our World, Living & Non-Living Things"],
  ["SocialStudiesIcon.webp", "Social Studies", "Environment, Community & Society"],
  ["WritingPracticeIcon.webp", "Writing Practice", "Handwriting & Neat Writing"],
  ["ArtAndCraft.webp", "Art & Craft", "Creativity & Expression"],
  ["Nature.webp", "General Awareness", "Daily Life, Good Habits & Values"],
];

const includes = [
  "Concept-based Teaching",
  "Reading & Comprehension",
  "Writing & Grammar Practice",
  "Maths Practice & Worksheets",
  "Chapter-wise Revision",
  "Activity-based Learning",
  "Regular Tests & Progress Checks",
];

const steps = [
  ["Concept.webp", "Explain Clearly"],
  ["Personal.webp", "Practice Regularly"],
  ["Learn.webp", "Learn with Examples"],
  ["Activity.webp", "Activity-Based Learning"],
  ["Overall.webp", "Build Step by Step"],
];

const facilities = [
  ["ReferenceBooksIcon.webp", "Digest / Reference Books"],
  ["ExtraPractice.webp", "Extra Time for Practice & Revision"],
  ["Personal.webp", "Experienced & Caring Teachers"],
  ["SafeLearningIcon.png", "Safe & Comfortable Learning Space"],
  ["SmallBatchIcon.webp", "Small Batch Size for Better Focus"],
  ["RegularAssessmentIcon.png", "Regular Assessment & Feedback"],
];

const activities = [
  ["ActivityWriting.png", "Writing Practice", "Neat & Correct Writing"],
  ["ActivityHand.png", "Hands-on Learning", "Concepts Made Simple"],
  ["ActivityArtCraft.png", "Art & Craft", "Creativity & Expression"],
];

/* ---------- small building blocks ---------- */

function Icon({ file, size = 56 }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={P + file}
      alt=""
      className="mx-auto object-contain"
      style={{ width: size, height: size }}
    />
  );
}

function Check({ tone = "yellow" }) {
  const bg = tone === "red" ? "bg-[#D71920] text-white" : "bg-[#FFD000] text-[#071F50]";
  return (
    <span aria-hidden="true" className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs font-black ${bg}`}>
      ✓
    </span>
  );
}

/* Navy ribbon heading with yellow line running through it */
function Heading({ children }) {
  return (
    <div className="sp-in relative mb-8 flex justify-center">
      <span aria-hidden="true" className="absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 rounded-full bg-[#FFD000]" />
      <h2 className="relative w-fit max-w-full -skew-x-6 rounded-xl border-b-4 border-[#FFD000] bg-[#071F50] px-8 py-2.5 text-center text-xl font-extrabold italic text-white shadow-[0_6px_0_rgba(7,31,80,0.12)] md:text-2xl">
        {children}
      </h2>
    </div>
  );
}

const Accent = ({ children }) => <span className="text-[#FFD000]">{children}</span>;

const card =
  "transition duration-300 hover:-translate-y-1 hover:shadow-lg motion-reduce:transform-none rounded-2xl border-2 border-[#ffe28a] bg-gradient-to-b from-white to-[#fff8dc] p-3 text-center shadow-[0_3px_0_#ffe28a]";
const wrap = "mx-auto max-w-6xl px-4 sm:px-6";

/* ---------- page ---------- */

export default function PrimaryClassesPage() {
  return (
    <main className={`${poppins.className} overflow-hidden bg-[#fffdf5] text-[#071F50] antialiased`}>
      <style>{`
        html { scroll-behavior: smooth; }
        @media (prefers-reduced-motion: no-preference) {
          @keyframes sp-up { from { opacity: 0; transform: translateY(24px); } to { opacity: 1; transform: none; } }
          @supports (animation-timeline: view()) {
            .sp-in { animation: sp-up linear both; animation-timeline: view(); animation-range: entry 0% entry 45%; }
          }
        }
      `}</style>

      {/* HERO */}
      <section className="relative isolate overflow-hidden bg-white">
        <svg aria-hidden="true" viewBox="0 0 160 160" className="absolute left-0 top-0 z-0 h-32 w-32 text-[#FFD000] sm:h-44 sm:w-44">
          <path d="M0 0 H120 C65 18 25 70 0 150 Z" fill="currentColor" />
        </svg>

        <div className="relative mx-auto max-w-6xl lg:h-[440px]">
          {/* Photo */}
          <div className="relative h-64 sm:h-80 lg:absolute lg:inset-y-2 lg:right-[9%] lg:h-auto lg:w-[54%] lg:[-webkit-mask-image:linear-gradient(to_right,transparent,#000_22%,#000_86%,transparent)] lg:[mask-image:linear-gradient(to_right,transparent,#000_22%,#000_86%,transparent)]">
            <Image
              src={P + "PrimaryHeroSection.webp"}
              alt="Primary school students at Scholar Point"
              fill
              quality={100}
              priority
              sizes="(min-width:1024px) 60vw, 100vw"
              className="object-cover object-top"
            />
          </div>

          {/* Title block */}
          <div className="relative z-10 -mt-14 px-4 text-center sm:px-6 lg:absolute lg:left-4 lg:top-8 lg:mt-0 lg:w-[33%] lg:px-0">
            <div className="relative mx-auto max-w-[16rem] rounded-[2rem] bg-[#071F50] px-4 pb-8 pt-3 text-white shadow-xl lg:max-w-none">
              <span aria-hidden="true" className="absolute -inset-1.5 -z-10 rounded-[2.3rem] border-l-4 border-t-4 border-[#FFD000]" />
              <svg aria-hidden="true" viewBox="0 0 64 48" className="mx-auto h-8 w-10 text-[#FFD000]" fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round">
                <path d="M32 4 L50 11 L32 18 L14 11 Z" fill="#071F50" />
                <path d="M20 15 V22 M44 15 V22" />
                <path d="M6 44 V26 C16 24 26 26 32 31 C38 26 48 24 58 26 V44 C48 42 38 43 32 47 C26 43 16 42 6 44 Z" />
                <path d="M32 31 V46" />
              </svg>
              <h1 className="text-3xl font-extrabold italic leading-[0.95] tracking-tight sm:text-4xl">
                Primary
                <span className="block text-[#FFD000]">Classes</span>
              </h1>
              <p className="absolute -bottom-4 left-1/2 w-max -translate-x-1/2 -rotate-3 rounded-full border-[3px] border-white bg-gradient-to-b from-[#ee2b32] to-[#b9151c] px-5 py-0.5 text-lg font-extrabold italic shadow-lg sm:text-xl">
                Class 1 to 4
              </p>
            </div>
            <p className="mt-7 text-sm font-bold italic leading-tight text-[#071F50] sm:text-base">
              A Strong Academic Foundation
              <span className="block">for Higher Classes</span>
            </p>
          </div>

          {/* Highlight pills */}
          <ul className="relative z-10 mt-5 grid grid-cols-2 gap-2 px-4 sm:px-6 lg:absolute lg:right-0 lg:top-8 lg:mt-0 lg:flex lg:w-52 lg:flex-col lg:gap-2.5 lg:px-0">
            {highlights.map((h) => (
              <li key={h} className="flex items-center gap-2 rounded-full bg-white py-1 pl-1 pr-3 text-xs font-bold shadow-md ring-1 ring-black/5 lg:text-sm">
                <span aria-hidden="true" className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#D71920] text-xs font-black text-white">✓</span>
                {h}
              </li>
            ))}
          </ul>
        </div>

        {/* Navy wave with yellow stripe, flows into the goals strip */}
        <svg aria-hidden="true" viewBox="0 0 1200 80" preserveAspectRatio="none" className="pointer-events-none relative z-10 -mb-px mt-4 block h-12 w-full sm:h-16 lg:-mt-14">
          <path d="M0 50 C250 8 450 72 700 40 S1050 -2 1200 30 V80 H0 Z" fill="#071F50" />
          <path d="M0 38 C250 -4 450 60 700 28 S1050 -14 1200 18" fill="none" stroke="#FFD000" strokeWidth="5" />
        </svg>
      </section>

      {/* GOALS STRIP */}
      <section aria-label="Key benefits" className="border-b-4 border-[#FFD000] bg-[#071F50] pb-5 pt-1 text-white">
        <ul className={`${wrap} grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-0`}>
          {goals.map(([icon, label]) => (
            <li key={label} className="flex items-center justify-center gap-3 lg:border-r lg:border-white/25 lg:last:border-0">
              <span aria-hidden="true" className="text-3xl">{icon}</span>
              <span className="text-sm font-semibold leading-tight">{label}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* SUBJECTS + INCLUDES */}
      <section className={`${wrap} grid gap-10 py-14 lg:grid-cols-[1.4fr_1fr] lg:gap-0`}>
        <div className="lg:pr-8">
          <Heading>What Will Your Child <Accent>Learn?</Accent></Heading>
          <ul className="sp-in grid grid-cols-2 gap-3 sm:grid-cols-4">
            {subjects.map(([icon, name, note]) => (
              <li key={name} className={`${card} flex flex-col items-center`}>
                <Icon file={icon} />
                <h3 className="mt-2 text-sm font-bold leading-tight">{name}</h3>
                <p className="mt-0.5 text-[11px] leading-tight text-[#071F50]/75">({note})</p>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:border-l-2 lg:border-[#FFD000] lg:pl-8">
          <Heading>Our Teaching <Accent>Approach</Accent></Heading>
          <div className="sp-in rounded-2xl border-2 border-[#ffe28a] bg-gradient-to-b from-white to-[#fff8dc] px-5 py-2 shadow-[0_3px_0_#ffe28a]">
            <ul>
              {includes.map((item) => (
                <li key={item} className="flex items-center gap-3 border-b border-dashed border-[#FFD000]/60 py-2.5 text-sm font-semibold last:border-0">
                  <Check />
                  {item}
                </li>
              ))}
            </ul>
            <Icon file="ReferenceBooksIcon.webp" size={56} />
          </div>
        </div>
      </section>

      {/* TEACHING APPROACH */}
      <section className={`${wrap} pb-14`}>
        <Heading>Our <Accent>Classes</Accent> Include</Heading>
        <ol className="sp-in grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-5">
          {steps.map(([icon, label], i) => (
            <li
              key={label}
              className="relative flex aspect-square flex-col items-center justify-center rounded-full border-2 border-[#FFD000] bg-white p-3 text-center shadow-[0_3px_0_#ffe28a]"
            >
              <Icon file={icon} size={44} />
              <span className="mt-2 text-xs font-bold leading-tight">{label}</span>
              {i < steps.length - 1 && (
                <span aria-hidden="true" className="absolute -right-5 top-1/2 hidden -translate-y-1/2 text-2xl font-black text-[#FFD000] lg:block">
                  ›
                </span>
              )}
            </li>
          ))}
        </ol>
      </section>

      {/* FACILITIES */}
      <section className="bg-[#fff6d6] py-12">
        <div className={wrap}>
          <Heading>Our <Accent>Facilities</Accent></Heading>
          <ul className="sp-in grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {facilities.map(([icon, label]) => (
              <li key={label} className={`${card} flex flex-col items-center`}>
                <Icon file={icon} />
                <p className="mt-2 text-xs font-bold leading-tight sm:text-sm">{label}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ACTIVITIES */}
      <section className={`${wrap} py-12`}>
        <Heading>Learning <Accent>Activities</Accent></Heading>
        <ul className="sp-in mx-auto grid max-w-sm gap-5 sm:max-w-none sm:grid-cols-3">
          {activities.map(([img, title, note]) => (
            <li key={title} className="group">
              <div className="relative aspect-[4/3] overflow-hidden rounded-2xl shadow-md">
                <Image
                  src={P + img}
                  alt={title}
                  fill
                  quality={100}
                  sizes="(min-width:640px) 33vw, 100vw"
                  className="object-cover transition duration-500 group-hover:scale-105 motion-reduce:transform-none"
                />
              </div>
              <div className="relative mx-3 -mt-6 rounded-2xl border-b-4 border-[#FFD000] bg-[#071F50] p-3 text-center text-white shadow-lg">
                <h3 className="text-sm font-bold">{title}</h3>
                <p className="text-xs text-white/80">({note})</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* ADMISSION */}
      <section
        id="admission"
        aria-labelledby="admission-title"
        className="sp-in relative mx-3 mb-6 overflow-hidden rounded-3xl border-b-8 border-[#FFD000] bg-[#071F50] px-5 py-8 text-white shadow-xl sm:mx-6 sm:py-10 lg:mx-auto lg:max-w-6xl"
      >
        <div aria-hidden="true" className="absolute -left-16 -top-20 h-48 w-48 rounded-full border-[12px] border-white/10" />
        <div aria-hidden="true" className="absolute -bottom-16 -right-12 h-44 w-44 rounded-full border-[10px] border-[#FFD000]/20" />

        <div className="relative mx-auto flex max-w-5xl flex-col items-center justify-between gap-6 text-center lg:flex-row lg:text-left">
          <div className="flex flex-col items-center gap-4 sm:flex-row">
            <div aria-hidden="true" className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-[#D71920] text-3xl shadow-lg">
              📣
            </div>
            <div>
              <h2 id="admission-title" className="text-3xl font-extrabold italic leading-tight sm:text-4xl">
                Admissions <span className="text-[#FFD000]">Open</span>
              </h2>
              <p className="mt-1 text-sm font-medium text-white/80">
                Limited seats available. Visit us or contact the school office for details.
              </p>
            </div>
          </div>

          <p className="shrink-0 -rotate-1 rounded-full border-4 border-white bg-[#FFD000] px-8 py-2 text-2xl font-extrabold italic text-[#071F50] shadow-lg">
            Class 1 to 4
          </p>

          <a
            href={ENQUIRY_LINK}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Enquire for admission on WhatsApp"
            className="group inline-flex shrink-0 items-center gap-3 rounded-2xl bg-[#D71920] px-6 py-3 text-left text-base font-extrabold leading-tight text-white shadow-lg transition hover:scale-105 hover:bg-[#b9151c] focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-[#FFD000] motion-reduce:transition-none"
          >
            <span>
              Enquire Today
              <span className="block">for Admission</span>
            </span>
            <span aria-hidden="true" className="text-2xl transition-transform group-hover:translate-x-1.5 motion-reduce:transition-none">
              →
            </span>
          </a>
        </div>
      </section>
    </main>
  );
}

// "use client";

// import React from "react";

// const BASE = "/Academics/Primary/";

// const subjects = [
//   {
//     name: "English",
//     detail: "Reading, Writing & Grammar",
//     image: "EnglishIcon.webp",
//   },
//   {
//     name: "Urdu",
//     detail: "Reading, Writing & Vocabulary",
//     image: "UrduIcon.webp",
//   },
//   {
//     name: "Mathematics",
//     detail: "Numbers, Calculations & Problem Solving",
//     image: "MathematicsIcon.webp",
//   },
//   {
//     name: "General Science",
//     detail: "Our World, Living & Non-Living Things",
//     image: "General.webp",
//   },
//   {
//     name: "Social Studies",
//     detail: "Environment, Community & Society",
//     image: "SocialStudiesIcon.webp",
//   },
//   {
//     name: "Writing Practice",
//     detail: "Handwriting & Neat Writing",
//     image: "WritingPracticeIcon.webp",
//   },
//   {
//     name: "Art & Craft",
//     detail: "Creativity & Expression",
//     image: "ArtAndCraft.webp",
//   },
//   {
//     name: "General Awareness",
//     detail: "Daily Life, Good Habits & Values",
//     image: "Nature.webp",
//   },
// ];

// const classesInclude = [
//   "Concept-based teaching",
//   "Reading & comprehension",
//   "Writing & grammar practice",
//   "Maths practice & worksheets",
//   "Chapter-wise revision",
//   "Activity-based learning",
//   "Regular tests & progress checks",
// ];

// const approach = [
//   { title: "Explain Clearly", image: "Concept.webp" },
//   { title: "Practice Regularly", image: "Personal.webp" },
//   { title: "Learn with Examples", image: "Learn.webp" },
//   { title: "Activity-Based Learning", image: "Activity.webp" },
//   { title: "Build Step by Step", image: "Overall.webp" },
// ];

// const facilities = [
//   { title: "Digest / Reference Books", image: "ReferenceBooksIcon.webp" },
//   { title: "Extra Time for Practice & Revision", image: "ExtraPractice.webp" },
//   { title: "Experienced & Caring Teachers", image: "Personal.webp" },
//   { title: "Safe & Comfortable Learning Space", image: "SafeLearningIcon.png" },
//   { title: "Small Batch Size for Better Focus", image: "SmallBatchIcon.webp" },
//   {
//     title: "Regular Assessment & Feedback",
//     image: "RegularAssessmentIcon.png",
//   },
// ];

// const activities = [
//   {
//     title: "Writing Practice",
//     detail: "Neat & Correct Writing",
//     image: "ActivityWriting.png",
//   },
//   {
//     title: "Hands-on Learning",
//     detail: "Concepts Made Simple",
//     image: "ActivityHand.png",
//   },
//   {
//     title: "Art & Craft",
//     detail: "Creativity & Expression",
//     image: "ActivityArtCraft.png",
//   },
// ];

// function SectionTitle({ children }) {
//   return (
//     <div className="mb-6 flex items-center justify-center gap-3 sm:mb-8">
//       <span className="hidden h-[3px] flex-1 rounded-full bg-yellow-400 md:block" />
//       <h2 className="rounded-full bg-[#071d50] px-5 py-2 text-center text-lg font-black italic tracking-tight text-white shadow-md sm:px-6 sm:py-2.5 sm:text-xl lg:text-2xl">
//         {children}
//       </h2>
//       <span className="hidden h-[3px] flex-1 rounded-full bg-yellow-400 md:block" />
//     </div>
//   );
// }

// function Tick({ children }) {
//   return (
//     <li className="flex items-start gap-3 border-b border-yellow-100 py-2 last:border-0">
//       <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-yellow-400 text-xs font-black text-[#071d50] sm:h-6 sm:w-6 sm:text-sm">
//         ✓
//       </span>
//       <span className="text-sm font-semibold leading-snug text-slate-800 sm:text-base">
//         {children}
//       </span>
//     </li>
//   );
// }

// export default function PrimaryClassesPage() {
//   return (
//     <main className="min-h-screen overflow-hidden bg-white font-sans text-[#071d50]">
//       {/* Hero */}
//       <section className="relative isolate overflow-hidden bg-gradient-to-br from-white via-[#fffdf5] to-yellow-50">
//         <div className="absolute -left-16 -top-16 h-40 w-40 rounded-full border-[14px] border-yellow-400/80 sm:-left-20 sm:-top-20 sm:h-52 sm:w-52 sm:border-[18px]" />
//         <div className="absolute -right-16 -top-8 h-44 w-44 rounded-full bg-[#071d50] sm:-right-20 sm:h-56 sm:w-56" />
//         <div className="relative mx-auto grid max-w-6xl items-center gap-8 px-4 pb-12 pt-8 sm:px-6 sm:pt-10 lg:grid-cols-2 lg:gap-10 lg:px-8 lg:py-12">
//           <div className="z-10 text-center lg:text-left">
//             <div className="block">
//               <div className="inline-block rounded-3xl border-[5px] border-yellow-400 bg-[#071d50] px-6 py-3 text-left shadow-lg sm:border-[6px] sm:px-8 sm:py-4">
//                 <p className="text-3xl font-black italic leading-none text-white sm:text-4xl lg:text-5xl">
//                   Primary
//                 </p>
//                 <p className="mt-1 text-3xl font-black italic leading-none text-yellow-400 sm:text-4xl lg:text-5xl">
//                   Classes
//                 </p>
//               </div>
//             </div>
//             <div className="mt-3 inline-block -rotate-2 rounded-full bg-red-600 px-6 py-1.5 text-lg font-black italic text-white shadow-md sm:text-xl lg:text-2xl">
//               Class 1 to 4
//             </div>
//             <p className="mx-auto mt-4 max-w-md text-base font-bold italic leading-snug text-[#071d50] sm:text-lg lg:mx-0 lg:text-xl">
//               A Strong Academic Foundation for Higher Classes
//             </p>
//             <div className="mt-5 flex flex-wrap justify-center gap-2 text-xs font-extrabold sm:text-sm lg:justify-start">
//               {[
//                 "✓ Build Strong Basics",
//                 "✓ Improve Learning Skills",
//                 "✓ Develop Confidence",
//               ].map((item) => (
//                 <span
//                   key={item}
//                   className="rounded-full bg-white px-3 py-1.5 shadow-md sm:px-4"
//                 >
//                   {item}
//                 </span>
//               ))}
//             </div>
//             <a
//               href="#admission"
//               className="mt-6 inline-flex items-center rounded-full bg-red-600 px-6 py-3 text-base font-black text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-red-700 sm:px-7 sm:text-lg"
//             >
//               Enquire for Admission <span className="ml-2 text-xl">➜</span>
//             </a>
//           </div>
//           <div className="relative mx-auto w-full max-w-xl pb-5 lg:max-w-none">
//             <div className="absolute -inset-2 rotate-2 rounded-[2rem] bg-yellow-400 sm:-inset-3" />
//             <img
//               src={`${BASE}PrimaryHeroSection.webp`}
//               alt="Primary school students at Scholar Point"
//               className="relative h-[230px] w-full rounded-[1.75rem] object-cover shadow-xl sm:h-[300px] lg:h-[360px]"
//             />
//             <div className="absolute bottom-0 left-4 right-4 grid grid-cols-3 gap-1 rounded-xl bg-[#071d50] p-2 text-center text-[10px] font-bold text-white shadow-lg sm:left-5 sm:right-5 sm:p-2.5 sm:text-xs">
//               <span>📘 Concept Clarity</span>
//               <span>📈 Regular Practice</span>
//               <span>⭐ Personal Attention</span>
//             </div>
//           </div>
//         </div>
//       </section>

//       {/* Feature strip */}
//       <section className="bg-[#071d50] px-4 py-4 text-white sm:py-5">
//         <div className="mx-auto grid max-w-6xl grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
//           {[
//             ["📖", "Concept Clarity"],
//             ["📈", "Regular Practice"],
//             ["👨‍👩‍👧", "Personal Attention"],
//             ["⭐", "Overall Development"],
//           ].map(([icon, title]) => (
//             <div
//               key={title}
//               className="flex items-center justify-center gap-2 border-white/20 text-center sm:border-r sm:last:border-0"
//             >
//               <span className="text-2xl text-yellow-400">{icon}</span>
//               <span className="text-sm font-extrabold leading-tight sm:text-base">
//                 {title}
//               </span>
//             </div>
//           ))}
//         </div>
//       </section>

//       {/* Subjects and classes include */}
//       <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
//         <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-8">
//           <div>
//             <SectionTitle>What Will Your Child Learn?</SectionTitle>
//             <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
//               {subjects.map((subject) => (
//                 <div
//                   key={subject.name}
//                   className="rounded-xl border-2 border-yellow-200 bg-gradient-to-b from-white to-yellow-50 p-2.5 text-center shadow-sm transition hover:-translate-y-0.5 hover:border-yellow-400 hover:shadow-md sm:p-3"
//                 >
//                   <div className="flex h-14 items-center justify-center sm:h-16">
//                     <img
//                       src={BASE + subject.image}
//                       alt=""
//                       className="max-h-12 max-w-full object-contain sm:max-h-14"
//                     />
//                   </div>
//                   <h3 className="mt-1.5 text-sm font-black leading-tight sm:text-[15px]">
//                     {subject.name}
//                   </h3>
//                   <p className="mt-1 text-[11px] font-medium leading-snug text-slate-600 sm:text-xs">
//                     {subject.detail}
//                   </p>
//                 </div>
//               ))}
//             </div>
//           </div>
//           <div>
//             <SectionTitle>Our Classes Include</SectionTitle>
//             <div className="rounded-3xl border-2 border-yellow-300 bg-gradient-to-br from-white to-yellow-50 p-4 shadow-md sm:p-5">
//               <ul>
//                 {classesInclude.map((item) => (
//                   <Tick key={item}>{item}</Tick>
//                 ))}
//               </ul>
//               <img
//                 src={BASE + "ReferenceBooksIcon.webp"}
//                 alt="Books"
//                 className="mx-auto mt-3 h-14 object-contain sm:h-16"
//               />
//             </div>
//           </div>
//         </div>
//       </section>

//       {/* Teaching approach */}
//       <section className="bg-[#fffdf5] px-4 py-10 sm:px-6 sm:py-12">
//         <div className="mx-auto max-w-6xl">
//           <SectionTitle>Our Teaching Approach</SectionTitle>
//           <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
//             {approach.map((item, index) => (
//               <div
//                 key={item.title}
//                 className="relative flex flex-col items-center rounded-2xl border-2 border-yellow-200 bg-white px-3 py-5 text-center shadow-sm"
//               >
//                 <div className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-yellow-300 bg-yellow-50 p-2.5 sm:h-16 sm:w-16">
//                   <img
//                     src={BASE + item.image}
//                     alt=""
//                     className="max-h-full max-w-full object-contain"
//                   />
//                 </div>
//                 <h3 className="mt-3 text-sm font-black leading-tight sm:text-[15px]">
//                   {item.title}
//                 </h3>
//                 {index !== approach.length - 1 && (
//                   <span className="absolute -right-3.5 top-1/2 z-10 hidden -translate-y-1/2 text-2xl font-black text-yellow-500 lg:block">
//                     ›
//                   </span>
//                 )}
//               </div>
//             ))}
//           </div>
//         </div>
//       </section>

//       {/* Facilities */}
//       <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
//         <SectionTitle>Our Facilities</SectionTitle>
//         <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
//           {facilities.map((item) => (
//             <div
//               key={item.title}
//               className="flex min-h-32 flex-col items-center justify-center rounded-xl border-2 border-yellow-200 bg-gradient-to-b from-white to-yellow-50 p-3 text-center shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:min-h-36"
//             >
//               <div className="flex h-14 items-center justify-center">
//                 <img
//                   src={BASE + item.image}
//                   alt=""
//                   className="max-h-12 max-w-16 object-contain"
//                 />
//               </div>
//               <h3 className="mt-2 text-xs font-black leading-tight sm:text-[13px]">
//                 {item.title}
//               </h3>
//             </div>
//           ))}
//         </div>
//       </section>

//       {/* Activities */}
//       <section className="bg-[#fffdf5] px-4 py-10 sm:px-6 sm:py-12">
//         <div className="mx-auto max-w-6xl">
//           <SectionTitle>Learning Activities</SectionTitle>
//           <div className="mx-auto grid max-w-sm gap-4 sm:max-w-none sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
//             {activities.map((item, index) => (
//               <div
//                 key={item.title}
//                 className={`overflow-hidden rounded-3xl border-2 border-yellow-300 bg-white shadow-md transition hover:-translate-y-0.5 hover:shadow-lg ${
//                   index === 2 ? "sm:col-span-2 sm:mx-auto sm:w-1/2 lg:col-span-1 lg:w-auto" : ""
//                 }`}
//               >
//                 <img
//                   src={BASE + item.image}
//                   alt={item.title}
//                   className="h-40 w-full object-cover sm:h-44"
//                 />
//                 <div className="bg-[#071d50] px-4 py-3 text-center text-white">
//                   <h3 className="text-base font-black sm:text-lg">
//                     {item.title}
//                   </h3>
//                   <p className="mt-0.5 text-xs font-semibold text-yellow-300 sm:text-sm">
//                     {item.detail}
//                   </p>
//                 </div>
//               </div>
//             ))}
//           </div>
//         </div>
//       </section>

//       {/* CTA / Contact */}
//      <section id="admission" className="relative mx-3 mb-3 overflow-hidden rounded-2xl bg-[#ffc41f] px-4 py-8 text-[#0a2a5e] shadow-lg sm:mx-6 sm:py-10 lg:mx-auto lg:max-w-6xl">
//   {/* Subtle decorative rings */}
//   <div className="absolute -left-16 -top-20 h-48 w-48 rounded-full border-[12px] border-white/40" />
//   <div className="absolute -bottom-16 -right-12 h-44 w-44 rounded-full border-[10px] border-[#0a2a5e]/10" />

//   <div className="relative mx-auto flex max-w-5xl flex-col items-center justify-between gap-6 text-center md:flex-row md:text-left">
//     {/* Left content */}
//     <div className="flex flex-col items-center gap-4 sm:flex-row">
//       <div aria-hidden="true" className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-[#0a2a5e]/30 bg-white/40 text-3xl backdrop-blur">
//         📣
//       </div>
//       <div>
//         <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#0a2a5e]/80 sm:text-xs">
//           Enrolment for the New Academic Year
//         </p>
//         <h2 className="mt-1.5 text-2xl font-extrabold leading-tight sm:text-3xl">
//           Admissions <span className="text-red-600">Open</span>
//         </h2>
//         <div className="mt-2.5 flex flex-wrap items-center justify-center gap-2.5 sm:justify-start">
//           <span className="rounded-full border border-[#0a2a5e]/40 bg-white/50 px-4 py-1 text-sm font-semibold">Class 1 to 4</span>
//           <span className="rounded-full border border-[#0a2a5e]/40 bg-white/50 px-4 py-1 text-sm font-semibold">Primary Section</span>
//         </div>
//         <p className="mt-2.5 text-xs font-medium text-[#0a2a5e]/80 sm:text-sm">
//           Limited seats available. Visit us or contact the school office for details.
//         </p>
//       </div>
//     </div>

//     {/* CTA */}
//     <div className="relative shrink-0">
//       <span className="absolute inset-0 rounded-full bg-[#0a2a5e] opacity-30 motion-safe:animate-ping" />
//       <a href="/contact" className="group relative inline-flex items-center gap-2 rounded-full border-[3px] border-white bg-[#0a2a5e] px-7 py-3 text-base font-black text-white shadow-[0_8px_24px_rgba(10,42,94,0.45)] transition duration-300 hover:scale-105 hover:bg-[#071d4b] sm:text-lg">
//         Enquire Today
//         <span className="transition-transform duration-300 group-hover:translate-x-1.5">→</span>
//       </a>
//     </div>
//   </div>
// </section>
//     </main>
//   );
// }

