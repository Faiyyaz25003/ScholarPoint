"use client";

import React from "react";

const BASE = "/Academics/Primary/";

const subjects = [
  {
    name: "English",
    detail: "Reading, Writing & Grammar",
    image: "EnglishIcon.webp",
  },
  {
    name: "Urdu",
    detail: "Reading, Writing & Vocabulary",
    image: "UrduIcon.webp",
  },
  {
    name: "Mathematics",
    detail: "Numbers, Calculations & Problem Solving",
    image: "MathematicsIcon.webp",
  },
  {
    name: "General Science",
    detail: "Our World, Living & Non-Living Things",
    image: "General.webp",
  },
  {
    name: "Social Studies",
    detail: "Environment, Community & Society",
    image: "SocialStudiesIcon.webp",
  },
  {
    name: "Writing Practice",
    detail: "Handwriting & Neat Writing",
    image: "WritingPracticeIcon.webp",
  },
  {
    name: "Art & Craft",
    detail: "Creativity & Expression",
    image: "ArtAndCraft.webp",
  },
  {
    name: "General Awareness",
    detail: "Daily Life, Good Habits & Values",
    image: "Nature.webp",
  },
];

const classesInclude = [
  "Concept-based teaching",
  "Reading & comprehension",
  "Writing & grammar practice",
  "Maths practice & worksheets",
  "Chapter-wise revision",
  "Activity-based learning",
  "Regular tests & progress checks",
];

const approach = [
  { title: "Explain Clearly", image: "Concept.webp" },
  { title: "Practice Regularly", image: "Personal.webp" },
  { title: "Learn with Examples", image: "Learn.webp" },
  { title: "Activity-Based Learning", image: "Activity.webp" },
  { title: "Build Step by Step", image: "Overall.webp" },
];

const facilities = [
  { title: "Digest / Reference Books", image: "ReferenceBooksIcon.webp" },
  { title: "Extra Time for Practice & Revision", image: "ExtraPractice.webp" },
  { title: "Experienced & Caring Teachers", image: "Personal.webp" },
  { title: "Safe & Comfortable Learning Space", image: "SafeLearningIcon.png" },
  { title: "Small Batch Size for Better Focus", image: "SmallBatchIcon.webp" },
  {
    title: "Regular Assessment & Feedback",
    image: "RegularAssessmentIcon.png",
  },
];

const activities = [
  {
    title: "Writing Practice",
    detail: "Neat & Correct Writing",
    image: "ActivityWriting.png",
  },
  {
    title: "Hands-on Learning",
    detail: "Concepts Made Simple",
    image: "ActivityHand.png",
  },
  {
    title: "Art & Craft",
    detail: "Creativity & Expression",
    image: "ActivityArtCraft.png",
  },
];

function SectionTitle({ children }) {
  return (
    <div className="mb-6 flex items-center justify-center gap-3 sm:mb-8">
      <span className="hidden h-[3px] flex-1 rounded-full bg-yellow-400 md:block" />
      <h2 className="rounded-full bg-[#071d50] px-5 py-2 text-center text-lg font-black italic tracking-tight text-white shadow-md sm:px-6 sm:py-2.5 sm:text-xl lg:text-2xl">
        {children}
      </h2>
      <span className="hidden h-[3px] flex-1 rounded-full bg-yellow-400 md:block" />
    </div>
  );
}

function Tick({ children }) {
  return (
    <li className="flex items-start gap-3 border-b border-yellow-100 py-2 last:border-0">
      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-yellow-400 text-xs font-black text-[#071d50] sm:h-6 sm:w-6 sm:text-sm">
        ✓
      </span>
      <span className="text-sm font-semibold leading-snug text-slate-800 sm:text-base">
        {children}
      </span>
    </li>
  );
}

export default function PrimaryClassesPage() {
  return (
    <main className="min-h-screen overflow-hidden bg-white font-sans text-[#071d50]">
      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-gradient-to-br from-white via-[#fffdf5] to-yellow-50">
        <div className="absolute -left-16 -top-16 h-40 w-40 rounded-full border-[14px] border-yellow-400/80 sm:-left-20 sm:-top-20 sm:h-52 sm:w-52 sm:border-[18px]" />
        <div className="absolute -right-16 -top-8 h-44 w-44 rounded-full bg-[#071d50] sm:-right-20 sm:h-56 sm:w-56" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-8 px-4 pb-12 pt-8 sm:px-6 sm:pt-10 lg:grid-cols-2 lg:gap-10 lg:px-8 lg:py-12">
          <div className="z-10 text-center lg:text-left">
            <div className="block">
              <div className="inline-block rounded-3xl border-[5px] border-yellow-400 bg-[#071d50] px-6 py-3 text-left shadow-lg sm:border-[6px] sm:px-8 sm:py-4">
                <p className="text-3xl font-black italic leading-none text-white sm:text-4xl lg:text-5xl">
                  Primary
                </p>
                <p className="mt-1 text-3xl font-black italic leading-none text-yellow-400 sm:text-4xl lg:text-5xl">
                  Classes
                </p>
              </div>
            </div>
            <div className="mt-3 inline-block -rotate-2 rounded-full bg-red-600 px-6 py-1.5 text-lg font-black italic text-white shadow-md sm:text-xl lg:text-2xl">
              Class 1 to 4
            </div>
            <p className="mx-auto mt-4 max-w-md text-base font-bold italic leading-snug text-[#071d50] sm:text-lg lg:mx-0 lg:text-xl">
              A Strong Academic Foundation for Higher Classes
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2 text-xs font-extrabold sm:text-sm lg:justify-start">
              {[
                "✓ Build Strong Basics",
                "✓ Improve Learning Skills",
                "✓ Develop Confidence",
              ].map((item) => (
                <span
                  key={item}
                  className="rounded-full bg-white px-3 py-1.5 shadow-md sm:px-4"
                >
                  {item}
                </span>
              ))}
            </div>
            <a
              href="#admission"
              className="mt-6 inline-flex items-center rounded-full bg-red-600 px-6 py-3 text-base font-black text-white shadow-lg transition hover:-translate-y-0.5 hover:bg-red-700 sm:px-7 sm:text-lg"
            >
              Enquire for Admission <span className="ml-2 text-xl">➜</span>
            </a>
          </div>
          <div className="relative mx-auto w-full max-w-xl pb-5 lg:max-w-none">
            <div className="absolute -inset-2 rotate-2 rounded-[2rem] bg-yellow-400 sm:-inset-3" />
            <img
              src={`${BASE}PrimaryHeroSection.webp`}
              alt="Primary school students at Scholar Point"
              className="relative h-[230px] w-full rounded-[1.75rem] object-cover shadow-xl sm:h-[300px] lg:h-[360px]"
            />
            <div className="absolute bottom-0 left-4 right-4 grid grid-cols-3 gap-1 rounded-xl bg-[#071d50] p-2 text-center text-[10px] font-bold text-white shadow-lg sm:left-5 sm:right-5 sm:p-2.5 sm:text-xs">
              <span>📘 Concept Clarity</span>
              <span>📈 Regular Practice</span>
              <span>⭐ Personal Attention</span>
            </div>
          </div>
        </div>
      </section>

      {/* Feature strip */}
      <section className="bg-[#071d50] px-4 py-4 text-white sm:py-5">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
          {[
            ["📖", "Concept Clarity"],
            ["📈", "Regular Practice"],
            ["👨‍👩‍👧", "Personal Attention"],
            ["⭐", "Overall Development"],
          ].map(([icon, title]) => (
            <div
              key={title}
              className="flex items-center justify-center gap-2 border-white/20 text-center sm:border-r sm:last:border-0"
            >
              <span className="text-2xl text-yellow-400">{icon}</span>
              <span className="text-sm font-extrabold leading-tight sm:text-base">
                {title}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Subjects and classes include */}
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-8">
          <div>
            <SectionTitle>What Will Your Child Learn?</SectionTitle>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {subjects.map((subject) => (
                <div
                  key={subject.name}
                  className="rounded-xl border-2 border-yellow-200 bg-gradient-to-b from-white to-yellow-50 p-2.5 text-center shadow-sm transition hover:-translate-y-0.5 hover:border-yellow-400 hover:shadow-md sm:p-3"
                >
                  <div className="flex h-14 items-center justify-center sm:h-16">
                    <img
                      src={BASE + subject.image}
                      alt=""
                      className="max-h-12 max-w-full object-contain sm:max-h-14"
                    />
                  </div>
                  <h3 className="mt-1.5 text-sm font-black leading-tight sm:text-[15px]">
                    {subject.name}
                  </h3>
                  <p className="mt-1 text-[11px] font-medium leading-snug text-slate-600 sm:text-xs">
                    {subject.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
          <div>
            <SectionTitle>Our Classes Include</SectionTitle>
            <div className="rounded-3xl border-2 border-yellow-300 bg-gradient-to-br from-white to-yellow-50 p-4 shadow-md sm:p-5">
              <ul>
                {classesInclude.map((item) => (
                  <Tick key={item}>{item}</Tick>
                ))}
              </ul>
              <img
                src={BASE + "ReferenceBooksIcon.webp"}
                alt="Books"
                className="mx-auto mt-3 h-14 object-contain sm:h-16"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Teaching approach */}
      <section className="bg-[#fffdf5] px-4 py-10 sm:px-6 sm:py-12">
        <div className="mx-auto max-w-6xl">
          <SectionTitle>Our Teaching Approach</SectionTitle>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
            {approach.map((item, index) => (
              <div
                key={item.title}
                className="relative flex flex-col items-center rounded-2xl border-2 border-yellow-200 bg-white px-3 py-5 text-center shadow-sm"
              >
                <div className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-yellow-300 bg-yellow-50 p-2.5 sm:h-16 sm:w-16">
                  <img
                    src={BASE + item.image}
                    alt=""
                    className="max-h-full max-w-full object-contain"
                  />
                </div>
                <h3 className="mt-3 text-sm font-black leading-tight sm:text-[15px]">
                  {item.title}
                </h3>
                {index !== approach.length - 1 && (
                  <span className="absolute -right-3.5 top-1/2 z-10 hidden -translate-y-1/2 text-2xl font-black text-yellow-500 lg:block">
                    ›
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Facilities */}
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <SectionTitle>Our Facilities</SectionTitle>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {facilities.map((item) => (
            <div
              key={item.title}
              className="flex min-h-32 flex-col items-center justify-center rounded-xl border-2 border-yellow-200 bg-gradient-to-b from-white to-yellow-50 p-3 text-center shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:min-h-36"
            >
              <div className="flex h-14 items-center justify-center">
                <img
                  src={BASE + item.image}
                  alt=""
                  className="max-h-12 max-w-16 object-contain"
                />
              </div>
              <h3 className="mt-2 text-xs font-black leading-tight sm:text-[13px]">
                {item.title}
              </h3>
            </div>
          ))}
        </div>
      </section>

      {/* Activities */}
      <section className="bg-[#fffdf5] px-4 py-10 sm:px-6 sm:py-12">
        <div className="mx-auto max-w-6xl">
          <SectionTitle>Learning Activities</SectionTitle>
          <div className="mx-auto grid max-w-sm gap-4 sm:max-w-none sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
            {activities.map((item, index) => (
              <div
                key={item.title}
                className={`overflow-hidden rounded-3xl border-2 border-yellow-300 bg-white shadow-md transition hover:-translate-y-0.5 hover:shadow-lg ${
                  index === 2 ? "sm:col-span-2 sm:mx-auto sm:w-1/2 lg:col-span-1 lg:w-auto" : ""
                }`}
              >
                <img
                  src={BASE + item.image}
                  alt={item.title}
                  className="h-40 w-full object-cover sm:h-44"
                />
                <div className="bg-[#071d50] px-4 py-3 text-center text-white">
                  <h3 className="text-base font-black sm:text-lg">
                    {item.title}
                  </h3>
                  <p className="mt-0.5 text-xs font-semibold text-yellow-300 sm:text-sm">
                    {item.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA / Contact */}
     <section id="admission" className="relative mx-3 mb-3 overflow-hidden rounded-2xl bg-[#ffc41f] px-4 py-8 text-[#0a2a5e] shadow-lg sm:mx-6 sm:py-10 lg:mx-auto lg:max-w-6xl">
  {/* Subtle decorative rings */}
  <div className="absolute -left-16 -top-20 h-48 w-48 rounded-full border-[12px] border-white/40" />
  <div className="absolute -bottom-16 -right-12 h-44 w-44 rounded-full border-[10px] border-[#0a2a5e]/10" />

  <div className="relative mx-auto flex max-w-5xl flex-col items-center justify-between gap-6 text-center md:flex-row md:text-left">
    {/* Left content */}
    <div className="flex flex-col items-center gap-4 sm:flex-row">
      <div aria-hidden="true" className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-[#0a2a5e]/30 bg-white/40 text-3xl backdrop-blur">
        📣
      </div>
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#0a2a5e]/80 sm:text-xs">
          Enrolment for the New Academic Year
        </p>
        <h2 className="mt-1.5 text-2xl font-extrabold leading-tight sm:text-3xl">
          Admissions <span className="text-red-600">Open</span>
        </h2>
        <div className="mt-2.5 flex flex-wrap items-center justify-center gap-2.5 sm:justify-start">
          <span className="rounded-full border border-[#0a2a5e]/40 bg-white/50 px-4 py-1 text-sm font-semibold">Class 1 to 4</span>
          <span className="rounded-full border border-[#0a2a5e]/40 bg-white/50 px-4 py-1 text-sm font-semibold">Primary Section</span>
        </div>
        <p className="mt-2.5 text-xs font-medium text-[#0a2a5e]/80 sm:text-sm">
          Limited seats available. Visit us or contact the school office for details.
        </p>
      </div>
    </div>

    {/* CTA */}
    <div className="relative shrink-0">
      <span className="absolute inset-0 rounded-full bg-[#0a2a5e] opacity-30 motion-safe:animate-ping" />
      <a href="/contact" className="group relative inline-flex items-center gap-2 rounded-full border-[3px] border-white bg-[#0a2a5e] px-7 py-3 text-base font-black text-white shadow-[0_8px_24px_rgba(10,42,94,0.45)] transition duration-300 hover:scale-105 hover:bg-[#071d4b] sm:text-lg">
        Enquire Today
        <span className="transition-transform duration-300 group-hover:translate-x-1.5">→</span>
      </a>
    </div>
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
//     <div className="mb-7 flex items-center justify-center gap-3">
//       <span className="hidden h-[3px] flex-1 rounded-full bg-yellow-400 md:block" />
//       <h2 className="rounded-full bg-[#071d50] px-6 py-3 text-center text-2xl font-black italic tracking-tight text-white shadow-lg sm:text-3xl">
//         {children}
//       </h2>
//       <span className="hidden h-[3px] flex-1 rounded-full bg-yellow-400 md:block" />
//     </div>
//   );
// }

// function Tick({ children }) {
//   return (
//     <li className="flex items-start gap-3 border-b border-yellow-100 py-2.5 last:border-0">
//       <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-yellow-400 font-black text-[#071d50]">
//         ✓
//       </span>
//       <span className="font-semibold leading-snug text-slate-800">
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
//         <div className="absolute -left-24 -top-24 h-72 w-72 rounded-full border-[22px] border-yellow-400/80" />
//         <div className="absolute -right-28 top-0 h-80 w-80 rounded-full bg-[#071d50]" />
//         <div className="relative mx-auto grid max-w-7xl items-center gap-8 px-5 pb-10 pt-12 lg:grid-cols-[0.92fr_1.08fr] lg:px-10 lg:py-16">
//           <div className="z-10">
//             <div className="mb-5 inline-flex items-center gap-3 rounded-2xl bg-white px-4 py-2 shadow-md">
//               <div className="text-3xl">🎓</div>
//               <div>
//                 <p className="text-2xl font-black uppercase leading-none tracking-tight">
//                   Scholar <span className="text-yellow-500">Point</span>
//                 </p>
//                 <p className="mt-1 text-[10px] font-bold tracking-[0.18em]">
//                   LEARNING TODAY, BRIGHTER TOMORROW
//                 </p>
//               </div>
//             </div>
//             <div className="inline-block rounded-[2rem] border-[7px] border-yellow-400 bg-[#071d50] px-7 py-5 shadow-xl sm:px-10">
//               <p className="text-5xl font-black italic leading-none text-white sm:text-6xl">
//                 Primary
//               </p>
//               <p className="mt-1 text-5xl font-black italic leading-none text-yellow-400 sm:text-6xl">
//                 Classes
//               </p>
//             </div>
//             <div className="mt-4 inline-block -rotate-2 rounded-full bg-red-600 px-8 py-2 text-2xl font-black italic text-white shadow-lg sm:text-3xl">
//               Class 1 to 4
//             </div>
//             <p className="mt-5 max-w-xl text-xl font-bold italic leading-snug text-[#071d50] sm:text-2xl">
//               A Strong Academic Foundation for Higher Classes
//             </p>
//             <div className="mt-6 flex flex-wrap gap-3 text-sm font-extrabold sm:text-base">
//               {[
//                 "✓ Build Strong Basics",
//                 "✓ Improve Learning Skills",
//                 "✓ Develop Confidence",
//               ].map((item) => (
//                 <span
//                   key={item}
//                   className="rounded-full bg-white px-4 py-2 shadow-md"
//                 >
//                   {item}
//                 </span>
//               ))}
//             </div>
//             <a
//               href="#admission"
//               className="mt-8 inline-flex items-center rounded-full bg-red-600 px-8 py-4 text-lg font-black text-white shadow-lg transition hover:-translate-y-1 hover:bg-red-700"
//             >
//               Enquire for Admission <span className="ml-3 text-2xl">➜</span>
//             </a>
//           </div>
//           <div className="relative">
//             <div className="absolute -inset-3 rotate-2 rounded-[3rem] bg-yellow-400" />
//             <img
//               src={`${BASE}PrimaryHeroSection.webp`}
//               alt="Primary school students at Scholar Point"
//               className="relative h-[320px] w-full rounded-[2.5rem] object-cover shadow-2xl sm:h-[440px] lg:h-[510px]"
//             />
//             <div className="absolute -bottom-5 left-5 right-5 grid grid-cols-3 gap-2 rounded-2xl bg-[#071d50] p-3 text-center text-xs font-bold text-white shadow-xl sm:text-sm">
//               <span>📘 Concept Clarity</span>
//               <span>📈 Regular Practice</span>
//               <span>⭐ Personal Attention</span>
//             </div>
//           </div>
//         </div>
//       </section>

//       {/* Feature strip */}
//       <section className="bg-[#071d50] px-4 py-6 text-white">
//         <div className="mx-auto grid max-w-7xl grid-cols-2 gap-5 sm:grid-cols-4">
//           {[
//             ["📖", "Concept Clarity"],
//             ["📈", "Regular Practice"],
//             ["👨‍👩‍👧", "Personal Attention"],
//             ["⭐", "Overall Development"],
//           ].map(([icon, title]) => (
//             <div
//               key={title}
//               className="flex items-center justify-center gap-3 border-white/20 text-center sm:border-r last:border-0"
//             >
//               <span className="text-3xl text-yellow-400">{icon}</span>
//               <span className="font-extrabold leading-tight">{title}</span>
//             </div>
//           ))}
//         </div>
//       </section>

//       {/* Subjects and classes include */}
//       <section className="mx-auto max-w-7xl px-5 py-16 lg:px-10">
//         <div className="grid gap-12 lg:grid-cols-[1.15fr_0.85fr]">
//           <div>
//             <SectionTitle>What Will Your Child Learn?</SectionTitle>
//             <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
//               {subjects.map((subject) => (
//                 <div
//                   key={subject.name}
//                   className="group rounded-2xl border-2 border-yellow-200 bg-gradient-to-b from-white to-yellow-50 p-3 text-center shadow-sm transition hover:-translate-y-1 hover:border-yellow-400 hover:shadow-lg"
//                 >
//                   <div className="flex h-20 items-center justify-center">
//                     <img
//                       src={BASE + subject.image}
//                       alt=""
//                       className="max-h-16 max-w-full object-contain"
//                     />
//                   </div>
//                   <h3 className="mt-2 text-base font-black leading-tight">
//                     {subject.name}
//                   </h3>
//                   <p className="mt-1 text-xs font-medium leading-snug text-slate-600">
//                     {subject.detail}
//                   </p>
//                 </div>
//               ))}
//             </div>
//           </div>
//           <div>
//             <SectionTitle>Our Classes Include</SectionTitle>
//             <div className="rounded-[2rem] border-2 border-yellow-300 bg-gradient-to-br from-white to-yellow-50 p-5 shadow-md sm:p-7">
//               <ul>
//                 {classesInclude.map((item) => (
//                   <Tick key={item}>{item}</Tick>
//                 ))}
//               </ul>
//               <img
//                 src={BASE + "ReferenceBooksIcon.webp"}
//                 alt="Books"
//                 className="mx-auto mt-4 h-20 object-contain"
//               />
//             </div>
//           </div>
//         </div>
//       </section>

//       {/* Teaching approach */}
//       <section className="bg-[#fffdf5] px-5 py-16">
//         <div className="mx-auto max-w-7xl">
//           <SectionTitle>Our Teaching Approach</SectionTitle>
//           <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
//             {approach.map((item, index) => (
//               <div
//                 key={item.title}
//                 className="relative flex flex-col items-center rounded-3xl border-2 border-yellow-200 bg-white px-4 py-7 text-center shadow-md"
//               >
//                 <div className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-yellow-300 bg-yellow-50 p-3">
//                   <img
//                     src={BASE + item.image}
//                     alt=""
//                     className="max-h-full max-w-full object-contain"
//                   />
//                 </div>
//                 <h3 className="mt-4 font-black leading-tight">{item.title}</h3>
//                 {index !== approach.length - 1 && (
//                   <span className="absolute -right-4 top-1/2 z-10 hidden -translate-y-1/2 text-3xl font-black text-yellow-500 lg:block">
//                     ›
//                   </span>
//                 )}
//               </div>
//             ))}
//           </div>
//         </div>
//       </section>

//       {/* Facilities */}
//       <section className="mx-auto max-w-7xl px-5 py-16 lg:px-10">
//         <SectionTitle>Our Facilities</SectionTitle>
//         <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
//           {facilities.map((item) => (
//             <div
//               key={item.title}
//               className="flex min-h-44 flex-col items-center justify-center rounded-2xl border-2 border-yellow-200 bg-gradient-to-b from-white to-yellow-50 p-4 text-center shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
//             >
//               <div className="flex h-20 items-center justify-center">
//                 <img
//                   src={BASE + item.image}
//                   alt=""
//                   className="max-h-16 max-w-20 object-contain"
//                 />
//               </div>
//               <h3 className="mt-3 text-sm font-black leading-tight">
//                 {item.title}
//               </h3>
//             </div>
//           ))}
//         </div>
//       </section>

//       {/* Activities */}
//       <section className="bg-[#fffdf5] px-5 py-16">
//         <div className="mx-auto max-w-7xl">
//           <SectionTitle>Learning Activities</SectionTitle>
//           <div className="grid gap-6 md:grid-cols-3">
//             {activities.map((item) => (
//               <div
//                 key={item.title}
//                 className="overflow-hidden rounded-[2rem] border-2 border-yellow-300 bg-white shadow-lg transition hover:-translate-y-1 hover:shadow-xl"
//               >
//                 <img
//                   src={BASE + item.image}
//                   alt={item.title}
//                   className="h-56 w-full object-cover"
//                 />
//                 <div className="bg-[#071d50] px-5 py-4 text-center text-white">
//                   <h3 className="text-xl font-black">{item.title}</h3>
//                   <p className="mt-1 text-sm font-semibold text-yellow-300">
//                     {item.detail}
//                   </p>
//                 </div>
//               </div>
//             ))}
//           </div>
//         </div>
//       </section>

//       {/* CTA / Contact */}
//       <section
//         id="admission"
//         className="relative mx-3 mb-3 overflow-hidden rounded-3xl bg-[#ffc41f] px-5 py-16 text-[#0a2a5e] shadow-xl sm:mx-6"
//       >
//         <div className="relative mx-auto max-w-5xl text-center">
//           <p className="text-lg font-black uppercase tracking-[0.2em] text-[#0a2a5e]/80">
//             Scholar Point
//           </p>
//           <h2 className="mt-3 text-4xl font-black sm:text-5xl">
//             Admissions <span className="text-red-600">Open!</span>
//           </h2>
//           <p className="mx-auto mt-4 max-w-2xl text-lg font-medium text-[#0a2a5e]/80">
//             Give your child the confidence to learn, grow and achieve. Enquire
//             today for Class 1 to 4.
//           </p>

//           <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
//             <div className="relative">
//               <span className="absolute inset-0 animate-ping rounded-full bg-[#0a2a5e] opacity-30" />
//               <a
//                 href="tel:8591307228"
//                 className="group relative inline-flex items-center gap-2 rounded-full bg-[#0a2a5e] px-7 py-4 font-black text-white shadow-lg transition duration-300 hover:scale-110 hover:bg-[#071d4b]"
//               >
//                 Call: 8591307228
//                 <span className="transition-transform duration-300 group-hover:translate-x-2">
//                   →
//                 </span>
//               </a>
//             </div>

//             <a
//               href="tel:9372381936"
//               className="rounded-full border-2 border-[#0a2a5e] px-7 py-4 font-black text-[#0a2a5e] transition hover:bg-[#0a2a5e] hover:text-white"
//             >
//               Call: 9372381936
//             </a>

//             <a
//               href="mailto:scholarpoint2015@gmail.com"
//               className="rounded-full bg-red-600 px-7 py-4 font-black text-white shadow-lg transition hover:scale-105 hover:bg-red-700"
//             >
//               Email Us
//             </a>
//           </div>

//         </div>
//       </section>
//     </main>
//   );
// }
