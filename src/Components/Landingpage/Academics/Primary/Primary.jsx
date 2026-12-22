import Image from "next/image";
import { Poppins } from "next/font/google";
import TopBar from "../../../../Components/Landingpage/Layout/TopBar/TopBar";
import Navbar from "../../../../Components/Landingpage/Layout/Navbar/Navbar";
import Footer from "../../../../Components/Landingpage/Layout/Footer/Footer";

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
    <>
    <TopBar />
    <Navbar />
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
    <Footer />
    </> 
  );
}
