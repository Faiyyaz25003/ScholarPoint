"use client";

import React, { useState } from "react";

const DIRS = ["/Academics/Kg/", "/Academics/KG/", "/academics/kg/"];
const EXTS = ["webp", "png", "jpg", "jpeg"];

function buildCandidates(file) {
  const dot = file.lastIndexOf(".");
  const base = dot > -1 ? file.slice(0, dot) : file;
  const origExt = dot > -1 ? file.slice(dot + 1) : "webp";

  const exts = [origExt, ...EXTS.filter((e) => e !== origExt)];
  const names = [base, base.toLowerCase()];
  const uniqueNames = [...new Set(names)];

  const list = [];
  for (const dir of DIRS) {
    for (const name of uniqueNames) {
      for (const ext of exts) {
        list.push(encodeURI(`${dir}${name}.${ext}`));
      }
    }
  }
  return list;
}

function SafeImg({ file, alt = "", className = "", loading, fetchPriority }) {
  const [candidates] = useState(() => buildCandidates(file));
  const [idx, setIdx] = useState(0);

  if (idx >= candidates.length) {
    // Koi bhi path nahi mila -> placeholder
    return (
      <div
        className={`flex items-center justify-center bg-yellow-100 text-2xl ${className}`}
        title={`Image not found: ${file}`}
        role="img"
        aria-label={alt}
      >
        🖼️
      </div>
    );
  }

  return (
    <img
      src={candidates[idx]}
      alt={alt}
      className={className}
      loading={loading}
      fetchPriority={fetchPriority}
      onError={() => setIdx((i) => i + 1)}
    />
  );
}

const learningCards = [
  { image: "alphabet.webp", title: "Alphabet", sub: "(English & Urdu)" },
  { image: "number.webp", title: "Numbers", sub: "(1 to 100)" },
  { image: "shape.webp", title: "Shapes", sub: "& Colours" },
  { image: "phonics.webp", title: "Phonics", sub: "& Reading" },
  { image: "writing.webp", title: "Writing", sub: "Practice" },
  { image: "art.webp", title: "Drawing", sub: "& Colouring" },
  { image: "nature.webp", title: "Nature &", sub: "Environment" },
  { image: "general.webp", title: "General", sub: "Awareness" },
];

const facilities = [
  { image: "Book.webp", title: "Digest /", sub: "Reference Book" },
  { image: "clock.webp", title: "Extra Time", sub: "for Practice & Revision" },
  { image: "teacher.webp", title: "Friendly &", sub: "Caring Teachers" },
  { image: "safety.webp", title: "Safe & Comfortable", sub: "Learning Space" },
  {
    image: "Smallbatch.webp",
    title: "Small Batch Size",
    sub: "for Better Focus",
  },
  {
    image: "child.webp",
    title: "Child-Friendly",
    sub: "& Well-Equipped Classroom",
  },
];

const approach = [
  { image: "learn.webp", title: "Learn", sub: "Through Activities" },
  { image: "explore.webp", title: "Explore", sub: "Through Practice" },
  { image: "understand.webp", title: "Understand", sub: "With Examples" },
  { image: "build.webp", title: "Build Confidence", sub: "Step by Step" },
];

const highlights = [
  { image: "learn.webp", title: "Play Based", sub: "Learning" },
  { image: "reading.webp", title: "Activity Based", sub: "Classes" },
  { image: "naturegrowth.webp", title: "Builds", sub: "Confidence" },
  { image: "explore.webp", title: "Early Learning", sub: "Skills" },
  { image: "understand.webp", title: "Prepares for", sub: "Higher Classes" },
];

const activities = [
  {
    image: "ActivityWriting.png",
    title: "Writing Practice",
    sub: "(Letters, Words & Numbers)",
  },
  {
    image: "ActivityHands.png",
    title: "Hands-on Activities",
    sub: "(Learning Through Play)",
  },
  {
    image: "ActivityArt.png",
    title: "Art & Craft",
    sub: "(Creativity & Fine Motor Skills)",
  },
];

function SectionTitle({ children, className = "" }) {
  return (
    <div
      className={`relative mx-auto mb-6 flex w-fit max-w-full items-center justify-center ${className}`}
    >
      <span className="absolute -left-9 top-1/2 hidden h-[2px] w-7 -translate-y-1/2 bg-yellow-400 md:block" />
      <h2 className="relative rounded-full bg-[#071d4b] px-5 py-1.5 text-center text-base font-black italic tracking-tight text-white shadow-md sm:px-6 sm:text-lg lg:text-xl">
        {children}
      </h2>
      <span className="absolute -right-9 top-1/2 hidden h-[2px] w-7 -translate-y-1/2 bg-yellow-400 md:block" />
    </div>
  );
}

function ImageCard({ image, title, sub }) {
  return (
    <div className="group rounded-xl border border-yellow-300 bg-gradient-to-b from-white to-[#fffdf2] p-2.5 text-center shadow-[0_2px_8px_rgba(8,29,75,0.08)] transition duration-300 hover:-translate-y-0.5 hover:shadow-md sm:p-3">
      <div className="flex h-14 items-center justify-center sm:h-16 lg:h-[72px]">
        <SafeImg
          file={image}
          alt={`${title} ${sub}`}
          className="max-h-full max-w-full object-contain"
          loading="lazy"
        />
      </div>
      <h3 className="mt-2 text-xs font-extrabold leading-tight text-[#071d4b] sm:text-sm">
        {title}
        <span className="block">{sub}</span>
      </h3>
    </div>
  );
}

export default function KG() {
  return (
    <main className="min-h-screen overflow-hidden bg-white font-sans text-[#071d4b]">
      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-white">
        <div className="absolute -left-20 -top-24 -z-10 h-56 w-56 rounded-full border-[14px] border-yellow-400/90" />
        <div className="mx-auto grid max-w-6xl items-center gap-5 px-4 pb-6 pt-6 sm:px-6 lg:grid-cols-2 lg:gap-8 lg:px-8 lg:py-8">
          <div className="relative z-10 text-center lg:text-left">
            <div className="mb-4 inline-flex items-center gap-3 rounded-xl bg-[#071d4b] px-4 py-2.5 text-white shadow-lg">
              <span className="text-3xl">🎓</span>
              <div className="text-left leading-none">
                <p className="text-3xl font-black italic tracking-tight sm:text-4xl">
                  KG <span className="text-yellow-400">Classes</span>
                </p>
                <p className="mt-1.5 inline-block rounded-full bg-red-600 px-3 py-0.5 text-sm font-extrabold italic sm:text-base">
                  Jr KG &amp; Sr KG
                </p>
              </div>
            </div>
            <h1 className="mx-auto max-w-md text-2xl font-black leading-tight text-[#071d4b] sm:text-3xl lg:mx-0 lg:max-w-lg">
              A Strong Foundation for Your Child’s Bright Future
            </h1>
            <div className="mt-4 flex flex-wrap justify-center gap-x-5 gap-y-1 text-base font-bold lg:justify-start">
              <span>
                <b className="mr-1 text-red-600">✓</b> Play
              </span>
              <span>
                <b className="mr-1 text-red-600">✓</b> Learn
              </span>
              <span>
                <b className="mr-1 text-red-600">✓</b> Grow
              </span>
            </div>
            <a
              href="/contact"
              className="mt-5 inline-flex rounded-full bg-red-600 px-6 py-2.5 text-base font-black text-white shadow-md transition hover:scale-105 hover:bg-red-700"
            >
              Enquire for Admission →
            </a>
          </div>
          <div className="relative">
            <div className="absolute -right-8 top-6 h-4/5 w-3/4 rounded-[45%] bg-yellow-400/80 blur-2xl" />
            <SafeImg
              file="HeroSection.png"
              alt="Happy children at Scholar Point KG classes"
              className="relative z-10 mx-auto max-h-[240px] w-full rounded-2xl object-cover object-center shadow-lg sm:max-h-[300px] lg:max-h-[340px]"
              fetchPriority="high"
            />
          </div>
        </div>
      </section>

      {/* Highlights strip */}
      <section className="bg-[#071d4b] py-4 text-white">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-3 px-4 sm:grid-cols-3 sm:px-6 lg:grid-cols-5 lg:px-8">
          {highlights.map((item) => (
            <div
              key={item.title}
              className="flex items-center justify-center gap-2.5 border-white/20 px-2 text-left last:col-span-2 sm:border-r sm:last:col-span-1 last:border-r-0 lg:justify-start"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-yellow-400 p-1.5">
                <SafeImg
                  file={item.image}
                  alt=""
                  className="h-full w-full object-contain"
                />
              </div>
              <p className="text-xs font-extrabold leading-tight sm:text-sm">
                {item.title}
                <span className="block">{item.sub}</span>
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Learning topics and curriculum */}
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
        <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:gap-8">
          <div>
            <SectionTitle>
              What Will Your Child{" "}
              <span className="text-yellow-400">Learn?</span>
            </SectionTitle>
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3">
              {learningCards.map((card) => (
                <ImageCard key={card.image} {...card} />
              ))}
            </div>
          </div>
          <div className="rounded-3xl border-2 border-yellow-300 bg-[#fffdf5] p-4 shadow-sm sm:p-5">
            <h2 className="mb-4 rounded-full bg-[#071d4b] px-4 py-2 text-center text-lg font-black italic text-white sm:text-xl">
              Our KG <span className="text-yellow-400">Curriculum</span>
            </h2>
            <ul className="space-y-2.5">
              {[
                <>
                  Language Development{" "}
                  <span className="block text-xs font-semibold sm:text-sm">
                    (English &amp; Urdu)
                  </span>
                </>,
                "Number Sense & Counting",
                "Recognition of Shapes & Colours",
                "Picture Reading & Vocabulary",
                "Rhymes, Poems & Stories",
                "Art, Craft & Creativity",
                "Everyday Life Skills (Good Habits, Sharing, Cleanliness, etc.)",
              ].map((item, i) => (
                <li
                  key={i}
                  className="flex gap-2.5 border-b border-yellow-200 pb-2 text-sm font-extrabold leading-snug text-[#071d4b] sm:text-[15px]"
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-yellow-400 text-sm font-black">
                    ✓
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <SafeImg
              file="Book.webp"
              alt="Books"
              className="ml-auto mt-3 h-12 object-contain sm:h-14"
            />
          </div>
        </div>
      </section>

      {/* Teaching approach */}
      <section className="bg-[#fffdf5] px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl">
          <SectionTitle>
            Our <span className="text-yellow-400">Teaching Approach</span>
          </SectionTitle>
          <div className="grid grid-cols-2 gap-y-5 md:grid-cols-4">
            {approach.map((item, i) => (
              <div
                key={item.title}
                className="relative flex flex-col items-center text-center"
              >
                <div className="flex h-28 w-28 flex-col items-center justify-center rounded-full border-2 border-yellow-300 bg-white p-3 shadow-sm sm:h-32 sm:w-32 lg:h-36 lg:w-36">
                  <SafeImg
                    file={item.image}
                    alt=""
                    className="mb-1.5 h-9 w-9 object-contain sm:h-11 sm:w-11"
                  />
                  <p className="text-xs font-black leading-tight sm:text-sm">
                    {item.title}
                    <span className="block">{item.sub}</span>
                  </p>
                </div>
                {i !== approach.length - 1 && (
                  <span className="absolute -right-2 top-1/2 hidden -translate-y-1/2 text-2xl font-black text-yellow-500 md:block">
                    ›
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Facilities */}
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <SectionTitle>
          Our <span className="text-yellow-400">Facilities</span>
        </SectionTitle>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 lg:grid-cols-6">
          {facilities.map((card) => (
            <ImageCard key={card.image} {...card} />
          ))}
        </div>
      </section>

      {/* Activities */}
      <section className="bg-gradient-to-b from-white via-[#fffdf5] to-white px-4 py-10 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl">
          <SectionTitle>
            Learning <span className="text-yellow-400">Activities</span>
          </SectionTitle>
          <div className="grid gap-4 md:grid-cols-3 md:gap-5">
            {activities.map((item) => (
              <article
                key={item.image}
                className="group relative mx-auto aspect-[4/3] w-full max-w-sm overflow-hidden rounded-2xl border-2 border-yellow-300 bg-[#071d4b] shadow-md transition hover:-translate-y-0.5 hover:shadow-lg md:max-w-none"
              >
                {/* Image upar se 12% bahar khiski hui, taaki white patti card ke bahar chali jaye */}
                <SafeImg
                  file={item.image}
                  alt={item.title}
                  className="absolute inset-x-0 -top-[12%] h-[112%] w-full object-cover object-bottom transition duration-500 group-hover:scale-105"
                  loading="lazy"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#071d4b] via-[#071d4b]/85 to-transparent px-3 pb-3 pt-10 text-center text-white">
                  <h3 className="text-base font-black">{item.title}</h3>
                  <p className="text-xs font-semibold text-yellow-200 sm:text-sm">
                    {item.sub}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Admission */}
      <section
        id="admission"
        className="relative mx-3 mb-3 overflow-hidden rounded-2xl bg-[#ffc41f] px-4 py-8 text-[#0a2a5e] shadow-lg sm:mx-6 sm:py-10 lg:mx-auto lg:max-w-6xl"
      >
        {/* Subtle decorative rings */}
        <div className="absolute -left-16 -top-20 h-48 w-48 rounded-full border-[12px] border-white/40" />
        <div className="absolute -bottom-16 -right-12 h-44 w-44 rounded-full border-[10px] border-[#0a2a5e]/10" />

        <div className="relative mx-auto flex max-w-5xl flex-col items-center justify-between gap-6 text-center md:flex-row md:text-left">
          {/* Left content */}
          <div className="flex flex-col items-center gap-4 sm:flex-row">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-[#0a2a5e]/30 bg-white/40 text-3xl backdrop-blur">
              📣
            </div>

            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#0a2a5e]/80 sm:text-xs">
                Enrolment for the New Academic Year
              </p>

              <p className="mt-1.5 text-2xl font-extrabold leading-tight sm:text-3xl">
                Admissions <span className="text-red-600">Open</span>
              </p>

              <div className="mt-2.5 flex flex-wrap items-center justify-center gap-2.5 sm:justify-start">
                <span className="rounded-full border border-[#0a2a5e]/40 bg-white/50 px-4 py-1 text-sm font-semibold">
                  Jr KG
                </span>
                <span className="text-base font-bold">&amp;</span>
                <span className="rounded-full border border-[#0a2a5e]/40 bg-white/50 px-4 py-1 text-sm font-semibold">
                  Sr KG
                </span>
              </div>

              <p className="mt-2.5 text-xs font-medium text-[#0a2a5e]/80 sm:text-sm">
                Limited seats available. Visit us or contact the school office
                for details.
              </p>
            </div>
          </div>

          {/* CTA */}
          <div className="relative shrink-0">
            <span className="absolute inset-0 animate-ping rounded-full bg-[#0a2a5e] opacity-30" />
            <a
              href="/contact"
              className="group relative inline-flex items-center gap-2 rounded-full border-[3px] border-white bg-[#0a2a5e] px-7 py-3 text-base font-black text-white shadow-[0_8px_24px_rgba(10,42,94,0.45)] transition duration-300 hover:scale-105 hover:bg-[#071d4b] sm:text-lg"
            >
              Enquire Today
              <span className="transition-transform duration-300 group-hover:translate-x-1.5">
                →
              </span>
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}


// "use client";

// import React, { useState } from "react";

// const DIRS = ["/Academics/Kg/", "/Academics/KG/", "/academics/kg/"];
// const EXTS = ["webp", "png", "jpg", "jpeg"];

// function buildCandidates(file) {
//   const dot = file.lastIndexOf(".");
//   const base = dot > -1 ? file.slice(0, dot) : file;
//   const origExt = dot > -1 ? file.slice(dot + 1) : "webp";

//   const exts = [origExt, ...EXTS.filter((e) => e !== origExt)];
//   const names = [base, base.toLowerCase()];
//   const uniqueNames = [...new Set(names)];

//   const list = [];
//   for (const dir of DIRS) {
//     for (const name of uniqueNames) {
//       for (const ext of exts) {
//         list.push(encodeURI(`${dir}${name}.${ext}`));
//       }
//     }
//   }
//   return list;
// }

// function SafeImg({ file, alt = "", className = "", loading, fetchPriority }) {
//   const [candidates] = useState(() => buildCandidates(file));
//   const [idx, setIdx] = useState(0);

//   if (idx >= candidates.length) {
//     // Koi bhi path nahi mila -> placeholder
//     return (
//       <div
//         className={`flex items-center justify-center bg-yellow-100 text-2xl ${className}`}
//         title={`Image not found: ${file}`}
//         role="img"
//         aria-label={alt}
//       >
//         🖼️
//       </div>
//     );
//   }

//   return (
//     <img
//       src={candidates[idx]}
//       alt={alt}
//       className={className}
//       loading={loading}
//       fetchPriority={fetchPriority}
//       onError={() => setIdx((i) => i + 1)}
//     />
//   );
// }

// const learningCards = [
//   { image: "alphabet.webp", title: "Alphabet", sub: "(English & Urdu)" },
//   { image: "number.webp", title: "Numbers", sub: "(1 to 100)" },
//   { image: "shape.webp", title: "Shapes", sub: "& Colours" },
//   { image: "phonics.webp", title: "Phonics", sub: "& Reading" },
//   { image: "writing.webp", title: "Writing", sub: "Practice" },
//   { image: "art.webp", title: "Drawing", sub: "& Colouring" },
//   { image: "nature.webp", title: "Nature &", sub: "Environment" },
//   { image: "general.webp", title: "General", sub: "Awareness" },
// ];

// const facilities = [
//   { image: "Book.webp", title: "Digest /", sub: "Reference Book" },
//   { image: "clock.webp", title: "Extra Time", sub: "for Practice & Revision" },
//   { image: "teacher.webp", title: "Friendly &", sub: "Caring Teachers" },
//   { image: "safety.webp", title: "Safe & Comfortable", sub: "Learning Space" },
//   {
//     image: "Smallbatch.webp",
//     title: "Small Batch Size",
//     sub: "for Better Focus",
//   },
//   {
//     image: "child.webp",
//     title: "Child-Friendly",
//     sub: "& Well-Equipped Classroom",
//   },
// ];

// const approach = [
//   { image: "learn.webp", title: "Learn", sub: "Through Activities" },
//   { image: "explore.webp", title: "Explore", sub: "Through Practice" },
//   { image: "understand.webp", title: "Understand", sub: "With Examples" },
//   { image: "build.webp", title: "Build Confidence", sub: "Step by Step" },
// ];

// const highlights = [
//   { image: "learn.webp", title: "Play Based", sub: "Learning" },
//   { image: "reading.webp", title: "Activity Based", sub: "Classes" },
//   { image: "naturegrowth.webp", title: "Builds", sub: "Confidence" },
//   { image: "explore.webp", title: "Early Learning", sub: "Skills" },
//   { image: "understand.webp", title: "Prepares for", sub: "Higher Classes" },
// ];

// const activities = [
//   {
//     image: "ActivityWriting.png",
//     title: "Writing Practice",
//     sub: "(Letters, Words & Numbers)",
//   },
//   {
//     image: "ActivityHands.png",
//     title: "Hands-on Activities",
//     sub: "(Learning Through Play)",
//   },
//   {
//     image: "ActivityArt.png",
//     title: "Art & Craft",
//     sub: "(Creativity & Fine Motor Skills)",
//   },
// ];

// function SectionTitle({ children, className = "" }) {
//   return (
//     <div
//       className={`relative mx-auto mb-7 flex w-fit items-center justify-center ${className}`}
//     >
//       <span className="absolute -left-10 top-1/2 hidden h-[2px] w-8 -translate-y-1/2 bg-yellow-400 sm:block" />
//       <h2 className="relative rounded-full bg-[#071d4b] px-7 py-2 text-center text-xl font-black italic tracking-tight text-white shadow-lg sm:text-2xl">
//         {children}
//       </h2>
//       <span className="absolute -right-10 top-1/2 hidden h-[2px] w-8 -translate-y-1/2 bg-yellow-400 sm:block" />
//     </div>
//   );
// }

// function ImageCard({ image, title, sub }) {
//   return (
//     <div className="group rounded-2xl border border-yellow-300 bg-gradient-to-b from-white to-[#fffdf2] p-3 text-center shadow-[0_3px_10px_rgba(8,29,75,0.08)] transition duration-300 hover:-translate-y-1 hover:shadow-lg">
//       <div className="flex h-20 items-center justify-center sm:h-24">
//         <SafeImg
//           file={image}
//           alt={`${title} ${sub}`}
//           className="max-h-full max-w-full object-contain"
//           loading="lazy"
//         />
//       </div>
//       <h3 className="mt-2 text-sm font-extrabold leading-tight text-[#071d4b] sm:text-base">
//         {title}
//         <span className="block">{sub}</span>
//       </h3>
//     </div>
//   );
// }

// export default function KG() {
//   return (
//     <main className="min-h-screen overflow-hidden bg-white font-sans text-[#071d4b]">
//       {/* Hero */}
//       <section className="relative isolate overflow-hidden bg-white">
//         <div className="absolute -left-24 -top-28 -z-10 h-72 w-72 rounded-full border-[18px] border-yellow-400/90" />
//         <div className="mx-auto grid max-w-7xl items-center gap-4 px-4 pb-7 pt-8 sm:px-8 lg:grid-cols-[0.92fr_1.08fr] lg:gap-0 lg:py-10">
//           <div className="relative z-10 text-center lg:py-8 lg:text-left">
//             <div className="mb-5 inline-flex items-center gap-3 rounded-2xl bg-[#071d4b] px-5 py-3 text-white shadow-xl">
//               <span className="text-4xl">🎓</span>
//               <div className="text-left leading-none">
//                 <p className="text-4xl font-black italic tracking-tight sm:text-5xl">
//                   KG <span className="text-yellow-400">Classes</span>
//                 </p>
//                 <p className="mt-2 inline-block rounded-full bg-red-600 px-4 py-1 text-lg font-extrabold italic sm:text-xl">
//                   Jr KG &amp; Sr KG
//                 </p>
//               </div>
//             </div>
//             <h1 className="mx-auto max-w-xl text-3xl font-black leading-tight text-[#071d4b] sm:text-4xl lg:mx-0 lg:text-[2.7rem]">
//               A Strong Foundation for Your Child’s Bright Future
//             </h1>
//             <div className="mt-5 flex flex-wrap justify-center gap-x-6 gap-y-2 text-lg font-bold lg:justify-start">
//               <span>
//                 <b className="mr-1 text-red-600">✓</b> Play
//               </span>
//               <span>
//                 <b className="mr-1 text-red-600">✓</b> Learn
//               </span>
//               <span>
//                 <b className="mr-1 text-red-600">✓</b> Grow
//               </span>
//             </div>
//             <a
//               href="/contact"
//               className="mt-7 inline-flex rounded-full bg-red-600 px-7 py-3 text-lg font-black text-white shadow-lg transition hover:scale-105 hover:bg-red-700"
//             >
//               Enquire for Admission →
//             </a>
//           </div>
//           <div className="relative">
//             <div className="absolute -right-12 top-8 h-4/5 w-3/4 rounded-[45%] bg-yellow-400/80 blur-2xl" />
//             <SafeImg
//               file="HeroSection.png"
//               alt="Happy children at Scholar Point KG classes"
//               className="relative z-10 mx-auto max-h-[470px] w-full rounded-[2rem] object-cover object-center shadow-xl"
//               fetchPriority="high"
//             />
//           </div>
//         </div>
//       </section>

//       {/* Highlights strip */}
//       <section className="bg-[#071d4b] py-5 text-white">
//         <div className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-4 sm:grid-cols-3 lg:grid-cols-5 lg:px-8">
//           {highlights.map((item) => (
//             <div
//               key={item.title}
//               className="flex items-center justify-center gap-3 border-white/20 px-2 text-center sm:border-r last:border-r-0"
//             >
//               <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-yellow-400 p-2">
//                 <SafeImg
//                   file={item.image}
//                   alt=""
//                   className="h-full w-full object-contain"
//                 />
//               </div>
//               <p className="text-sm font-extrabold leading-tight sm:text-base">
//                 {item.title}
//                 <span className="block">{item.sub}</span>
//               </p>
//             </div>
//           ))}
//         </div>
//       </section>

//       {/* Learning topics and curriculum */}
//       <section className="mx-auto max-w-7xl px-4 py-12 sm:px-8 lg:py-16">
//         <div className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-10">
//           <div>
//             <SectionTitle>
//               What Will Your Child{" "}
//               <span className="text-yellow-400">Learn?</span>
//             </SectionTitle>
//             <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
//               {learningCards.map((card) => (
//                 <ImageCard key={card.image} {...card} />
//               ))}
//             </div>
//           </div>
//           <div className="rounded-[2rem] border-2 border-yellow-300 bg-[#fffdf5] p-5 shadow-sm sm:p-7">
//             <h2 className="mb-5 rounded-full bg-[#071d4b] px-5 py-3 text-center text-2xl font-black italic text-white">
//               Our KG <span className="text-yellow-400">Curriculum</span>
//             </h2>
//             <ul className="space-y-3">
//               {[
//                 <>
//                   Language Development{" "}
//                   <span className="block text-sm font-semibold">
//                     (English &amp; Urdu)
//                   </span>
//                 </>,
//                 "Number Sense & Counting",
//                 "Recognition of Shapes & Colours",
//                 "Picture Reading & Vocabulary",
//                 "Rhymes, Poems & Stories",
//                 "Art, Craft & Creativity",
//                 "Everyday Life Skills (Good Habits, Sharing, Cleanliness, etc.)",
//               ].map((item, i) => (
//                 <li
//                   key={i}
//                   className="flex gap-3 border-b border-yellow-200 pb-2 text-base font-extrabold leading-snug text-[#071d4b] sm:text-lg"
//                 >
//                   <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-yellow-400 text-lg font-black">
//                     ✓
//                   </span>
//                   <span>{item}</span>
//                 </li>
//               ))}
//             </ul>
//             <SafeImg
//               file="Book.webp"
//               alt="Books"
//               className="ml-auto mt-3 h-16 object-contain"
//             />
//           </div>
//         </div>
//       </section>

//       {/* Teaching approach */}
//       <section className="bg-[#fffdf5] px-4 py-12 sm:px-8">
//         <div className="mx-auto max-w-7xl">
//           <SectionTitle>
//             Our <span className="text-yellow-400">Teaching Approach</span>
//           </SectionTitle>
//           <div className="grid grid-cols-2 gap-5 md:grid-cols-4">
//             {approach.map((item, i) => (
//               <div
//                 key={item.title}
//                 className="relative flex flex-col items-center text-center"
//               >
//                 <div className="flex h-32 w-32 flex-col items-center justify-center rounded-full border-2 border-yellow-300 bg-white p-4 shadow-sm sm:h-40 sm:w-40">
//                   <SafeImg
//                     file={item.image}
//                     alt=""
//                     className="mb-2 h-12 w-12 object-contain sm:h-14 sm:w-14"
//                   />
//                   <p className="text-sm font-black leading-tight sm:text-base">
//                     {item.title}
//                     <span className="block">{item.sub}</span>
//                   </p>
//                 </div>
//                 {i !== approach.length - 1 && (
//                   <span className="absolute -right-4 top-1/2 hidden -translate-y-1/2 text-3xl font-black text-yellow-500 md:block">
//                     ›
//                   </span>
//                 )}
//               </div>
//             ))}
//           </div>
//         </div>
//       </section>

//       {/* Facilities */}
//       <section className="mx-auto max-w-7xl px-4 py-12 sm:px-8">
//         <SectionTitle>
//           Our <span className="text-yellow-400">Facilities</span>
//         </SectionTitle>
//         <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
//           {facilities.map((card) => (
//             <ImageCard key={card.image} {...card} />
//           ))}
//         </div>
//       </section>

//       {/* Activities */}
//       {/* Activities */}
//       <section className="bg-gradient-to-b from-white via-[#fffdf5] to-white px-4 py-12 sm:px-8">
//         <div className="mx-auto max-w-7xl">
//           <SectionTitle>
//             Learning <span className="text-yellow-400">Activities</span>
//           </SectionTitle>
//           <div className="grid gap-5 md:grid-cols-3">
//             {activities.map((item) => (
//               <article
//                 key={item.image}
//                 className="group relative aspect-[4/3] overflow-hidden rounded-3xl border-2 border-yellow-300 bg-[#071d4b] shadow-md transition hover:-translate-y-1 hover:shadow-xl"
//               >
//                 {/* Image: upar se 12% bahar khiski hui, taaki white patti card ke bahar chali jaye */}
//                 <SafeImg
//                   file={item.image}
//                   alt={item.title}
//                   className="absolute inset-x-0 -top-[12%] h-[112%] w-full object-cover object-bottom transition duration-500 group-hover:scale-105"
//                   loading="lazy"
//                 />
//                 <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#071d4b] via-[#071d4b]/85 to-transparent px-4 pb-4 pt-14 text-center text-white">
//                   <h3 className="text-lg font-black">{item.title}</h3>
//                   <p className="text-sm font-semibold text-yellow-200">
//                     {item.sub}
//                   </p>
//                 </div>
//               </article>
//             ))}
//           </div>
//         </div>
//       </section>

//       <section
//         id="admission"
//         className="relative mx-3 mb-3 overflow-hidden rounded-3xl bg-[#ffc41f] px-4 py-12 text-[#0a2a5e] shadow-xl sm:mx-6"
//       >
//         {/* Subtle decorative rings */}
//         <div className="absolute -left-20 -top-24 h-64 w-64 rounded-full border-[14px] border-white/40" />
//         <div className="absolute -bottom-20 -right-16 h-56 w-56 rounded-full border-[12px] border-[#0a2a5e]/10" />

//         <div className="relative mx-auto flex max-w-7xl flex-col items-center justify-between gap-8 text-center md:flex-row md:text-left">
//           {/* Left content */}
//           <div className="flex flex-col items-center gap-5 sm:flex-row">
//             <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full border border-[#0a2a5e]/30 bg-white/40 text-4xl backdrop-blur">
//               📣
//             </div>

//             <div>
//               <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#0a2a5e]/80">
//                 Enrolment for the New Academic Year
//               </p>

//               <p className="mt-2 text-3xl font-extrabold leading-tight sm:text-4xl">
//                 Admissions <span className="text-red-600">Open</span>
//               </p>

//               <div className="mt-3 flex flex-wrap items-center justify-center gap-3 sm:justify-start">
//                 <span className="rounded-full border border-[#0a2a5e]/40 bg-white/50 px-5 py-1.5 text-base font-semibold">
//                   Jr KG
//                 </span>
//                 <span className="text-lg font-bold">&amp;</span>
//                 <span className="rounded-full border border-[#0a2a5e]/40 bg-white/50 px-5 py-1.5 text-base font-semibold">
//                   Sr KG
//                 </span>
//               </div>

//               <p className="mt-3 text-sm font-medium text-[#0a2a5e]/80 sm:text-base">
//                 Limited seats available. Visit us or contact the school office
//                 for details.
//               </p>
//             </div>
//           </div>

//           {/* CTA */}
//           <div className="relative">
//             <span className="absolute inset-0 animate-ping rounded-full bg-[#0a2a5e] opacity-30" />
//             <a
//               href="/contact"
//               className="group relative inline-flex items-center gap-2 rounded-full border-4 border-white bg-[#0a2a5e] px-9 py-4 text-xl font-black text-white shadow-[0_10px_30px_rgba(10,42,94,0.5)] transition duration-300 hover:scale-110 hover:bg-[#071d4b]"
//             >
//               Enquire Today
//               <span className="transition-transform duration-300 group-hover:translate-x-2">
//                 →
//               </span>
//             </a>
//           </div>
//         </div>
//       </section>
//     </main>
//   );
// }
