const features = [
  ["👨‍🏫", "Experienced Teachers", "Subject Experts for Better Results"],
  ["📖", "Concept-Based Learning", "Clear Concepts & Strong Basics"],
  ["📋", "Regular Tests", "Unit Tests & Practice Papers"],
  ["🎧", "Doubt Solving", "Personal Attention & Support"],
];

const steps = [
  ["💬", "Inquiry", "You contact us or fill the enquiry form.", "bg-green-100"],
  ["👤", "Understand Needs", "We understand your requirements and goals.", "bg-orange-100"],
  ["👥", "Tutor Assignment", "We assign the best suitable tutor for you.", "bg-purple-100"],
  ["📘", "Start Learning", "Classes begin as per your preferred schedule.", "bg-blue-100"],
  ["✅", "Regular Assessment", "Regular tests and feedback for continuous improvement.", "bg-emerald-100"],
  ["📈", "Better Results", "Concept clarity, confidence and academic success.", "bg-pink-100"],
];

const stats = [
  ["👥", "500+", "Happy Students"],
  ["🎓", "10+", "Years of Experience"],
  ["🏆", "95%+", "Success Rate"],
  ["⭐", "100%", "Student Satisfaction"],
];

const classes = [
  { title: "KG (Jr. KG & Sr. KG)", img: "/kg.jpg", points: ["Foundation Building", "Phonics & Reading", "Writing Skills", "Activity Based Learning"] },
  { title: "1st to 5th Class", img: "/primary.jpg", yellow: true, points: ["Strong Basic Concepts", "All Subjects", "Worksheets & Practice", "Regular Tests"] },
  { title: "6th to 10th Class", img: "/senior.jpg", points: ["Subject-Wise Study", "Board Exam Preparation", "Notes & Practice Papers", "Regular Tests & Analysis"] },
];

const mediums = [
  ["ABC", "English Medium"],
  ["اردو", "Urdu Medium"],
  ["A अ", "Semi-English Medium"],
];

const reasons = [
  ["🏅", "Quality Education"],
  ["👨‍🏫", "Expert Faculty"],
  ["📋", "Regular Tests & Assessments"],
  ["📊", "Better Results"],
  ["👥", "Friendly Learning Environment"],
];

function Heading({ children, light }) {
  return (
    <div className="mb-3 flex items-center justify-center gap-4">
      <span className="h-1 w-8 rounded bg-amber-400 sm:w-24" />
      <h2 className={`rounded-full px-6 py-2 text-center text-xl font-extrabold text-white sm:text-3xl ${light ? "" : "bg-[#0b1f5c]"}`}>
        {children}
      </h2>
      <span className="h-1 w-8 rounded bg-amber-400 sm:w-24" />
    </div>
  );
}

export default function Page() {
  return (
    <main className="min-h-screen scroll-smooth bg-white font-sans text-[#0b1f5c]">
      {/* Header */}
      <header className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-4">
        <img src="/logo.jpg" alt="Scholar Point logo" className="h-16 w-16 rounded-full" />
        <div>
          <p className="text-3xl font-black sm:text-4xl">
            Scholar <span className="rounded bg-amber-400 px-2 text-white">Point</span>
          </p>
          <p className="text-sm font-semibold">Quality Education for a Bright Future</p>
        </div>
      </header>

      {/* Hero */}
      <section className="border-y-8 border-amber-400 bg-[#0b1f5c] text-white">
        <div className="mx-auto grid max-w-6xl items-center md:grid-cols-2">
          <div className="space-y-5 px-4 py-10">
            <p className="inline-block rounded-full bg-amber-400 px-4 py-1 font-bold text-[#0b1f5c]">🎓 KG to 10th Class</p>
            <h1 className="text-5xl font-black leading-tight lg:text-6xl">
              Welcome to <span className="block text-amber-400">Scholar Point</span>
            </h1>
            <p className="max-w-md text-lg">A trusted coaching institute providing quality education from KG to 10th Class in English, Urdu & Semi-English Medium.</p>
            <ul className="flex flex-wrap gap-4 text-sm">
              {["SSC State Board", "Experienced Teachers", "Personal Attention"].map((t) => (
                <li key={t}><span className="text-amber-400">✔</span> {t}</li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-4">
              <a href="#admission" className="rounded-full bg-amber-400 px-8 py-3 font-bold text-[#0b1f5c] hover:bg-amber-300">Enroll Now ›</a>
              <a href="#classes" className="rounded-full border-2 border-white px-8 py-3 font-bold hover:bg-white hover:text-[#0b1f5c]">Explore Classes</a>
            </div>
          </div>
          <img src="/hero.jpg" alt="Scholar Point students holding books" className="h-full w-full object-cover md:rounded-l-[6rem]" />
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto my-8 grid max-w-6xl gap-5 rounded-3xl px-5 py-5 shadow-lg sm:grid-cols-2 lg:grid-cols-4">
        {features.map(([icon, title, text]) => (
          <div key={title} className="flex items-center gap-3">
            <span className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-amber-100 text-3xl">{icon}</span>
            <div>
              <h3 className="font-bold leading-tight">{title}</h3>
              <p className="text-sm">{text}</p>
            </div>
          </div>
        ))}
      </section>

      {/* Process */}
      <section className="mx-auto max-w-6xl px-4 py-6 text-center">
        <Heading>Our Simple Teaching Process</Heading>
        <p className="mb-6 font-medium">A step-by-step learning journey for concept clarity and better results.</p>
        <ol className="grid gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {steps.map(([icon, title, text, color], i) => (
            <li key={title} className="flex flex-col items-center gap-3">
              <span className={`grid h-20 w-20 place-items-center rounded-full text-4xl ${color}`}>{icon}</span>
              <div className="w-full flex-1 rounded-2xl bg-amber-50 p-3">
                <p className="font-bold">Step {i + 1}</p>
                <h3 className="font-bold">{title}</h3>
                <p className="mt-1 text-sm">{text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* Stats */}
      <section className="mx-auto max-w-6xl rounded-3xl bg-[#0b1f5c] px-4 py-6 text-white">
        <Heading light>Our Success in Numbers</Heading>
        <div className="grid grid-cols-2 gap-6 text-center md:grid-cols-4">
          {stats.map(([icon, num, label]) => (
            <div key={label}>
              <p className="text-3xl">{icon}</p>
              <p className="text-4xl font-black">{num}</p>
              <p>{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Classes */}
      <section id="classes" className="mx-auto max-w-6xl px-4 py-10">
        <Heading>Our Classes</Heading>
        <div className="mt-6 grid gap-5 lg:grid-cols-3">
          {classes.map((c) => (
            <article key={c.title} className="flex items-end justify-between gap-2 overflow-hidden rounded-3xl p-4 shadow-lg ring-1 ring-slate-100">
              <div className="self-start">
                <h3 className={`mb-3 inline-block rounded-xl px-4 py-2 text-lg font-extrabold ${c.yellow ? "bg-amber-400" : "bg-[#0b1f5c] text-white"}`}>{c.title}</h3>
                <ul className="space-y-1 text-sm font-medium">
                  {c.points.map((p) => <li key={p}>✔ {p}</li>)}
                </ul>
              </div>
              <img src={c.img} alt={`${c.title} student`} className="w-32 shrink-0 rounded-2xl" />
            </article>
          ))}
        </div>
      </section>

      {/* Medium */}
      <section className="mx-auto max-w-6xl px-4 text-center">
        <h2 className="inline-block rounded-full bg-amber-400 px-8 py-2 text-2xl font-extrabold">Medium of Instruction</h2>
        <div className="mt-3 grid gap-4 rounded-3xl bg-[#0b1f5c] p-5 sm:grid-cols-3">
          {mediums.map(([icon, name]) => (
            <div key={name} className="flex items-center justify-center gap-4 rounded-2xl bg-white p-4">
              <span className="rounded-lg bg-[#0b1f5c] px-3 py-2 text-xl font-black text-amber-300">{icon}</span>
              <span className="text-lg font-bold">{name}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Why choose us */}
      <section className="mx-auto grid max-w-6xl items-center gap-6 px-4 py-10 md:grid-cols-[1fr_2fr]">
        <img src="/books.jpg" alt="Learn, Practice, Succeed books with graduation cap" className="mx-auto w-full max-w-sm" />
        <div>
          <Heading>Why Choose Scholar Point?</Heading>
          <ul className="mt-6 grid grid-cols-2 gap-4 text-center sm:grid-cols-5">
            {reasons.map(([icon, name]) => (
              <li key={name}>
                <span className="mx-auto mb-2 grid h-20 w-20 place-items-center rounded-full bg-amber-100 text-4xl">{icon}</span>
                <p className="font-bold leading-tight">{name}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Admission banner */}
      <footer id="admission" className="border-t-8 border-[#0b1f5c] bg-amber-400 px-4 py-6 text-center">
        <p className="text-2xl font-black sm:text-3xl">🎓 Admissions Open for KG to 10th Class – Enroll Today! 🎓</p>
      </footer>
    </main>
  );
}