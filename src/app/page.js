import Image from "next/image";
import { Poppins } from "next/font/google";
import {
  Check,
  ChevronRight,
  ArrowRight,
  GraduationCap,
  Users,
  Trophy,
  Star,
} from "lucide-react";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const A = "/Home/";

/* Ek hi container size poore page ke liye (normal website width) */
const CONTAINER = "mx-auto w-full max-w-6xl px-4 sm:px-6";

/* ---------- Content ---------- */
const features = [
  ["20_expert_faculty_icon.png", "Experienced Teachers", "Subject Experts for Better Results"],
  ["09_open_book_icon.png", "Concept-Based Learning", "Clear Concepts & Strong Basics"],
  ["10_assessment_checklist_icon.png", "Regular Tests", "Unit Tests & Practice Papers"],
  ["15_doubt_support_headset.png", "Doubt Solving", "Personal Attention & Support"],
];

const processSteps = [
  ["06_teaching_chat_icon.png", "Step 1", "Inquiry", "You contact us or fill the enquiry form.", "bg-emerald-50"],
  ["07_student_profile_icon.png", "Step 2", "Understand Needs", "We understand your requirements and goals.", "bg-orange-50"],
  ["08_group_learning_icon.png", "Step 3", "Tutor Assignment", "We assign the best suitable tutor for you.", "bg-purple-50"],
  ["09_open_book_icon.png", "Step 4", "Start Learning", "Classes begin as per your preferred schedule.", "bg-sky-50"],
  ["10_assessment_checklist_icon.png", "Step 5", "Regular Assessment", "Regular tests and feedback for continuous improvement.", "bg-green-50"],
  ["11_growth_chart_icon.png", "Step 6", "Better Results", "Concept clarity, confidence and academic success.", "bg-pink-50"],
];

const stats = [
  { icon: Users, value: "500+", label: "Happy Students" },
  { icon: GraduationCap, value: "10+", label: "Years of Experience" },
  { icon: Trophy, value: "95%+", label: "Success Rate" },
  { icon: Star, value: "100%", label: "Student Satisfaction" },
];

const classes = [
  {
    title: "KG",
    subtitle: "(Jr. KG & Sr. KG)",
    image: "02_kg_student_abc_blocks.png",
    points: ["Foundation Building", "Phonics & Reading", "Writing Skills", "Activity Based Learning"],
    tone: "navy",
  },
  {
    title: "1st to 5th Class",
    image: "03_primary_student_writing.png",
    points: ["Strong Basic Concepts", "All Subjects", "Worksheets & Practice", "Regular Tests"],
    tone: "yellow",
  },
  {
    title: "6th to 10th Class",
    image: "04_secondary_student_writing.png",
    points: ["Subject-Wise Study", "Board Exam Preparation", "Notes & Practice Papers", "Regular Tests & Analysis"],
    tone: "navy",
  },
];

const mediums = [
  ["16_english_medium_badge.png", "English", "Medium"],
  ["17_urdu_medium_badge.png", "Urdu", "Medium"],
  ["18_semi_english_medium.png", "Semi-English", "Medium"],
];

const benefits = [
  ["19_quality_award_icon.png", "Quality Education"],
  ["20_expert_faculty_icon.png", "Expert Faculty"],
  ["10_assessment_checklist_icon.png", "Regular Tests & Assessments"],
  ["11_growth_chart_icon.png", "Better Results"],
  ["08_group_learning_icon.png", "Friendly Learning Environment"],
];

/* ---------- Small building blocks ---------- */
function SectionTitle({ children, variant = "navy" }) {
  const pill =
    variant === "yellow"
      ? "bg-[#ffc41f] text-[#0a2a5e]"
      : "bg-[#0a2a5e] text-white";
  return (
    <div className="mb-6 flex items-center justify-center gap-3 sm:gap-4">
      <span className="hidden h-[3px] w-12 rounded-full bg-[#ffc41f] sm:block lg:w-28" />
      <h2 className={`rounded-full px-5 py-2 text-center text-base font-bold shadow-md sm:px-7 sm:text-xl lg:text-2xl ${pill}`}>
        {children}
      </h2>
      <span className="hidden h-[3px] w-12 rounded-full bg-[#ffc41f] sm:block lg:w-28" />
    </div>
  );
}

function TickItem({ children, tone }) {
  return (
    <li className="flex items-center gap-2 text-xs font-medium text-slate-800 sm:text-[13px]">
      <span
        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${
          tone === "yellow" ? "bg-[#ffc41f] text-[#0a2a5e]" : "bg-[#0a2a5e] text-white"
        }`}
      >
        <Check className="h-3 w-3" strokeWidth={3.5} />
      </span>
      {children}
    </li>
  );
}

/* ---------- Page ---------- */
export default function Page() {
  return (
    <main className={`${poppins.className} min-h-screen overflow-x-hidden bg-white text-[#0a2a5e]`}>

      {/* Hero */}
      <section id="home" className="relative bg-[#0a2a5e]">
        {/* yellow corner wedges */}
        <div className="absolute bottom-0 left-0 h-10 w-24 bg-[#ffc41f] [clip-path:polygon(0_100%,0_20%,100%_100%)] sm:h-12 sm:w-28" />
        <div className="absolute bottom-0 right-0 h-10 w-24 bg-[#ffc41f] [clip-path:polygon(100%_100%,100%_20%,0_100%)] sm:h-12 sm:w-28" />

        <div className={`${CONTAINER} grid items-center gap-8 pb-24 pt-10 md:grid-cols-2 md:gap-10 md:pb-28 md:pt-12`}>
          <div className="relative z-10 text-center text-white md:text-left">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#ffc41f] px-4 py-1.5 text-sm font-bold text-[#0a2a5e] sm:px-5 sm:text-base">
              <GraduationCap className="h-5 w-5" />
              KG TO 10<sup className="text-[10px]">th</sup> CLASS
            </span>

            <h1 className="mt-5 text-4xl font-extrabold leading-[1.1] sm:text-5xl lg:text-6xl">
              Welcome to
              <span className="block text-[#ffc41f]">Scholar Point</span>
            </h1>
            <p className="mx-auto mt-4 max-w-md text-sm leading-6 text-white/95 sm:text-base md:mx-0">
              A trusted coaching institute providing quality education from KG to 10<sup>th</sup> Class in English, Urdu &amp; Semi-English Medium.
            </p>

            <ul className="mt-5 flex flex-wrap items-center justify-center gap-y-2 text-xs font-medium sm:text-sm md:justify-start">
              {["SSC State Board", "Experienced Teachers", "Personal Attention"].map((t, i) => (
                <li key={t} className={`flex items-center gap-1.5 ${i > 0 ? "ml-3 border-l border-white/40 pl-3" : ""}`}>
                  <Check className="h-4 w-4 rounded-full border border-[#ffc41f] p-0.5 text-[#ffc41f]" strokeWidth={3} />
                  {t}
                </li>
              ))}
            </ul>

            <div className="mt-6 flex flex-wrap justify-center gap-3 md:justify-start">
              <a
                href="#contact"
                className="flex items-center gap-2 rounded-full bg-[#ffc41f] px-6 py-2.5 text-sm font-bold text-[#0a2a5e] shadow-lg transition hover:bg-[#ffd24d] sm:px-7 sm:text-base"
              >
                Enroll Now <ChevronRight className="h-4 w-4" strokeWidth={3} />
              </a>
              <a
                href="#classes"
                className="rounded-full border-2 border-white px-6 py-2.5 text-sm font-semibold transition hover:bg-white hover:text-[#0a2a5e] sm:px-7 sm:text-base"
              >
                Explore Classes
              </a>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-md md:max-w-none">
            <div className="absolute -right-3 -top-3 h-full w-full rounded-tl-[100px] border-[8px] border-b-0 border-r-0 border-[#ffc41f]" />
            <div className="relative overflow-hidden rounded-tl-[90px] bg-white shadow-2xl">
              <Image
                src={`${A}01_hero_students.png`}
                alt="Scholar Point students"
                width={900}
                height={700}
                priority
                className="h-[240px] w-full object-cover sm:h-[300px] lg:h-[340px]"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Feature strip */}
      <section className={`${CONTAINER} relative z-10 -mt-14 sm:-mt-16`}>
        <div className="grid grid-cols-1 gap-4 rounded-2xl bg-white p-4 shadow-[0_10px_40px_rgba(10,42,94,0.18)] sm:grid-cols-2 lg:grid-cols-4 lg:gap-0">
          {features.map(([img, title, desc]) => (
            <div key={title} className="flex items-center gap-3 px-2 lg:border-r lg:border-slate-200 lg:last:border-0">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#fff4cc] p-2.5 sm:h-14 sm:w-14">
                <Image src={`${A}${img}`} alt="" width={64} height={64} className="h-full w-full object-contain" />
              </span>
              <div>
                <h3 className="text-sm font-bold leading-tight">{title}</h3>
                <p className="mt-0.5 text-xs leading-snug text-slate-600">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Teaching process */}
      <section id="about" className={`${CONTAINER} pb-10 pt-12`}>
        <SectionTitle>Our Simple Teaching Process</SectionTitle>
        <p className="-mt-3 mb-8 text-center text-xs font-medium text-slate-700 sm:text-sm">
          A step-by-step learning journey for concept clarity and better results.
        </p>
        <div className="grid grid-cols-2 gap-x-3 gap-y-6 md:grid-cols-3 lg:grid-cols-6 lg:gap-x-4">
          {processSteps.map(([img, step, title, desc, bg], i) => (
            <div key={step} className="relative flex flex-col items-center">
              <span className={`z-10 -mb-7 flex h-14 w-14 items-center justify-center rounded-full p-3 shadow-sm ring-1 ring-black/5 sm:h-16 sm:w-16 ${bg}`}>
                <Image src={`${A}${img}`} alt="" width={64} height={64} className="h-full w-full object-contain" />
              </span>
              <div className="w-full flex-1 rounded-xl bg-[#fff6d6] px-3 pb-4 pt-9 text-center">
                <p className="text-xs font-bold sm:text-sm">{step}</p>
                <h3 className="text-sm font-bold leading-tight">{title}</h3>
                <p className="mt-1 text-[11px] leading-snug text-slate-700">{desc}</p>
              </div>
              {i < processSteps.length - 1 && (
                <ArrowRight className="absolute -right-3.5 top-5 z-20 hidden h-4 w-4 lg:block" strokeWidth={2.5} />
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Success in numbers */}
      <section className={CONTAINER}>
        <div className="rounded-2xl bg-[#0a2a5e] px-4 py-6 text-white shadow-lg">
          <div className="mb-5 flex items-center justify-center gap-3">
            <span className="hidden h-[3px] w-12 bg-[#ffc41f] sm:block" />
            <h2 className="text-lg font-bold sm:text-2xl">Our Success in Numbers</h2>
            <span className="hidden h-[3px] w-12 bg-[#ffc41f] sm:block" />
          </div>
          <div className="grid grid-cols-2 gap-y-5 text-center md:grid-cols-4">
            {stats.map(({ icon: Icon, value, label }) => (
              <div key={label} className="flex flex-col items-center px-2 md:border-r md:border-white/30 md:last:border-0">
                <Icon className="h-6 w-6 text-[#ffc41f]" fill="currentColor" strokeWidth={1.5} />
                <div className="mt-1 text-2xl font-extrabold sm:text-3xl">{value}</div>
                <p className="text-xs text-white/90 sm:text-sm">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Classes */}
      <section id="classes" className={`${CONTAINER} pb-6 pt-12`}>
        <SectionTitle>Our Classes</SectionTitle>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {classes.map((c, i) => (
            <article
              key={c.title}
              className={`relative min-h-[220px] overflow-hidden rounded-2xl bg-white p-4 shadow-[0_6px_24px_rgba(10,42,94,0.12)] ring-1 ring-slate-100 ${
                i === classes.length - 1 ? "sm:col-span-2 lg:col-span-1" : ""
              }`}
            >
              <div className="relative z-10 w-3/5">
                <h3
                  className={`inline-block rounded-full px-4 py-1 text-base font-bold ${
                    c.tone === "yellow" ? "bg-[#ffc41f] text-[#0a2a5e]" : "bg-[#0a2a5e] text-white"
                  }`}
                >
                  {c.title}
                </h3>
                {c.subtitle && <p className="mt-1 pl-1 text-xs font-medium">{c.subtitle}</p>}
                <ul className="mt-3 space-y-2">
                  {c.points.map((p) => (
                    <TickItem key={p} tone={c.tone}>{p}</TickItem>
                  ))}
                </ul>
              </div>
              <Image
                src={`${A}${c.image}`}
                alt={c.title}
                width={420}
                height={360}
                className="absolute bottom-0 right-0 h-[70%] w-auto max-w-[45%] object-contain object-bottom"
              />
            </article>
          ))}
        </div>
      </section>

      {/* Medium of instruction */}
      <section id="courses" className={`${CONTAINER} pb-6 pt-4`}>
        <div className="relative rounded-2xl bg-[#0a2a5e] px-4 pb-5 pt-8">
          <h2 className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full bg-[#ffc41f] px-6 py-1.5 text-base font-bold text-[#0a2a5e] sm:px-8 sm:text-xl">
            Medium of Instruction
          </h2>
          <div className="grid gap-3 sm:grid-cols-3">
            {mediums.map(([img, a, b]) => (
              <div key={a} className="flex items-center justify-center gap-3 rounded-full bg-white px-5 py-2.5">
                <Image src={`${A}${img}`} alt="" width={64} height={52} className="h-10 w-14 object-contain" />
                <span className="text-base font-bold leading-tight">
                  {a}
                  <br />
                  {b}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why choose */}
      <section id="gallery" className={`${CONTAINER} pb-10 pt-6`}>
        <div className="grid items-center gap-6 lg:grid-cols-[0.7fr_1.6fr]">
          <Image
            src={`${A}05_books_graduation.png`}
            alt="Learn, practice, succeed"
            width={420}
            height={320}
            className="mx-auto h-40 w-auto object-contain lg:h-48"
          />
          <div>
            <div className="mb-5 flex justify-center lg:justify-start">
              <h2 className="rounded-full bg-[#0a2a5e] px-6 py-2 text-base font-bold text-white sm:text-xl">
                Why Choose Scholar Point?
              </h2>
            </div>
            <div className="grid grid-cols-2 gap-y-5 sm:grid-cols-3 md:grid-cols-5">
              {benefits.map(([img, label]) => (
                <div key={label} className="flex flex-col items-center px-2 text-center md:border-r md:border-slate-200 md:last:border-0">
                  <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#fff4cc] p-2.5">
                    <Image src={`${A}${img}`} alt="" width={64} height={64} className="h-full w-full object-contain" />
                  </span>
                  <p className="mt-2 text-xs font-bold leading-tight sm:text-sm">{label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Admission Banner */}
      <section className={`${CONTAINER} pb-6`}>
        <div className="overflow-hidden rounded-2xl bg-[#ffc41f]">
          <div className="flex flex-col items-center justify-between gap-4 px-5 py-7 text-center md:flex-row md:px-8 md:text-left">
            <div>
              <h2 className="text-2xl font-black text-[#0a2a5e] md:text-3xl">
                Admissions <span className="text-red-600">Open!</span>
              </h2>
              <p className="mt-1 text-sm font-medium text-[#0a2a5e]/80 sm:text-base">
                KG to 10th Class – Enroll Today!
              </p>
            </div>

            <div className="relative">
              <span className="absolute inset-0 animate-ping rounded-full bg-[#0a2a5e] opacity-30" />
              <a
                href="/contact"
                className="group relative inline-flex items-center gap-2 rounded-full bg-[#0a2a5e] px-6 py-3 text-sm font-black text-white shadow-lg transition duration-300 hover:scale-105 hover:bg-[#071d4b] sm:px-7 sm:text-base"
              >
                Enquire Today
                <span className="transition-transform duration-300 group-hover:translate-x-1.5">→</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}


// import Image from "next/image";
// import { Poppins } from "next/font/google";
// import {
//   Phone,
//   Mail,
//   MapPin,
//   Check,
//   ChevronRight,
//   ArrowRight,
//   GraduationCap,
//   Users,
//   Trophy,
//   Star,
//   MessageCircle,
// } from "lucide-react";

// const poppins = Poppins({
//   subsets: ["latin"],
//   weight: ["400", "500", "600", "700", "800"],
// });

// /* ---------- Design tokens ---------- */
// const NAVY = "#0a2a5e";
// const NAVY_DARK = "#061f4b";
// const YELLOW = "#ffc41f";

// const A = "/Home/";

// /* ---------- Content ---------- */
// const features = [
//   ["20_expert_faculty_icon.png", "Experienced Teachers", "Subject Experts for Better Results"],
//   ["09_open_book_icon.png", "Concept-Based Learning", "Clear Concepts & Strong Basics"],
//   ["10_assessment_checklist_icon.png", "Regular Tests", "Unit Tests & Practice Papers"],
//   ["15_doubt_support_headset.png", "Doubt Solving", "Personal Attention & Support"],
// ];

// const processSteps = [
//   ["06_teaching_chat_icon.png", "Step 1", "Inquiry", "You contact us or fill the enquiry form.", "bg-emerald-50"],
//   ["07_student_profile_icon.png", "Step 2", "Understand Needs", "We understand your requirements and goals.", "bg-orange-50"],
//   ["08_group_learning_icon.png", "Step 3", "Tutor Assignment", "We assign the best suitable tutor for you.", "bg-purple-50"],
//   ["09_open_book_icon.png", "Step 4", "Start Learning", "Classes begin as per your preferred schedule.", "bg-sky-50"],
//   ["10_assessment_checklist_icon.png", "Step 5", "Regular Assessment", "Regular tests and feedback for continuous improvement.", "bg-green-50"],
//   ["11_growth_chart_icon.png", "Step 6", "Better Results", "Concept clarity, confidence and academic success.", "bg-pink-50"],
// ];

// const stats = [
//   { icon: Users, value: "500+", label: "Happy Students" },
//   { icon: GraduationCap, value: "10+", label: "Years of Experience" },
//   { icon: Trophy, value: "95%+", label: "Success Rate" },
//   { icon: Star, value: "100%", label: "Student Satisfaction" },
// ];

// const classes = [
//   {
//     title: "KG",
//     subtitle: "(Jr. KG & Sr. KG)",
//     image: "02_kg_student_abc_blocks.png",
//     points: ["Foundation Building", "Phonics & Reading", "Writing Skills", "Activity Based Learning"],
//     tone: "navy",
//   },
//   {
//     title: "1st to 5th Class",
//     image: "03_primary_student_writing.png",
//     points: ["Strong Basic Concepts", "All Subjects", "Worksheets & Practice", "Regular Tests"],
//     tone: "yellow",
//   },
//   {
//     title: "6th to 10th Class",
//     image: "04_secondary_student_writing.png",
//     points: ["Subject-Wise Study", "Board Exam Preparation", "Notes & Practice Papers", "Regular Tests & Analysis"],
//     tone: "navy",
//   },
// ];

// const mediums = [
//   ["16_english_medium_badge.png", "English", "Medium"],
//   ["17_urdu_medium_badge.png", "Urdu", "Medium"],
//   ["18_semi_english_medium.png", "Semi-English", "Medium"],
// ];

// const benefits = [
//   ["19_quality_award_icon.png", "Quality Education"],
//   ["20_expert_faculty_icon.png", "Expert Faculty"],
//   ["10_assessment_checklist_icon.png", "Regular Tests & Assessments"],
//   ["11_growth_chart_icon.png", "Better Results"],
//   ["08_group_learning_icon.png", "Friendly Learning Environment"],
// ];

// /* ---------- Small building blocks ---------- */
// function Instagram(props) {
//   return (
//     <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
//       <rect x="3" y="3" width="18" height="18" rx="5" />
//       <circle cx="12" cy="12" r="4" />
//       <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
//     </svg>
//   );
// }
// function Youtube(props) {
//   return (
//     <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
//       <path d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2C2 8.8 2 12 2 12s0 3.2.4 4.8a2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8c.4-1.6.4-4.8.4-4.8s0-3.2-.4-4.8ZM10 15V9l5.2 3-5.2 3Z" />
//     </svg>
//   );
// }
// function Facebook(props) {
//   return (
//     <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
//       <path d="M13.5 21v-8h2.7l.4-3.2h-3.1V7.8c0-.9.3-1.5 1.6-1.5h1.7V3.4c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.5-4 4.1v2.4H7.7V13h2.7v8h3.1Z" />
//     </svg>
//   );
// }

// function SectionTitle({ children, variant = "navy" }) {
//   const pill =
//     variant === "yellow"
//       ? "bg-[#ffc41f] text-[#0a2a5e]"
//       : "bg-[#0a2a5e] text-white";
//   return (
//     <div className="mb-8 flex items-center justify-center gap-4">
//       <span className="hidden h-[3px] w-20 rounded-full bg-[#ffc41f] sm:block lg:w-40" />
//       <h2 className={`rounded-full px-8 py-2.5 text-center text-xl font-bold shadow-md sm:text-3xl ${pill}`}>
//         {children}
//       </h2>
//       <span className="hidden h-[3px] w-20 rounded-full bg-[#ffc41f] sm:block lg:w-40" />
//     </div>
//   );
// }

// function TickItem({ children, tone }) {
//   return (
//     <li className="flex items-center gap-2 text-[13px] font-medium text-slate-800">
//       <span
//         className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${
//           tone === "yellow" ? "bg-[#ffc41f] text-[#0a2a5e]" : "bg-[#0a2a5e] text-white"
//         }`}
//       >
//         <Check className="h-3 w-3" strokeWidth={3.5} />
//       </span>
//       {children}
//     </li>
//   );
// }

// /* ---------- Page ---------- */
// export default function Page() {
//   return (
//     <main className={`${poppins.className} min-h-screen overflow-x-hidden bg-white text-[#0a2a5e]`}>

//       {/* Hero */}
//       <section id="home" className="relative bg-[#0a2a5e]">
//         {/* yellow corner wedges */}
//         <div className="absolute bottom-0 left-0 h-14 w-32 bg-[#ffc41f] [clip-path:polygon(0_100%,0_20%,100%_100%)]" />
//         <div className="absolute bottom-0 right-0 h-14 w-32 bg-[#ffc41f] [clip-path:polygon(100%_100%,100%_20%,0_100%)]" />

//         <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 pb-32 pt-12 md:grid-cols-[1.05fr_1fr] md:pb-36 md:pt-16">
//           <div className="relative z-10 text-white">
//             <span className="relative inline-flex items-center gap-2 rounded-full bg-[#ffc41f] px-6 py-2.5 text-lg font-bold text-[#0a2a5e]">
//               <GraduationCap className="h-6 w-6" />
//               KG TO 10<sup className="text-xs">th</sup> CLASS
//             </span>
//             <span className="ml-10 hidden h-12 w-24 align-middle opacity-70 [background-image:radial-gradient(#fff_1.5px,transparent_1.5px)] [background-size:12px_12px] sm:inline-block" />

//             <h1 className="mt-6 text-5xl font-extrabold leading-[1.05] sm:text-6xl lg:text-7xl">
//               Welcome to
//               <span className="block text-[#ffc41f]">Scholar Point</span>
//             </h1>
//             <p className="mt-6 max-w-lg text-base leading-7 text-white/95 sm:text-lg">
//               A trusted coaching institute providing quality education from KG to 10<sup>th</sup> Class in English, Urdu &amp; Semi-English Medium.
//             </p>

//             <ul className="mt-6 flex flex-wrap items-center gap-y-2 text-sm font-medium">
//               {["SSC State Board", "Experienced Teachers", "Personal Attention"].map((t, i) => (
//                 <li key={t} className={`flex items-center gap-2 ${i > 0 ? "ml-4 border-l border-white/40 pl-4" : ""}`}>
//                   <Check className="h-4 w-4 rounded-full border border-[#ffc41f] p-0.5 text-[#ffc41f]" strokeWidth={3} />
//                   {t}
//                 </li>
//               ))}
//             </ul>

//             <div className="mt-8 flex flex-wrap gap-4">
//               <a
//                 href="#contact"
//                 className="flex items-center gap-3 rounded-full bg-[#ffc41f] px-9 py-3.5 text-lg font-bold text-[#0a2a5e] shadow-lg transition hover:bg-[#ffd24d]"
//               >
//                 Enroll Now <ChevronRight className="h-5 w-5" strokeWidth={3} />
//               </a>
//               <a
//                 href="#classes"
//                 className="rounded-full border-2 border-white px-9 py-3.5 text-lg font-semibold transition hover:bg-white hover:text-[#0a2a5e]"
//               >
//                 Explore Classes
//               </a>
//             </div>
//           </div>

//           <div className="relative mx-auto w-full max-w-xl md:max-w-none">
//             <div className="absolute -right-4 -top-4 h-full w-full rounded-tl-[160px] border-[10px] border-[#ffc41f] border-b-0 border-r-0" />
//             <div className="relative overflow-hidden rounded-tl-[140px] bg-white shadow-2xl">
//               <Image
//                 src={`${A}01_hero_students.png`}
//                 alt="Scholar Point students"
//                 width={900}
//                 height={700}
//                 priority
//                 className="h-[320px] w-full object-cover sm:h-[430px]"
//               />
//             </div>
//           </div>
//         </div>
//       </section>

//       {/* Feature strip */}
//       <section className="relative z-10 mx-auto -mt-20 max-w-6xl px-5">
//         <div className="grid grid-cols-1 gap-4 rounded-3xl bg-white p-5 shadow-[0_10px_40px_rgba(10,42,94,0.18)] sm:grid-cols-2 lg:grid-cols-4 lg:gap-0">
//           {features.map(([img, title, desc]) => (
//             <div key={title} className="flex items-center gap-3 px-3 lg:border-r lg:border-slate-200 lg:last:border-0">
//               <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[#fff4cc] p-3">
//                 <Image src={`${A}${img}`} alt="" width={64} height={64} className="h-full w-full object-contain" />
//               </span>
//               <div>
//                 <h3 className="text-sm font-bold leading-tight">{title}</h3>
//                 <p className="mt-1 text-xs leading-snug text-slate-600">{desc}</p>
//               </div>
//             </div>
//           ))}
//         </div>
//       </section>

//       {/* Teaching process */}
//       <section id="about" className="mx-auto max-w-7xl px-5 pb-12 pt-14">
//         <SectionTitle>Our Simple Teaching Process</SectionTitle>
//         <p className="-mt-4 mb-10 text-center text-sm font-medium text-slate-700">
//           A step-by-step learning journey for concept clarity and better results.
//         </p>
//         <div className="grid gap-x-4 gap-y-8 sm:grid-cols-2 lg:grid-cols-6">
//           {processSteps.map(([img, step, title, desc, bg], i) => (
//             <div key={step} className="relative flex flex-col items-center">
//               <span className={`z-10 -mb-8 flex h-[72px] w-[72px] items-center justify-center rounded-full p-4 shadow-sm ring-1 ring-black/5 ${bg}`}>
//                 <Image src={`${A}${img}`} alt="" width={64} height={64} className="h-full w-full object-contain" />
//               </span>
//               <div className="w-full flex-1 rounded-xl bg-[#fff6d6] px-3 pb-4 pt-11 text-center">
//                 <p className="text-sm font-bold">{step}</p>
//                 <h3 className="text-[15px] font-bold leading-tight">{title}</h3>
//                 <p className="mt-1 text-[11px] leading-snug text-slate-700">{desc}</p>
//               </div>
//               {i < processSteps.length - 1 && (
//                 <ArrowRight className="absolute -right-4 top-6 z-20 hidden h-5 w-5 lg:block" strokeWidth={2.5} />
//               )}
//             </div>
//           ))}
//         </div>
//       </section>

//       {/* Success in numbers */}
//       <section className="mx-4 max-w-7xl rounded-3xl bg-[#0a2a5e] px-5 py-7 text-white shadow-lg xl:mx-auto">
//         <div className="mb-5 flex items-center justify-center gap-4">
//           <span className="hidden h-[3px] w-20 bg-[#ffc41f] sm:block" />
//           <h2 className="text-2xl font-bold sm:text-3xl">Our Success in Numbers</h2>
//           <span className="hidden h-[3px] w-20 bg-[#ffc41f] sm:block" />
//         </div>
//         <div className="grid grid-cols-2 gap-y-6 text-center md:grid-cols-4">
//           {stats.map(({ icon: Icon, value, label }) => (
//             <div key={label} className="flex flex-col items-center px-2 md:border-r md:border-white/30 md:last:border-0">
//               <Icon className="h-7 w-7 text-[#ffc41f]" fill="currentColor" strokeWidth={1.5} />
//               <div className="mt-1 text-4xl font-extrabold">{value}</div>
//               <p className="text-sm text-white/90">{label}</p>
//             </div>
//           ))}
//         </div>
//       </section>

//       {/* Classes */}
//       <section id="classes" className="mx-auto max-w-7xl px-5 pb-6 pt-14">
//         <SectionTitle>Our Classes</SectionTitle>
//         <div className="grid gap-5 md:grid-cols-3">
//           {classes.map((c) => (
//             <article key={c.title} className="relative overflow-hidden rounded-2xl bg-white p-5 shadow-[0_6px_24px_rgba(10,42,94,0.12)] ring-1 ring-slate-100">
//               <div className="relative z-10 w-3/5">
//                 <h3
//                   className={`inline-block rounded-full px-5 py-1.5 text-lg font-bold ${
//                     c.tone === "yellow" ? "bg-[#ffc41f] text-[#0a2a5e]" : "bg-[#0a2a5e] text-white"
//                   }`}
//                 >
//                   {c.title}
//                 </h3>
//                 {c.subtitle && <p className="mt-1 pl-1 text-xs font-medium">{c.subtitle}</p>}
//                 <ul className="mt-3 space-y-2">
//                   {c.points.map((p) => (
//                     <TickItem key={p} tone={c.tone}>{p}</TickItem>
//                   ))}
//                 </ul>
//               </div>
//               <Image
//                 src={`${A}${c.image}`}
//                 alt={c.title}
//                 width={420}
//                 height={360}
//                 className="absolute bottom-0 right-0 h-[85%] w-auto max-w-[55%] object-contain object-bottom"
//               />
//               <div className="h-4" />
//             </article>
//           ))}
//         </div>
//       </section>

//       {/* Medium of instruction */}
//       <section id="courses" className="mx-auto max-w-7xl px-5 pb-6">
//         <div className="relative rounded-2xl bg-[#0a2a5e] px-5 pb-6 pt-9">
//           <h2 className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full bg-[#ffc41f] px-9 py-1.5 text-xl font-bold text-[#0a2a5e] sm:text-2xl">
//             Medium of Instruction
//           </h2>
//           <div className="grid gap-4 md:grid-cols-3">
//             {mediums.map(([img, a, b]) => (
//               <div key={a} className="flex items-center justify-center gap-4 rounded-full bg-white px-6 py-3 md:[&:not(:last-child)]:relative">
//                 <Image src={`${A}${img}`} alt="" width={64} height={52} className="h-12 w-16 object-contain" />
//                 <span className="text-lg font-bold leading-tight">
//                   {a}
//                   <br />
//                   {b}
//                 </span>
//               </div>
//             ))}
//           </div>
//         </div>
//       </section>

//       {/* Why choose */}
//       <section id="gallery" className="mx-auto max-w-7xl px-5 pb-12 pt-6">
//         <div className="grid items-center gap-6 lg:grid-cols-[0.8fr_1.6fr]">
//           <Image
//             src={`${A}05_books_graduation.png`}
//             alt="Learn, practice, succeed"
//             width={420}
//             height={320}
//             className="mx-auto h-56 w-auto object-contain"
//           />
//           <div>
//             <div className="mb-6 flex justify-center lg:justify-start">
//               <h2 className="rounded-full bg-[#0a2a5e] px-8 py-2.5 text-xl font-bold text-white sm:text-2xl">
//                 Why Choose Scholar Point?
//               </h2>
//             </div>
//             <div className="grid grid-cols-2 gap-y-6 sm:grid-cols-3 md:grid-cols-5">
//               {benefits.map(([img, label]) => (
//                 <div key={label} className="flex flex-col items-center px-2 text-center md:border-r md:border-slate-200 md:last:border-0">
//                   <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#fff4cc] p-3">
//                     <Image src={`${A}${img}`} alt="" width={64} height={64} className="h-full w-full object-contain" />
//                   </span>
//                   <p className="mt-2 text-sm font-bold leading-tight">{label}</p>
//                 </div>
//               ))}
//             </div>
//           </div>
//         </div>
//       </section>

//     {/* Admission Banner */}
// <section className="mx-3 mb-3 overflow-hidden rounded-3xl bg-[#ffc41f] sm:mx-6">
//   <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-5 px-6 py-10 text-center md:flex-row md:text-left">
//     <div>
//       <h2 className="text-3xl font-black text-[#0a2a5e] md:text-4xl">
//         Admissions <span className="text-red-600">Open!</span>
//       </h2>

//       <p className="mt-2 font-medium text-[#0a2a5e]/80">
//         KG to 10th Class – Enroll Today!
//       </p>
//     </div>

//     <div className="relative">
//       <span className="absolute inset-0 animate-ping rounded-full bg-[#0a2a5e] opacity-30" />
//       <a
//         href="/contact"
//         className="group relative inline-flex items-center gap-2 rounded-full bg-[#0a2a5e] px-8 py-4 font-black text-white shadow-lg transition duration-300 hover:scale-110 hover:bg-[#071d4b]"
//       >
//         Enquire Today
//         <span className="transition-transform duration-300 group-hover:translate-x-2">
//           →
//         </span>
//       </a>
//     </div>
//   </div>
// </section>
//     </main>
//   );
// }