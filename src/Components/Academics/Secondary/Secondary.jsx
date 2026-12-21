import Image from "next/image";
import { Poppins } from "next/font/google";

const poppins = Poppins({ subsets: ["latin"], weight: ["400", "500", "600", "700", "800"] });

const P = "/Academics/Secondary/";
const ENQUIRY_LINK = "#"; // yahan apna form / WhatsApp link daalein

const highlights = ["Concept Clarity", "Strong Academics", "Regular Practice", "Exam Readiness"];

const goals = [
  ["LearnIcon.webp", "Learn Concepts"],
  ["ProgressIcon.webp", "Practice Regularly"],
  ["SmallBatchIcon.webp", "Clear Doubts"],
  ["AssessmentIcon.webp", "Build Confidence"],
  ["RegularAssessmentIcon.png", "Perform Better"],
];

const subjects = [
  ["ReadingIcon.webp", "English", "Language & Literature"],
  ["UrduIcon.webp", "Urdu", "Language & Literature"],
  ["MathematicsIcon.webp", "Mathematics", "Concepts & Problem Solving"],
  ["ScienceIcon.webp", "Science", "Physics, Chemistry & Biology"],
  ["SocialStudiesIcon.webp", "Social Studies", "History, Geography, Civics & Economics"],
  ["WritingPracticeIcon.png", "Grammar & Writing", "Practice & Expression"],
  ["ExtraPracticeIcon.webp", "Revision & Practice", "Worksheets, Tests & Previous Papers"],
  ["LearnIcon.webp", "General Awareness", "Current Affairs & Basic GK"],
];

const includes = [
  "Topic-wise Concept Teaching", "Writing & Grammar Practice", "Maths Problem Solving",
  "Science with Clear Concepts", "Social Studies with Explanation",
  "Regular Worksheets & Class Tests", "Chapter-wise Revision", "Doubt Solving & Extra Practice",
];

const steps = [
  ["TeacherIcon.png", "Explain Clearly"],
  ["SettingsIcon.png", "Practice Extensively"],
  ["SmallBatchIcon.webp", "Clear Doubts"],
  ["AssessmentIcon.webp", "Test & Assess Regularly"],
  ["ProgressIcon.webp", "Build Exam Confidence"],
];

const facilities = [
  ["ReferenceBooksIcon.png", "Digest / Reference Book"],
  ["ExtraPracticeIcon.webp", "Extra Time for Self Study & Revision"],
  ["TeacherIcon.png", "Experienced & Supportive Teachers"],
  ["SafeLearningIcon.png", "Safe & Comfortable Learning Space"],
  ["SmallBatchIcon.webp", "Small Batch Size for Better Focus"],
  ["RegularAssessmentIcon.png", "Regular Assessment & Feedback"],
];

const activities = [
  ["ActivityWriting.png", "Practice Worksheets", "All Subjects"],
  ["ActivityHandsonLearning.png", "Chapter Revision", "Key Concepts & MCQs"],
  ["ActivityReading.png", "Test Preparation", "Topic-wise & Unit Tests"],
  ["ActivityComputerLearning.png", "Exam Ready Approach", "Practice & Performance"],
];

function Icon({ file, size = 56 }) {
  return (
    <Image src={P + file} alt="" width={size} height={size}
      className="mx-auto object-contain" style={{ width: size, height: size }} />
  );
}

function Heading({ children }) {
  return (
    <h2 className="mx-auto mb-7 w-fit -skew-x-6 rounded-lg border-b-4 border-[#ffc400] bg-[#0b2261] px-8 py-2 text-center text-xl font-bold text-white md:text-2xl">
      {children}
    </h2>
  );
}

const card = "rounded-2xl border-2 border-[#ffe28a] bg-white p-4 text-center";
const wrap = "mx-auto max-w-6xl px-4";

export default function SecondaryClassesPage() {
  return (
    <main className={`${poppins.className} overflow-hidden bg-[#fffdf5] text-[#0b2261]`}>
      {/* Hero */}
      <section className={`${wrap} grid items-center gap-8 py-10 lg:grid-cols-[1fr_1.4fr]`}>
        <div className="text-center lg:text-left">
          <div className="rounded-[2rem] border-b-8 border-[#ffc400] bg-[#0b2261] p-7 text-white">
            <p className="text-4xl" aria-hidden="true">🎓</p>
            <h1 className="text-5xl font-extrabold leading-tight md:text-6xl">
              Secondary <span className="block text-[#ffc400]">Classes</span>
            </h1>
            <p className="mt-3 inline-block rounded-xl bg-[#d81f26] px-6 py-2 text-2xl font-bold">Class 5 to 9</p>
          </div>
          <p className="mt-4 text-xl font-semibold">Build a Strong Foundation for SSC (Class 10)</p>
        </div>

        <div>
          <Image src={P + "Hero.png"} alt="Secondary class students with books" width={900} height={600}
            priority className="h-auto w-full rounded-3xl" />
          <ul className="mt-4 grid grid-cols-2 gap-3">
            {highlights.map((h) => (
              <li key={h} className="flex items-center gap-2 rounded-full bg-white px-3 py-2 text-sm font-semibold shadow">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#d81f26] text-white">✓</span>
                {h}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Goals strip */}
      <section className="border-y-4 border-[#ffc400] bg-[#0b2261] py-5 text-white">
        <ul className={`${wrap} grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5`}>
          {goals.map(([icon, label]) => (
            <li key={label} className="flex items-center gap-3">
              <span className="rounded-full bg-white p-2"><Icon file={icon} size={32} /></span>
              <span className="font-semibold">{label}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Subjects + Includes */}
      <section className={`${wrap} grid gap-10 py-12 lg:grid-cols-[1.4fr_1fr]`}>
        <div>
          <Heading>Subjects <span className="text-[#ffc400]">We Cover</span></Heading>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {subjects.map(([icon, name, note]) => (
              <li key={name} className={card}>
                <Icon file={icon} />
                <h3 className="mt-2 text-sm font-bold">{name}</h3>
                <p className="text-xs">({note})</p>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <Heading>Our Classes <span className="text-[#ffc400]">Include</span></Heading>
          <ul className="rounded-2xl border-2 border-[#ffe28a] bg-white px-5 py-2">
            {includes.map((item) => (
              <li key={item} className="flex items-center gap-3 border-b border-dashed border-[#ffe28a] py-2.5 text-sm font-semibold last:border-0">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#ffc400]">✓</span>
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Teaching approach */}
      <section className={`${wrap} pb-12`}>
        <Heading>Our <span className="text-[#ffc400]">Teaching</span> Approach</Heading>
        <div className="flex flex-col items-center gap-8 lg:flex-row">
          <div className="relative h-56 w-56 shrink-0 overflow-hidden rounded-full border-8 border-[#ffc400]">
            <Image src={P + "ActivityWriting.png"} alt="Student writing in class" fill sizes="224px" className="object-cover" />
          </div>
          <ol className="grid w-full grid-cols-2 gap-4 sm:grid-cols-5">
            {steps.map(([icon, label], i) => (
              <li key={label} className="relative flex aspect-square flex-col items-center justify-center rounded-full border-2 border-[#ffc400] bg-white p-3 text-center">
                <Icon file={icon} size={44} />
                <span className="mt-2 text-xs font-bold">{label}</span>
                {i < steps.length - 1 && (
                  <span aria-hidden="true" className="absolute -right-4 hidden text-xl font-bold text-[#ffc400] sm:block">›</span>
                )}
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Facilities */}
      <section className={`${wrap} pb-12`}>
        <Heading>Our <span className="text-[#ffc400]">Facilities</span></Heading>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {facilities.map(([icon, label]) => (
            <li key={label} className={card}>
              <Icon file={icon} />
              <p className="mt-2 text-sm font-semibold">{label}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* Activities */}
      <section className={`${wrap} pb-12`}>
        <Heading>Learning <span className="text-[#ffc400]">Activities</span></Heading>
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {activities.map(([img, title, note]) => (
            <li key={title}>
              <div className="relative aspect-[4/3] overflow-hidden rounded-2xl">
                <Image src={P + img} alt={title} fill sizes="(min-width:1024px) 25vw, (min-width:640px) 50vw, 100vw" className="object-cover" />
              </div>
              <div className="relative mx-3 -mt-5 rounded-2xl bg-[#0b2261] p-3 text-center text-white">
                <h3 className="text-sm font-bold">{title}</h3>
                <p className="text-xs">({note})</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* Admission */}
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
          <span className="rounded-full border border-[#0a2a5e]/40 bg-white/50 px-4 py-1 text-sm font-semibold">Class 5 to 9</span>
          <span className="rounded-full border border-[#0a2a5e]/40 bg-white/50 px-4 py-1 text-sm font-semibold">Secondary Section</span>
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