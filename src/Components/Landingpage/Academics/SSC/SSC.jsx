import TopBar from "../../../../Components/Landingpage/Layout/TopBar/TopBar";
import Navbar from "../../../../Components/Landingpage/Layout/Navbar/Navbar";
import Footer from "../../../../Components/Landingpage/Layout/Footer/Footer";

const BASE = "/Academics/SSC/";
const src = (name) => `${BASE}${name}.webp`;

const subjects = [
  ["English", "Language & Literature", "ReadingIcon"],
  ["Urdu", "Language & Literature", "UrduIcon"],
  ["Mathematics", "Algebra, Geometry & Trigonometry", "MathematicsIcon"],
  ["Science", "Physics, Chemistry & Biology", "ScienceIcon"],
  ["Social Studies", "History, Geography & Political Science", "SocialStudiesIcon"],
];

const classesInclude = [
  "Complete SSC syllabus coverage",
  "Chapter-wise detailed teaching",
  "Important questions & practice",
  "Previous year board papers",
  "Regular unit & mock tests",
  "Answer writing practice",
  "Exam strategy & time management",
];

const approach = [
  ["Concept Build Up", "ConceptIcon"],
  ["Practice Extensively", "SmallBatchIcon"],
  ["Clear Doubt Solving", "LearnIcon"],
  ["Regular Tests & Analysis", "AssessmentIcon"],
  ["Score Improvement", "ProgressIcon"],
];

const facilities = [
  ["Digest / Reference Books", "Reference"],
  ["Extra Time for Revision & Practice", "ExtraPracticeIcon"],
  ["Experienced Subject Teachers", "TeacherIcon"],
  ["Quiet & Comfortable Study Space", "SafeLearningIcon"],
  ["Small Batch Size for Better Focus", "SmallBatchIcon"],
  ["Regular Assessment & Feedback", "RegularAssessment"],
];

const strip = [
  ["Focus on Board Exams", "TargetIcon"],
  ["Concept Clarity", "StackIcon"],
  ["Score Improvement", "ProgressIcon"],
  ["Achieve Your Best", "TrophyIcon"],
];

const card =
  "rounded-xl border-2 border-yellow-200 bg-gradient-to-b from-white to-yellow-50 p-3 text-center shadow-sm transition hover:border-yellow-400 hover:shadow-md motion-safe:hover:-translate-y-0.5";

function SectionTitle({ children }) {
  return (
    <div className="mb-6 flex items-center justify-center gap-3 sm:mb-8">
      <span className="hidden h-[3px] flex-1 rounded-full bg-yellow-400 md:block" />
      <h2 className="rounded-full bg-[#071d50] px-6 py-2.5 text-center text-lg font-black italic text-white shadow-md sm:text-xl lg:text-2xl">
        {children}
      </h2>
      <span className="hidden h-[3px] flex-1 rounded-full bg-yellow-400 md:block" />
    </div>
  );
}

export default function SSCPage() {
  return (
    <>
    <TopBar />
    <Navbar />
    <main className="min-h-screen overflow-hidden bg-white font-sans text-[#071d50]">
      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-gradient-to-br from-white via-[#fffdf5] to-yellow-50">
        <div className="absolute -left-16 -top-16 h-40 w-40 rounded-full border-[14px] border-yellow-400/80 sm:h-52 sm:w-52" />
        <div className="absolute -right-16 -top-8 h-44 w-44 rounded-full bg-[#071d50] sm:h-56 sm:w-56" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-8 px-4 py-10 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div className="text-center lg:text-left">
            <h1 className="inline-block rounded-3xl border-[6px] border-yellow-400 bg-[#071d50] px-8 py-4 text-left text-4xl font-black italic leading-none text-white shadow-lg lg:text-5xl">
              Class 10
              <span className="mt-1 block text-yellow-400">SSC Board</span>
            </h1>
            <p className="mx-auto mt-4 max-w-md text-lg font-bold italic lg:mx-0 lg:text-xl">
              Complete Guidance for Board Examination
            </p>
            <ul className="mt-5 flex flex-wrap justify-center gap-2 text-xs font-extrabold sm:text-sm lg:justify-start">
              {["Complete Syllabus", "Chapter-wise Practice", "Revision & Test Series", "Board Exam Preparation"].map((item) => (
                <li key={item} className="rounded-full bg-white px-4 py-1.5 shadow-md">✓ {item}</li>
              ))}
            </ul>
            <a href="#admission" className="mt-6 inline-flex rounded-full bg-red-600 px-7 py-3 text-lg font-black text-white shadow-lg transition hover:bg-red-700">
              Enquire for Admission ➜
            </a>
          </div>
          <div className="relative mx-auto w-full max-w-xl">
            <div className="absolute -inset-2 rotate-2 rounded-[2rem] bg-yellow-400" />
            <img src={`${BASE}Hero.png`} alt="Class 10 students holding books" className="relative h-[260px] w-full rounded-[1.75rem] bg-white object-contain shadow-xl sm:h-[360px]" />
          </div>
        </div>
      </section>

      {/* Feature strip */}
      <section className="bg-[#071d50] px-4 py-4 text-white">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-3 sm:grid-cols-4">
          {strip.map(([title, icon]) => (
            <div key={title} className="flex items-center justify-center gap-2 text-center text-sm font-extrabold sm:text-base">
              <img src={src(icon)} alt="" className="h-10 w-10 object-contain" />
              {title}
            </div>
          ))}
        </div>
      </section>

      {/* Subjects and classes include */}
      <section className="mx-auto grid max-w-6xl gap-10 px-4 py-10 sm:px-6 sm:py-12 lg:grid-cols-[1.15fr_0.85fr] lg:gap-8 lg:px-8">
        <div>
          <SectionTitle>SSC Subjects</SectionTitle>
          <div className="flex flex-wrap justify-center gap-3">
            {subjects.map(([name, detail, icon]) => (
              <div key={name} className={`${card} w-[calc(50%-0.5rem)] sm:w-[calc(33.333%-0.5rem)]`}>
                <img src={src(icon)} alt="" className="mx-auto h-14 w-14 object-contain" />
                <h3 className="mt-2 text-sm font-black sm:text-[15px]">{name}</h3>
                <p className="mt-1 text-xs font-medium leading-snug text-slate-600">{detail}</p>
              </div>
            ))}
          </div>
        </div>
        <div>
          <SectionTitle>Our Classes Include</SectionTitle>
          <ul className="rounded-3xl border-2 border-yellow-300 bg-gradient-to-br from-white to-yellow-50 p-5 shadow-md">
            {classesInclude.map((item) => (
              <li key={item} className="flex items-center gap-3 border-b border-yellow-100 py-2 text-sm font-semibold text-slate-800 last:border-0 sm:text-base">
                <span aria-hidden="true" className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-yellow-400 font-black">✓</span>
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Teaching approach */}
      <section className="bg-[#fffdf5] px-4 py-10 sm:px-6 sm:py-12">
        <div className="mx-auto max-w-6xl">
          <SectionTitle>Our Teaching Approach</SectionTitle>
          <ol className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {approach.map(([title, icon], index) => (
              <li key={title} className="relative flex flex-col items-center rounded-2xl border-2 border-yellow-200 bg-white px-3 py-5 text-center shadow-sm">
                <img src={src(icon)} alt="" className="h-14 w-14 object-contain" />
                <h3 className="mt-3 text-sm font-black leading-tight">{title}</h3>
                {index < approach.length - 1 && (
                  <span aria-hidden="true" className="absolute -right-3.5 top-1/2 z-10 hidden -translate-y-1/2 text-2xl font-black text-yellow-500 lg:block">›</span>
                )}
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Facilities */}
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <SectionTitle>Our Facilities</SectionTitle>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {facilities.map(([title, icon]) => (
            <div key={title} className={card}>
              <img src={src(icon)} alt="" className="mx-auto h-12 w-16 object-contain" />
              <h3 className="mt-2 text-xs font-black leading-tight sm:text-[13px]">{title}</h3>
            </div>
          ))}
        </div>
      </section>

      {/* Goal */}
      <section className="bg-[#fffdf5] px-4 py-10">
        <div className="mx-auto max-w-4xl text-center">
          <SectionTitle>Our Goal</SectionTitle>
          <img src={src("TrophyIcon")} alt="" className="mx-auto h-16 object-contain" />
          <p className="mt-3 text-2xl font-black italic sm:text-3xl">
            Help Students <span className="text-red-600">Score Better</span> in SSC Board
          </p>
          <p className="mt-3 font-extrabold">Prepare • Practice • Revise • Perform</p>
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
                <span className="rounded-full border border-[#0a2a5e]/40 bg-white/50 px-4 py-1 text-sm font-semibold">Class 10</span>
                <span className="rounded-full border border-[#0a2a5e]/40 bg-white/50 px-4 py-1 text-sm font-semibold">SSC Board</span>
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
    <Footer />
    </>
  );
}