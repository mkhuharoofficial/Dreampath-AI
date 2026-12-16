import { DEGREES } from '../data';
import { BLOG_POSTS, getBlogPostSlug, getPublishedBlogPosts } from '../blogData';

export type ChatCategory =
  | 'Career Helper'
  | 'Universities'
  | 'Roadmaps'
  | 'Degrees'
  | 'Scholarships'
  | 'Entry Tests'
  | 'Skills & Jobs'
  | 'Study Help';

export const CHAT_CATEGORIES: ChatCategory[] = [
  'Career Helper',
  'Universities',
  'Roadmaps',
  'Degrees',
  'Scholarships',
  'Entry Tests',
  'Skills & Jobs',
  'Study Help',
];

export const CATEGORY_QUICK_QUESTIONS: Record<ChatCategory, string[]> = {
  'Career Helper': [
    'Which degree suits me?',
    'How does the 12-question test work?',
    'Book 1-to-1 Career Counseling',
    'What careers match FSc Pre-Medical?',
  ],
  Universities: [
    'Top CS universities in Pakistan',
    'Best Medical universities in Pakistan',
    'Best Engineering universities in Pakistan',
    'How to check university eligibility',
  ],
  Roadmaps: [
    '4-year BS AI roadmap',
    'Software Engineering roadmap',
    'Medical career pathway',
    'Engineering degree roadmap',
    'Business & Commerce roadmap',
    'How do 4-year roadmaps work?',
  ],
  Degrees: [
    'BS AI vs BS CS',
    'Computer Science career scope',
    'Software Engineering vs IT',
    'Medical vs Allied Health degrees',
    'Business & BBA career scope',
  ],
  Scholarships: [
    'Scholarships for Pakistani students',
    'Need-based university financial aid',
    'Merit scholarships after FSc',
    'International scholarships for Pakistani students',
  ],
  'Entry Tests': [
    'How to prepare for NUST NET',
    'MDCAT preparation guide',
    'ECAT & Engineering entry test guide',
    'Entry test study plan',
  ],
  'Skills & Jobs': [
    'Best tech skills to learn with BS',
    'How to build projects during university',
    'Freelancing and remote jobs for students',
    'Skills needed for AI & Software jobs',
  ],
  'Study Help': [
    'How to stay consistent in FSc',
    'How to make a study schedule',
    'How to improve Math for CS & Engineering',
    'How to prepare for board + entry test together',
  ],
};

export type ResourceActionType =
  | 'assessment'
  | 'roadmaps'
  | 'dashboard'
  | 'degree'
  | 'blog'
  | 'appointment';

export interface ChatResourceCard {
  id: string;
  type: ResourceActionType;
  title: string;
  description: string;
  actionLabel: string;
  target: string; // e.g. '/#assessment', '/#degree=bs-ai', '/blog/slug', '/#appointment'
  degreeId?: string;
  blogSlug?: string;
}

export interface PreparedGuidanceResult {
  answer: string;
  topicId: string;
  category: ChatCategory;
  resources: ChatResourceCard[];
  matchedDirectly: boolean;
}

const VALID_DEGREE_MAP = new Map(DEGREES.map((d) => [d.id.toLowerCase(), d]));
const PUBLISHED_POSTS = getPublishedBlogPosts(BLOG_POSTS);
const VALID_BLOG_MAP = new Map(
  PUBLISHED_POSTS.map((post) => {
    const slug = getBlogPostSlug(post, BLOG_POSTS);
    return [slug.toLowerCase(), { post, slug }];
  })
);

function buildDegreeResource(degreeId: string, customDesc?: string): ChatResourceCard | null {
  const degree = VALID_DEGREE_MAP.get(degreeId.toLowerCase());
  if (!degree) return null;
  return {
    id: `degree-${degree.id}`,
    type: 'degree',
    degreeId: degree.id,
    title: degree.title,
    description:
      customDesc ||
      `${degree.duration || '4 Years'} • ${degree.domain} blueprint, universities & salary scope.`,
    actionLabel: 'View Degree Information',
    target: `/#degree=${degree.id}`,
  };
}

function buildBlogResource(slug: string, customDesc?: string): ChatResourceCard | null {
  const entry = VALID_BLOG_MAP.get(slug.toLowerCase());
  if (!entry) return null;
  return {
    id: `blog-${entry.slug}`,
    type: 'blog',
    blogSlug: entry.slug,
    title: entry.post.title,
    description: customDesc || entry.post.excerpt,
    actionLabel: 'Read Related Article',
    target: `/blog/${entry.slug}`,
  };
}

const STATIC_RESOURCES: Record<'assessment' | 'roadmaps' | 'dashboard' | 'appointment', ChatResourceCard> = {
  assessment: {
    id: 'res-assessment',
    type: 'assessment',
    title: 'Free Career Self-Assessment',
    description: 'Answer 12 focused questions to get your top 3 matched degrees, score breakdown & PDF.',
    actionLabel: 'Take Free Self-Assessment',
    target: '/#assessment',
  },
  roadmaps: {
    id: 'res-roadmaps',
    type: 'roadmaps',
    title: 'Career Roadmaps Explorer',
    description: 'Explore 4-year semester progression, skill milestones & career paths across Pakistan.',
    actionLabel: 'Explore Career Roadmap',
    target: '/#bridge',
  },
  dashboard: {
    id: 'res-dashboard',
    type: 'dashboard',
    title: 'Degrees & Universities Directory',
    description: 'Browse verified Pakistani degree programs, admission criteria, and university lists.',
    actionLabel: 'Explore Universities',
    target: '/#dashboard',
  },
  appointment: {
    id: 'res-appointment',
    type: 'appointment',
    title: '1-to-1 Career Counseling',
    description: 'Book a dedicated mentoring session to plan admissions, merit, and backups.',
    actionLabel: 'Book 1-to-1 Counseling',
    target: '/#appointment',
  },
};

function dedupeResources(items: Array<ChatResourceCard | null | undefined>, max = 3): ChatResourceCard[] {
  const seen = new Set<string>();
  const result: ChatResourceCard[] = [];
  for (const item of items) {
    if (!item || seen.has(item.id)) continue;
    seen.add(item.id);
    result.push(item);
    if (result.length >= max) break;
  }
  return result;
}

interface KnowledgeTopic {
  id: string;
  category: ChatCategory;
  exactQueries: string[];
  keywords: string[];
  weight?: number;
  answer: string;
  resources: () => ChatResourceCard[];
}

const KNOWLEDGE_TOPICS: KnowledgeTopic[] = [
  {
    id: 'choose-degree-fit',
    category: 'Career Helper',
    exactQueries: ['which degree suits me?', 'which degree suits me'],
    keywords: ['which degree', 'suits me', 'right career', 'choose career', 'confused about degree', 'what should i study', 'after matric', 'after intermediate'],
    weight: 4,
    answer: `### Finding Your Best Degree in Pakistan
Choosing the right degree starts with combining **3 practical factors**:

- **Your Intermediate Background:** FSc Pre-Medical opens MBBS, BDS, Pharm-D, DPT, Nursing & BS CS/AI (with pre-math deficiency in most universities); FSc Pre-Engineering / ICS opens Computing, AI & Engineering; I.Com / FA opens BBA, Accounting & Finance, Law (LLB) & Social Sciences.
- **Timeline & Budget:** Computing, Engineering & Business take **4 years** with faster entry into jobs or remote USD work; MBBS takes **5+ years** of clinical training.
- **Daily Work Style:** Decide whether you enjoy **coding & problem solving**, **clinical patient care**, **designing physical systems**, or **business & leadership**.

**Recommended Next Step:** Take Dreampath AI's free 12-question assessment to get an instant personalized match report.`,
    resources: () =>
      dedupeResources([
        STATIC_RESOURCES.assessment,
        buildBlogResource('5-simple-steps-to-choose-the-right-career'),
        STATIC_RESOURCES.roadmaps,
      ]),
  },
  {
    id: 'assessment-how-it-works',
    category: 'Career Helper',
    exactQueries: ['how does the 12-question test work?', 'take free assessment test'],
    keywords: ['12-question', 'self-assessment', 'assessment test', 'career test', 'how does the test work', 'quiz'],
    weight: 5,
    answer: `### How the Dreampath AI 12-Question Self-Assessment Works
Our self-assessment is designed specifically for Pakistani Matric, O-Level, FSc, ICS, I.Com, FA, and A-Level students:

- **Step 1 — Profile & Marks:** Enter your education level and approximate marks so eligibility is realistic.
- **Step 2 — 12 Focused Questions:** Evaluates your core subject comfort (Math, Biology, Logic, Business), preferred daily work style, career timeline, and skill interests.
- **Step 3 — Personalized Results:** Generates your **Top 3 Degree Matches**, match scores, recommended Pakistani universities, a structured 4-year roadmap, and a downloadable PDF report.

No login is required — you can complete it in under **3 minutes**.`,
    resources: () =>
      dedupeResources([
        STATIC_RESOURCES.assessment,
        buildBlogResource('how-to-choose-right-career-in-pakistan'),
      ]),
  },
  {
    id: 'counseling-booking',
    category: 'Career Helper',
    exactQueries: ['book 1-to-1 career counseling', '1-to-1 career counseling'],
    keywords: ['counseling', 'counselling', '1-to-1', '1 to 1', 'book', 'appointment', 'mentor session', 'talk to advisor'],
    weight: 5,
    answer: `### 1-to-1 Personal Career Counseling
If you want tailored help comparing merit formulas, backup universities, or switching fields (e.g., Pre-Medical to Computing/AI), you can book a **1-to-1 Career Counseling** session.

- **What we cover:** University shortlisting based on your percentage, entry test timeline (NET, MDCAT, ECAT, LAT), fee planning, and a realistic backup plan.
- **Before your session:** Take the free 12-question Self-Assessment so your session is even more focused.`,
    resources: () =>
      dedupeResources([
        STATIC_RESOURCES.appointment,
        STATIC_RESOURCES.assessment,
        STATIC_RESOURCES.roadmaps,
      ]),
  },
  {
    id: 'fsc-pre-medical-options',
    category: 'Career Helper',
    exactQueries: ['what careers match fsc pre-medical?', 'career after fsc pre-medical', 'alternatives to mbbs'],
    keywords: ['pre-medical', 'pre medical', 'fsc medical', 'without mdcat', 'missed mbbs', 'alternatives to mbbs'],
    weight: 5,
    answer: `### Top Career Pathways After FSc Pre-Medical
FSc Pre-Medical gives you **two strong pathways** beyond MBBS/BDS:

- **Medical & Allied Health:** MBBS, BDS, **Doctor of Pharmacy (Pharm-D)**, **Doctor of Physical Therapy (DPT)**, **BS Nursing** (high international demand), BS Medical Lab Technology (MLT), and BS Nutrition.
- **Tech & Computing Switch (HEC Approved):** FSc Pre-Medical students can now apply to **BS Computer Science, BS Artificial Intelligence, and BS Software Engineering** at many Pakistani universities (e.g., FAST, COMSATS, Air, Bahria) by completing mandatory deficiency Math courses in semesters 1–2.
- **Life Sciences & Research:** BS Biotechnology, BS Microbiology, and BS Genetics.

**Next Step:** Compare your exact degree options and run the Self-Assessment to find your strongest match.`,
    resources: () =>
      dedupeResources([
        buildDegreeResource('mbbs'),
        buildDegreeResource('pharm-d'),
        buildDegreeResource('bs-ai'),
      ]),
  },
  {
    id: 'top-cs-universities',
    category: 'Universities',
    exactQueries: ['top cs universities in pakistan', 'top cs & ai universities'],
    keywords: ['cs universities', 'computer science universities', 'ai universities', 'fast', 'nust cs', 'lums', 'comsats', 'pucit', 'giki cs', 'it universities'],
    weight: 5,
    answer: `### Top Computer Science & AI Universities in Pakistan
Here are leading HEC-recognized institutions well known for BS CS, BS AI, Data Science & Software Engineering:

- **Islamabad / Rawalpindi:** NUST (SEECS), FAST-NUCES Islamabad, COMSATS Islamabad, Air University, Bahria University.
- **Lahore:** LUMS, FAST-NUCES Lahore, PUCIT (University of the Punjab), UET Lahore, ITU, UMT.
- **Karachi:** FAST-NUCES Karachi, IBA Karachi (BS CS), NED University, Habib University, Bahria Karachi.
- **KP & Other Regions:** GIKI (Topi), FAST Peshawar, UET Peshawar, NUST CEME/MCS.

**Admission Tip:** NUST uses **NET (75% weight)**; FAST uses the **NU Admission Test** with negative marking; IBA conducts its own aptitude test or accepts SAT.`,
    resources: () =>
      dedupeResources([
        buildDegreeResource('bs-cs'),
        buildDegreeResource('bs-ai'),
        buildBlogResource('top-10-high-paying-cs-ai-degrees'),
      ]),
  },
  {
    id: 'best-medical-universities',
    category: 'Universities',
    exactQueries: ['best medical universities in pakistan', 'top medical universities'],
    keywords: ['medical universities', 'mbbs universities', 'kemu', 'duhs', 'aku', 'nums', 'uhs', 'kmu', 'allama iqbal medical'],
    weight: 5,
    answer: `### Leading Medical & Health Sciences Universities in Pakistan
Medical admissions require strong **FSc Pre-Medical** marks plus **MDCAT** (or **NUMS** for Army/CMH medical colleges):

- **Federal / Rawalpindi:** Army Medical College (AMC / NUMS), Shifa College of Medicine (STMU), SZABMU / PIMS.
- **Punjab (UHS):** King Edward Medical University (KEMU) Lahore, Allama Iqbal Medical College (AIMC), Nishtar Medical University Multan, Rawalpindi Medical University.
- **Karachi / Sindh:** Aga Khan University (AKU — independent entrance exam), Dow University of Health Sciences (DUHS), Jinnah Sindh Medical University (JSMU), LUMHS Jamshoro.
- **KP & Balochistan:** Khyber Medical College (KMC/KMU Peshawar), Bolan Medical College (Quetta).

**Backup Advice:** Apply simultaneously to **Pharm-D, DPT, or BS Nursing** in top public/private universities so you never lose an academic year.`,
    resources: () =>
      dedupeResources([
        buildDegreeResource('mbbs'),
        buildDegreeResource('dpt'),
        buildDegreeResource('bs-nursing'),
      ]),
  },
  {
    id: 'best-engineering-universities',
    category: 'Universities',
    exactQueries: ['best engineering universities in pakistan', 'top engineering universities'],
    keywords: ['engineering universities', 'pec accredited', 'uet', 'pieas', 'ned', 'giki', 'nust engineering'],
    weight: 5,
    answer: `### Top PEC-Accredited Engineering Universities in Pakistan
When selecting an engineering university in Pakistan, always verify **PEC (Pakistan Engineering Council) Level-II accreditation** for your specific program:

- **Tier-1 Research & Engineering:** NUST Islamabad, GIKI Topi (Swabi), PIEAS Islamabad (top for Nuclear/Mechanical/Electrical), LUMS (SSE).
- **Provincial Flagships:** UET Lahore, UET Taxila, NED University of Engineering & Technology (Karachi), UET Peshawar, MUET Jamshoro.
- **Specialized & Urban Campuses:** COMSATS, Air University (Aerospace/Avionics/Mechatronics), IST Islamabad (Space/Aerospace), NEDUET.

**Entry Tests:** Prepare for **NUST NET**, **ECAT (Punjab/UET)**, **NED Entry Test**, and **GIKI Test** depending on your province.`,
    resources: () =>
      dedupeResources([
        buildDegreeResource('eng-bs-electrical'),
        buildDegreeResource('eng-bs-mechanical'),
        buildBlogResource('nust-fast-mdcat-prep-2026'),
      ]),
  },
  {
    id: 'university-eligibility-guide',
    category: 'Universities',
    exactQueries: ['how to check university eligibility', 'how cpn & merit works'],
    keywords: ['eligibility', 'merit formula', 'aggregate', 'cpn', 'minimum marks', 'percentage required', 'admission criteria'],
    weight: 4,
    answer: `### How to Check Pakistani University Eligibility & Aggregate
Before applying, check **3 official requirements** on each university's admission portal:

1. **Subject Group Requirement:**
   - **PEC Engineering:** Minimum 60% in FSc Pre-Engineering / ICS (Physics, Math, Chemistry/CS depending on specialization).
   - **Computing (CS/AI/SE):** Minimum 50% in FSc / ICS / A-Level (Pre-Medical students eligible at most universities with zero-semester or deficiency Math).
   - **MBBS/BDS (PMDC):** Minimum 60% in FSc Pre-Medical + passing MDCAT score.
2. **Aggregate Formula Check:**
   - **NUST:** 75% NET + 15% FSc Part-I + 10% Matric.
   - **FAST-NUCES:** 50% NU Test + 40% FSc + 10% Matric.
   - **PMDC MBBS Standard:** 50% MDCAT + 40% FSc + 10% Matric.
3. **Application Windows:** Public universities open admissions **May–August** (Fall) and select Spring intakes **November–January**.`,
    resources: () =>
      dedupeResources([
        STATIC_RESOURCES.dashboard,
        STATIC_RESOURCES.assessment,
        buildBlogResource('nust-fast-mdcat-prep-2026'),
      ]),
  },
  {
    id: 'bs-ai-roadmap',
    category: 'Roadmaps',
    exactQueries: ['4-year bs ai roadmap', 'bs artificial intelligence roadmap'],
    keywords: ['ai roadmap', 'bs ai roadmap', 'artificial intelligence roadmap', '4-year ai', '4 year ai'],
    weight: 5,
    answer: `### 4-Year BS Artificial Intelligence (AI) Roadmap
Here is how to turn a 4-year BS AI degree into a competitive local and global career:

- **Year 1 (Core Foundations):** Python programming, Discrete Math, Calculus, Linear Algebra, Data Structures & Object-Oriented Programming (OOP).
- **Year 2 (Data & ML Basics):** Probability & Statistics, Databases (SQL), Machine Learning fundamentals, Pandas/NumPy/Scikit-learn, Git & GitHub portfolio.
- **Year 3 (Deep Learning & Specialization):** Neural Networks, PyTorch/TensorFlow, NLP / LLMs, Computer Vision, MLOps basics + summer internship or open-source contributions.
- **Year 4 (Capstone & Career Launch):** Industry Final Year Project (FYP), deploy real AI apps on cloud APIs, Kaggle/HuggingFace portfolio, target AI Engineer / ML / Data Science roles.

**Pro Tip:** Employers hire based on **deployed projects + math clarity**, not just semester GPA.`,
    resources: () =>
      dedupeResources([
        buildDegreeResource('bs-ai'),
        buildBlogResource('top-10-high-paying-cs-ai-degrees'),
        STATIC_RESOURCES.roadmaps,
      ]),
  },
  {
    id: 'software-engineering-roadmap',
    category: 'Roadmaps',
    exactQueries: ['software engineering roadmap'],
    keywords: ['software engineering roadmap', 'se roadmap', 'bs se roadmap', 'software developer roadmap'],
    weight: 5,
    answer: `### 4-Year BS Software Engineering (SE) Roadmap
Software Engineering combines computer science fundamentals with production engineering & system architecture:

- **Year 1 — Coding & Logic:** Programming Fundamentals (C++/Python), OOP, Data Structures & Algorithms, Web basics (HTML/CSS/JS).
- **Year 2 — Core Engineering:** Databases (SQL/NoSQL), Software Requirements Engineering, Operating Systems, TypeScript + React / backend APIs (Node.js/FastAPI).
- **Year 3 — Architecture & DevOps:** Software Design & Architecture, Quality Assurance / Testing, Cloud & Docker basics, paid internship or freelance client projects.
- **Year 4 — Production FYP & Interviews:** Real-world scalable FYP, system design prep, DSA interview practice, and applications to top software houses or global remote roles.`,
    resources: () =>
      dedupeResources([
        buildDegreeResource('bs-se'),
        buildDegreeResource('bs-cs'),
        STATIC_RESOURCES.roadmaps,
      ]),
  },
  {
    id: 'medical-pathway-roadmap',
    category: 'Roadmaps',
    exactQueries: ['medical career pathway', 'mbbs & medical roadmap'],
    keywords: ['medical roadmap', 'medical pathway', 'mbbs roadmap', 'doctor pathway', 'house job'],
    weight: 5,
    answer: `### Medical & Healthcare Career Pathway in Pakistan
Planning a medical career means understanding both the **length** and **licensing milestones**:

- **Entry Stage:** FSc Pre-Medical (or A-Level Bio/Chem/Physics equivalence) + **MDCAT** / **AKU Test** / **NUMS**.
- **Years 1–5 (MBBS):** Pre-clinical sciences (Anatomy, Physiology, Biochemistry) in Years 1–2, followed by Pathology, Pharmacology & hospital clinical rotations in Years 3–5.
- **Year 6 (House Job):** Mandatory 1-year paid House Job for full PMDC registration.
- **Specialization / Global Routes:** FCPS (Pakistan), USMLE (USA), PLAB/UKMLA (UK), or AMC (Australia).
- **4–5 Year Allied Alternatives:** **Pharm-D (5 yrs)**, **DPT (5 yrs)**, **BS Nursing (4 yrs)**, and **BS MLT (4 yrs)** offer strong clinical & international opportunities with faster graduation.`,
    resources: () =>
      dedupeResources([
        buildDegreeResource('mbbs'),
        buildDegreeResource('pharm-d'),
        buildDegreeResource('bs-nursing'),
      ]),
  },
  {
    id: 'engineering-degree-roadmap',
    category: 'Roadmaps',
    exactQueries: ['engineering degree roadmap', 'engineering roadmaps'],
    keywords: ['engineering roadmap', 'electrical roadmap', 'mechanical roadmap', 'civil roadmap'],
    weight: 5,
    answer: `### 4-Year PEC Engineering Degree Roadmap
For **Electrical, Mechanical, Civil, Mechatronics, or Computer Engineering** in Pakistan:

- **Semester 1–2:** Engineering Calculus, Applied Physics, Engineering Drawing/CAD, Computing fundamentals (C++/MATLAB/Python).
- **Semester 3–4:** Core discipline labs (Circuits/Thermodynamics/Mechanics of Materials) + hands-on hardware/simulation tools (Proteus, SolidWorks, AutoCAD, ETABS).
- **Semester 5–6:** Industrial electives, **mandatory 6–8 week PEC internship**, and design competitions (e.g., Robotics, Renewable Energy, Structural design).
- **Semester 7–8:** Industry-problem Final Year Project, PEC registration prep, and applications to energy/manufacturing/telecom/global engineering firms or MS abroad.`,
    resources: () =>
      dedupeResources([
        buildDegreeResource('eng-bs-electrical'),
        buildDegreeResource('eng-bs-mechanical'),
        buildDegreeResource('eng-bs-civil'),
      ]),
  },
  {
    id: 'business-commerce-roadmap',
    category: 'Roadmaps',
    exactQueries: ['business & commerce roadmap', 'bba & finance roadmap', 'business & bba career scope'],
    keywords: ['business roadmap', 'commerce roadmap', 'bba', 'ca', 'acca', 'accounting and finance', 'business scope'],
    weight: 5,
    answer: `### Business, Finance & Commerce Roadmap in Pakistan
Top business & accounting routes offer versatile corporate, banking, consulting, and startup careers:

- **Degree Tracks (4 Years):** **BBA (Hons)** or **BS Accounting & Finance** at LUMS, IBA Karachi, NUST NBS, LSE, COMSATS, or CBM.
- **Professional Tracks:** **CA (ICAP)** (high local executive authority in Pakistan) or **ACCA** (strong international mobility in UK, Middle East & Big 4 firms).
- **4-Year Progression:**
  - **Years 1–2:** Financial Accounting, Economics, Business Math, Excel & Data Analytics (Power BI / SQL).
  - **Years 3–4:** Specialization in Finance, Marketing, or Supply Chain + corporate internships at FMCGs, banks, fintechs, or Big 4 audit firms (PwC, KPMG, EY, Deloitte).`,
    resources: () =>
      dedupeResources([
        buildDegreeResource('bus-bba-hons'),
        buildDegreeResource('bus-acca'),
        buildDegreeResource('bus-ca-icap'),
      ]),
  },
  {
    id: 'how-4year-roadmaps-work',
    category: 'Roadmaps',
    exactQueries: ['how do 4-year roadmaps work?'],
    keywords: ['how do 4-year roadmaps work', '4-year roadmaps work', 'roadmap system'],
    weight: 5,
    answer: `### How Dreampath AI 4-Year Roadmaps Work
Each Dreampath AI roadmap breaks your degree into **actionable phases** so you do not graduate with only theory:

- **Academic Track:** Core subjects, entry test requirements, and top Pakistani universities offering the degree.
- **Skill Milestones:** Year-by-year technical tools, certifications, and portfolio projects you should complete alongside classes.
- **Career & Salary Outcomes:** Realistic entry-level, mid-level, and remote/international progression in Pakistan.

You can browse every domain roadmap interactively or download the summary directly from our Roadmaps section.`,
    resources: () =>
      dedupeResources([
        STATIC_RESOURCES.roadmaps,
        STATIC_RESOURCES.assessment,
        STATIC_RESOURCES.dashboard,
      ]),
  },
  {
    id: 'bs-ai-vs-bs-cs',
    category: 'Degrees',
    exactQueries: ['bs ai vs bs cs', 'bs cs vs bs ai'],
    keywords: ['ai vs cs', 'cs vs ai', 'bs ai vs bs cs', 'artificial intelligence or computer science'],
    weight: 6,
    answer: `### BS AI vs BS Computer Science (Which Should You Pick?)
Both degrees share **65–75% of the same core foundation** (programming, algorithms, databases, operating systems), so employers respect both:

- **Choose BS Computer Science (BS CS) if:** You want maximum flexibility across Software Engineering, Web/Mobile Apps, Cloud, Cybersecurity, AND AI/ML later. It is universally recognized for jobs and MS admissions worldwide.
- **Choose BS Artificial Intelligence (BS AI) if:** You already enjoy **Linear Algebra, Probability, Statistics & Python**, and want earlier specialization in Machine Learning, Deep Learning, NLP, and Data Science.

**Bottom Line:** If you are unsure, **BS CS** is the safer broad option (you can specialize in AI through electives and projects). If your focus is firmly AI/Data, **BS AI** accelerates your specialty.`,
    resources: () =>
      dedupeResources([
        buildDegreeResource('bs-cs'),
        buildDegreeResource('bs-ai'),
        buildBlogResource('top-10-high-paying-cs-ai-degrees'),
      ]),
  },
  {
    id: 'cs-career-scope',
    category: 'Degrees',
    exactQueries: ['computer science career scope'],
    keywords: ['computer science scope', 'cs career scope', 'scope of cs', 'bs cs scope'],
    weight: 5,
    answer: `### BS Computer Science (BS CS) Career Scope in Pakistan
Computer Science remains one of Pakistan's highest-ROI 4-year degrees because skills scale across both local and international markets:

- **Top Career Roles:** Full-Stack Software Engineer, Mobile App Developer, AI/ML Engineer, Cloud/DevOps Engineer, Data Engineer, Cybersecurity Analyst.
- **Market Demand:** Over $3B in Pakistani IT exports, strong hiring in Islamabad, Lahore, and Karachi software houses, plus high-paying **remote USD roles** and freelancing.
- **Key Reality:** University brand helps with first interviews, but **GitHub projects, problem-solving (DSA), and internships** determine your actual salary.`,
    resources: () =>
      dedupeResources([
        buildDegreeResource('bs-cs'),
        buildBlogResource('top-10-high-paying-cs-ai-degrees'),
        STATIC_RESOURCES.roadmaps,
      ]),
  },
  {
    id: 'se-vs-it',
    category: 'Degrees',
    exactQueries: ['software engineering vs it', 'bs se vs bs it'],
    keywords: ['software engineering vs it', 'se vs it', 'bs it vs bs se', 'information technology vs software'],
    weight: 6,
    answer: `### BS Software Engineering (SE) vs BS Information Technology (IT)
While both prepare you for tech careers, their emphasis differs:

- **BS Software Engineering (SE):** Focuses on **designing, coding, testing, and scaling software applications** (algorithms, system architecture, SDLC, web/mobile engineering). Best for becoming a software developer, backend/frontend engineer, or QA automation engineer.
- **BS Information Technology (IT):** Focuses more on **enterprise networks, cloud infrastructure, cybersecurity operations, system administration, databases, and IT management**. Best for Cloud/DevOps, Networking (CCNA/AWS), Cybersecurity ops, and IT systems roles.

Both allow self-taught transition into software or cloud engineering if you build strong practical projects.`,
    resources: () =>
      dedupeResources([
        buildDegreeResource('bs-se'),
        buildDegreeResource('bs-it'),
        buildBlogResource('top-10-high-paying-cs-ai-degrees'),
      ]),
  },
  {
    id: 'medical-vs-allied-health',
    category: 'Degrees',
    exactQueries: ['medical vs allied health degrees', 'medical & allied health degrees'],
    keywords: ['medical vs allied', 'allied health', 'pharm-d vs dpt', 'nursing scope', 'allied health scope'],
    weight: 5,
    answer: `### Medical (MBBS/BDS) vs Allied Health Sciences in Pakistan
Understanding the differences helps Pre-Medical students plan realistically:

- **MBBS / BDS (5–6 Years):** Physician/surgeon/dentist clinical authority; requires top MDCAT merit and multi-year specialization (FCPS/USMLE/PLAB) for peak earnings.
- **Doctor of Pharmacy (Pharm-D, 5 Years):** Strong careers in pharmaceutical industry, clinical/hospital pharmacy, regulatory affairs, and Gulf/international licensing.
- **Doctor of Physical Therapy (DPT, 5 Years):** Rehabilitation clinics, sports therapy, hospital physiotherapy, and independent practice.
- **BS Nursing (4 Years):** Currently one of the **fastest pathways for international healthcare jobs** (UK, Middle East, Canada, Australia) and hospital placements in Pakistan.`,
    resources: () =>
      dedupeResources([
        buildDegreeResource('mbbs'),
        buildDegreeResource('pharm-d'),
        buildDegreeResource('bs-nursing'),
      ]),
  },
  {
    id: 'scholarships-pakistan',
    category: 'Scholarships',
    exactQueries: [
      'scholarships for pakistani students',
      'need-based university financial aid',
      'merit scholarships after fsc',
    ],
    keywords: ['scholarship', 'scholarships', 'financial aid', 'ehsaas', 'honhaar', 'peef', 'hec need-based', 'fee waiver'],
    weight: 5,
    answer: `### Major Scholarships & Financial Aid for Pakistani Students
Do not rule out top universities because of tuition fees — check these active options early:

- **Government Need + Merit Programs:** **HEC Need-Based Scholarships** (60+ public universities), **PEEF** (Punjab Educational Endowment Fund), **CM Punjab Honhaar Scholarship**, **SEEF** (Sindh), and **EEF** (KP).
- **University Institutional Aid:** **LUMS NOP** (National Outreach Programme — up to 100%+ fee & stipend), **NUST Financial Aid**, **IBA Financial Assistance**, **AKU Financial Aid**, and **FAST/GIKI Merit & Loan Schemes**.
- **Top Merit Fee Waivers:** Board position holders and top entry-test scorers qualify for 50–100% tuition waivers at many public & private campuses.

**Checklist:** Keep CNIC/B-Form, father/guardian income proof, utility bills, and attested marksheets scanned before admission deadlines.`,
    resources: () =>
      dedupeResources([
        buildBlogResource('hec-ehsaas-scholarships-guide'),
        STATIC_RESOURCES.dashboard,
        STATIC_RESOURCES.appointment,
      ]),
  },
  {
    id: 'international-scholarships',
    category: 'Scholarships',
    exactQueries: ['international scholarships for pakistani students', 'study abroad guidance'],
    keywords: ['international scholarship', 'study abroad', 'fulbright', 'chevening', 'daad', 'csc', 'erasmus', 'turkiye burslari', 'hungary stipendium'],
    weight: 5,
    answer: `### Top International Scholarships for Pakistani Students
Pakistani students regularly win fully funded scholarships abroad for undergraduate and postgraduate study:

- **Undergraduate Abroad:** **Türkiye Bursları** (Turkey), **Stipendium Hungaricum** (Hungary — HEC nominated), **Chinese Government Scholarship (CSC)**, and US university need-based aid.
- **Master's / PhD (Fully Funded):** **Fulbright Pakistan** (USA), **Chevening** (UK), **Commonwealth**, **Erasmus Mundus** (Europe), and **DAAD** (Germany).
- **How to Prepare Early (From Semester 1):** Maintain strong GPA (3.5+/4.0), build leadership/volunteer impact, prepare **IELTS** (6.5–7.5+) or TOEFL, and gain research/internship experience.`,
    resources: () =>
      dedupeResources([
        buildBlogResource('hec-ehsaas-scholarships-guide'),
        STATIC_RESOURCES.assessment,
        STATIC_RESOURCES.appointment,
      ]),
  },
  {
    id: 'nust-net-prep',
    category: 'Entry Tests',
    exactQueries: ['how to prepare for nust net', 'net & ecat guide'],
    keywords: ['nust net', 'net preparation', 'prepare for net', 'nust test', 'nust entry test'],
    weight: 6,
    answer: `### How to Prepare for NUST NET (2026 Strategy)
**NUST NET carries 75% weight** in your aggregate (200 MCQs, 180 minutes, **no negative marking**):

- **Subject Weightage (Engineering / Computing):** Mathematics (50% — 100 MCQs), Physics (30% — 60 MCQs), English (20% — 40 MCQs). *(Pre-Medical applicants applying for CS take NET Applied Sciences or Basic Math depending on updated NUST policy — verify your test stream on NUST UG portal.)*
- **Best Study Sources:** Punjab & Federal (PTB/FBISE) FSc textbooks line-by-line + **OETP Engineering/CS MCQ Book** + **KIPS FUNG** practice drills.
- **Strategy:** Attempt multiple NET series (NET-1 through NET-4) — NUST considers your **highest score**! Aim for **150+/200** for top CS/SE/AI seats in Islamabad.`,
    resources: () =>
      dedupeResources([
        buildBlogResource('nust-fast-mdcat-prep-2026'),
        buildDegreeResource('bs-cs'),
        STATIC_RESOURCES.assessment,
      ]),
  },
  {
    id: 'mdcat-prep',
    category: 'Entry Tests',
    exactQueries: ['mdcat preparation guide', 'mdcat & nums guide'],
    keywords: ['mdcat', 'nums', 'medical entry test', 'pmdC', 'uhs mdcat', 'duhs mdcat'],
    weight: 6,
    answer: `### MDCAT Preparation Guide for Pakistani Students
With **50% aggregate weight** under PMDC, every MCQ in MDCAT counts:

- **Focus Order:** Master your **provincial board textbook** (PTB / STB / KTB / FBISE) first — nearly 80%+ of conceptual & factual questions come straight from textbook lines and diagrams.
- **Daily Balance:** Allocate ~45% time to Biology, ~25% Chemistry, ~20% Physics numericals, and ~10% English + Logical Reasoning.
- **Active Recall & Timed Mocks:** Maintain an error notebook of missed MCQs and complete full-length 3.5-hour timed practice tests every week during your final 2 months.`,
    resources: () =>
      dedupeResources([
        buildBlogResource('nust-fast-mdcat-prep-2026'),
        buildDegreeResource('mbbs'),
        buildDegreeResource('pharm-d'),
      ]),
  },
  {
    id: 'ecat-prep',
    category: 'Entry Tests',
    exactQueries: ['ecat & engineering entry test guide'],
    keywords: ['ecat', 'uet test', 'ned test', 'engineering entry test', 'giki test', 'fast test'],
    weight: 5,
    answer: `### ECAT & Top Engineering Entry Tests Guide
Key engineering & tech admission tests in Pakistan have distinct rules you should know:

- **UET ECAT:** 100 MCQs in 100 minutes (Math, Physics, Chemistry/Computer Science, English). **Negative marking applies (-1 per wrong MCQ)** — never blindly guess!
- **FAST-NU Admission Test:** Heavy emphasis on Advanced Math, Basic Math, IQ & English — **strict negative marking applies**. Accuracy beats speed.
- **NED / MUET / GIKI Tests:** Focus strongly on FSc Physics formulas, Trigonometry, Conics, Calculus, and Matrices.
- **Core Tip:** Drill speed calculations without a calculator and memorize standard trigonometric identities & physics unit conversions.`,
    resources: () =>
      dedupeResources([
        buildBlogResource('nust-fast-mdcat-prep-2026'),
        buildDegreeResource('eng-bs-electrical'),
        STATIC_RESOURCES.roadmaps,
      ]),
  },
  {
    id: 'entry-test-study-plan',
    category: 'Entry Tests',
    exactQueries: ['entry test study plan'],
    keywords: ['entry test study plan', 'entry test schedule', 'test preparation plan', 'weeks before test'],
    weight: 5,
    answer: `### 8-Week High-Yield Entry Test Study Plan
Whether preparing for NET, MDCAT, ECAT, or FAST-NU, follow this weekly rhythm:

- **Weeks 1–4 (Concept & Textbook Sweep):** Complete 2 chapters/day directly from board textbooks, summarize formulas on flashcards, and solve 80–100 topic MCQs daily.
- **Weeks 5–6 (Weak-Area Repair + Speed):** Re-solve every wrong MCQ from Weeks 1–4; practice timed 30-minute mini-tests without a calculator.
- **Weeks 7–8 (Full Past Papers & Mock Mode):** Take 3–4 full simulated exams per week at the exact exam time slot (morning/afternoon) and review every mistake the same evening.`,
    resources: () =>
      dedupeResources([
        buildBlogResource('nust-fast-mdcat-prep-2026'),
        STATIC_RESOURCES.assessment,
      ]),
  },
  {
    id: 'tech-skills-with-bs',
    category: 'Skills & Jobs',
    exactQueries: [
      'best tech skills to learn with bs',
      'skills needed for ai & software jobs',
    ],
    keywords: ['tech skills', 'skills to learn', 'skills needed for ai', 'software jobs skills', 'skills with bs'],
    weight: 5,
    answer: `### High-Demand Tech Skills to Build Alongside Your BS Degree
In Pakistan's 2026 tech market, combining a BS degree with practical engineering skills puts you ahead of 80% of graduates:

- **Universal Engineering Core:** Git/GitHub, Linux terminal, SQL databases, REST APIs, Problem Solving (DSA).
- **Web & Product Track:** TypeScript, React / Next.js, Node.js or Python FastAPI, PostgreSQL, Docker & Cloud deployment.
- **AI / Data Track:** Python, NumPy/Pandas, Scikit-learn, PyTorch, LLM API integration, RAG & Data Visualization.
- **Cybersecurity / Cloud Track:** Networking fundamentals, Linux security, AWS/Azure fundamentals, SIEM & Vulnerability assessment.

**Rule:** Pick **one main stack** for 6 months instead of jumping between 5 tutorials.`,
    resources: () =>
      dedupeResources([
        buildDegreeResource('bs-ai'),
        buildDegreeResource('bs-se'),
        buildBlogResource('top-10-high-paying-cs-ai-degrees'),
      ]),
  },
  {
    id: 'build-projects-university',
    category: 'Skills & Jobs',
    exactQueries: ['how to build projects during university'],
    keywords: ['build projects', 'portfolio projects', 'fyp', 'github portfolio', 'internships'],
    weight: 5,
    answer: `### How to Build Real Projects During University
Recruiters and remote clients look for **proof of work**, not cloned tutorials:

- **Semester 1–2:** Solve real campus/student pain points (e.g., GPA/aggregate calculator, timetable scheduler, notes organizer).
- **Semester 3–4:** Build full-stack or data apps with authentication, real databases, and live deployment (hosted URL + clean GitHub README with screenshots).
- **Semester 5–6:** Contribute to open-source repos, join hackathons/competitions (NASCON, Procom, Softec), and turn your strongest project into an **internship pitch** on LinkedIn.
- **Avoid:** Leaving generic tutorial names on your resume — customize features and explain technical trade-offs.`,
    resources: () =>
      dedupeResources([
        buildDegreeResource('bs-cs'),
        buildDegreeResource('bs-se'),
        STATIC_RESOURCES.roadmaps,
      ]),
  },
  {
    id: 'freelancing-remote-jobs',
    category: 'Skills & Jobs',
    exactQueries: ['freelancing and remote jobs for students'],
    keywords: ['freelancing', 'remote jobs', 'remote work', 'earn in usd', 'upwork', 'fiverr', 'earn while studying'],
    weight: 5,
    answer: `### Freelancing & Remote Career Guide for Pakistani Students
Earning in USD while studying is realistic if you approach freelancing like a **specialized skill business**:

- **Best Skills for Student Freelancing:** Full-stack web development, UI/UX design (Figma), Mobile apps (Flutter/React Native), Python automation/AI workflows, Data analytics, and Technical content/SEO.
- **When to Start:** Build 2–3 strong portfolio case studies during Years 1–2 before pitching clients, so your GPA does not drop while you lack fundamentals.
- **Client Acquisition:** Combine **LinkedIn outreach + niche portfolio samples + Upwork/Fiverr** with clear communication and reliable deadlines. Never neglect core degree exams in the process.`,
    resources: () =>
      dedupeResources([
        buildDegreeResource('web-development'),
        buildDegreeResource('ui-ux-design'),
        buildBlogResource('top-10-high-paying-cs-ai-degrees'),
      ]),
  },
  {
    id: 'study-consistency-schedule',
    category: 'Study Help',
    exactQueries: [
      'how to stay consistent in fsc',
      'how to make a study schedule',
    ],
    keywords: ['consistent in fsc', 'study schedule', 'time table', 'timetable', 'procrastination', 'study consistency', 'focus study'],
    weight: 5,
    answer: `### Building a Consistent FSc / A-Level Study Schedule
Consistency beats 12-hour burnout cramming every time:

- **Use Time-Blocking (Not 20-Item To-Do Lists):**
  - **Block 1 (90 mins — Peak Focus):** Hard conceptual subjects (Physics/Math/Organic Chem) right after school/college rest.
  - **Block 2 (60 mins — Practice):** Past paper questions or board numericals under timer.
  - **Block 3 (45 mins — Recall):** Biology/Theory revision using active recall (close the book and write/explain key points from memory).
- **Weekly Reset:** Keep **Sunday evening** for weekly test review + planning next week so small backlogs never pile up before board exams.`,
    resources: () =>
      dedupeResources([
        buildBlogResource('nust-fast-mdcat-prep-2026'),
        STATIC_RESOURCES.assessment,
      ]),
  },
  {
    id: 'improve-math-cs-eng',
    category: 'Study Help',
    exactQueries: ['how to improve math for cs & engineering'],
    keywords: ['improve math', 'math for cs', 'weak in math', 'mathematics', 'calculus', 'pre-medical math'],
    weight: 5,
    answer: `### How to Improve Math for CS, AI & Engineering
Struggling with Math in FSc or first-year university is **fixable** when you fix foundational gaps in order:

1. **Patch Algebra & Trigonometry First (2 Weeks):** Fractions, inequalities, logarithms, quadratic equations, and trig identities power almost all of Calculus.
2. **Switch from Reading Solutions to Solving Blind:** Never stare at solved examples. Attempt 5–10 problems yourself, check where you got stuck, and re-solve them the next day.
3. **Connect Math to Intuition:** Use visual channels/tools (Desmos, 3Blue1Brown, Khan Academy) for **Vectors, Matrices, Derivatives & Probability** — critical for AI, Graphics, and Engineering.
4. **Consistency:** **45 minutes of daily Math practice** outperforms a 5-hour weekend cram.`,
    resources: () =>
      dedupeResources([
        buildDegreeResource('bs-cs'),
        buildDegreeResource('bs-ai'),
        buildDegreeResource('eng-bs-electrical'),
      ]),
  },
  {
    id: 'board-and-entry-test-together',
    category: 'Study Help',
    exactQueries: ['how to prepare for board + entry test together'],
    keywords: ['board + entry test', 'board and entry test', 'fsc and mdcat', 'fsc and net', 'balance board'],
    weight: 5,
    answer: `### How to Prepare for Board Exams & Entry Tests Together
Because FSc Part-II chapters make up a huge share of both **Board exams** and **NET / MDCAT / ECAT**, smart alignment saves double work:

- **Same-Chapter Rule:** Whenever you finish a Physics, Math, Chemistry, or Biology chapter for board prep, immediately solve **40–60 entry-test MCQs** from that exact chapter while formulas are fresh.
- **2nd-Year Strategy (Aug–Feb):** 80% Board + 2nd-Year concepts, 20% weekend Part-I revision MCQs.
- **Pre-Board Sprint (Mar–May):** Shift to 100% Board long/short questions & numericals to secure maximum FSc percentage.
- **Post-Board Sprint (Jun–Jul):** 100% timed past-paper entry-test simulation.`,
    resources: () =>
      dedupeResources([
        buildBlogResource('nust-fast-mdcat-prep-2026'),
        STATIC_RESOURCES.assessment,
      ]),
  },
];

const GREETING_PATTERNS = ['assalam', 'salam', 'hello', 'hi ', 'hey', 'aoa', 'slm'];

function normalizeQuery(text: string): string {
  return text.trim().toLowerCase().replace(/\s+/g, ' ');
}

export function getPreparedCareerGuidance(query: string): PreparedGuidanceResult {
  const clean = normalizeQuery(query);

  if (!clean) {
    return {
      topicId: 'default-overview',
      category: 'Career Helper',
      matchedDirectly: false,
      answer: `### Dreampath AI Career Help
I can help you explore **Pakistani universities, 4-year degree roadmaps, entry tests (MDCAT, NET, ECAT), scholarships, and skills**!

Choose a category pill above or ask a specific question such as **"BS AI vs BS CS"**, **"How to prepare for NUST NET"**, or **"Scholarships for Pakistani students"**.`,
      resources: dedupeResources([
        STATIC_RESOURCES.assessment,
        STATIC_RESOURCES.roadmaps,
        STATIC_RESOURCES.dashboard,
      ]),
    };
  }

  // 1. Exact quick-question or exact phrase match
  for (const topic of KNOWLEDGE_TOPICS) {
    if (topic.exactQueries.some((q) => normalizeQuery(q) === clean)) {
      return {
        topicId: topic.id,
        category: topic.category,
        matchedDirectly: true,
        answer: topic.answer,
        resources: topic.resources(),
      };
    }
  }

  // 2. Keyword score matching
  let bestTopic: KnowledgeTopic | null = null;
  let bestScore = 0;

  for (const topic of KNOWLEDGE_TOPICS) {
    let score = 0;
    for (const kw of topic.keywords) {
      if (clean.includes(kw.toLowerCase())) {
        score += (topic.weight || 3) + (kw.length > 10 ? 2 : 0);
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestTopic = topic;
    }
  }

  if (bestTopic && bestScore > 0) {
    return {
      topicId: bestTopic.id,
      category: bestTopic.category,
      matchedDirectly: bestScore >= 4,
      answer: bestTopic.answer,
      resources: bestTopic.resources(),
    };
  }

  // 3. Greeting handler
  if (GREETING_PATTERNS.some((g) => clean === g.trim() || clean.startsWith(g))) {
    return {
      topicId: 'greeting',
      category: 'Career Helper',
      matchedDirectly: true,
      answer: `**Wa Alaikum Assalam!** Welcome to **Dreampath AI Career Help**.

Tell me your **education level** (e.g., Matric, FSc Pre-Medical, FSc Pre-Engineering, ICS, I.Com, A-Level) and **interests**, or tap any category above to get instant Pakistani university, roadmap, scholarship, and entry test guidance!`,
      resources: dedupeResources([
        STATIC_RESOURCES.assessment,
        STATIC_RESOURCES.roadmaps,
        STATIC_RESOURCES.appointment,
      ]),
    };
  }

  // 4. Smart general Pakistani career guidance fallback (when topic isn't exact)
  return {
    topicId: 'general-pakistani-guidance',
    category: 'Career Helper',
    matchedDirectly: false,
    answer: `### Dreampath AI Career Guidance Summary
Here is the most reliable way to approach your question about **"${query.trim().slice(0, 80)}"**:

- **Match Your Academic Track:** Compare Pakistani degree eligibility across **Computing/AI, Medical & Allied Health, Engineering, and Business & Law** before locking a single university.
- **Check Entry Tests & Aid Early:** Track NUST NET, MDCAT, ECAT, FAST-NU, and HEC/PEEF/university financial aid deadlines early so you always have strong backups.
- **Combine Degree + Practical Skills:** Start building portfolio projects, certifications, or internships during your degree.

Use the verified Dreampath AI tools below to get tailored recommendations:`,
    resources: dedupeResources([
      STATIC_RESOURCES.assessment,
      STATIC_RESOURCES.roadmaps,
      buildBlogResource('5-simple-steps-to-choose-the-right-career'),
    ]),
  };
}

/**
 * Computes verified, topic-relevant Dreampath AI resource cards for ANY online AI or offline reply
 * by analyzing both the student's question and the assistant's response.
 */
export function matchVerifiedResourcesForExchange(
  userQuery: string,
  assistantReply: string
): ChatResourceCard[] {
  const combined = `${userQuery || ''} ${assistantReply || ''}`.toLowerCase();
  const candidates: Array<ChatResourceCard | null> = [];

  // Specific degrees mentioned or relevant
  if (combined.includes('artificial intelligence') || combined.includes('bs ai') || combined.includes('machine learning')) {
    candidates.push(buildDegreeResource('bs-ai'));
  }
  if (combined.includes('computer science') || combined.includes('bs cs') || combined.includes('fast-nuces')) {
    candidates.push(buildDegreeResource('bs-cs'));
  }
  if (combined.includes('software engineering') || combined.includes('bs se')) {
    candidates.push(buildDegreeResource('bs-se'));
  }
  if (combined.includes('information technology') || combined.includes('bs it')) {
    candidates.push(buildDegreeResource('bs-it'));
  }
  if (combined.includes('cybersecurity') || combined.includes('cyber security')) {
    candidates.push(buildDegreeResource('bs-cyber-security'));
  }
  if (combined.includes('mbbs') || combined.includes('kemu') || combined.includes('duhs') || combined.includes('aku')) {
    candidates.push(buildDegreeResource('mbbs'));
  }
  if (combined.includes('pharm-d') || combined.includes('pharm.d') || combined.includes('pharmacy')) {
    candidates.push(buildDegreeResource('pharm-d'));
  }
  if (combined.includes('physical therapy') || combined.includes('dpt')) {
    candidates.push(buildDegreeResource('dpt'));
  }
  if (combined.includes('nursing')) {
    candidates.push(buildDegreeResource('bs-nursing'));
  }
  if (combined.includes('electrical engineering')) {
    candidates.push(buildDegreeResource('eng-bs-electrical'));
  }
  if (combined.includes('mechanical engineering')) {
    candidates.push(buildDegreeResource('eng-bs-mechanical'));
  }
  if (combined.includes('civil engineering')) {
    candidates.push(buildDegreeResource('eng-bs-civil'));
  }
  if (combined.includes('bba') || combined.includes('business administration')) {
    candidates.push(buildDegreeResource('bus-bba-hons'));
  }
  if (combined.includes('acca')) {
    candidates.push(buildDegreeResource('bus-acca'));
  }
  if (combined.includes('chartered accountancy') || combined.includes('icap')) {
    candidates.push(buildDegreeResource('bus-ca-icap'));
  }
  if (combined.includes('llb') || combined.includes('law')) {
    candidates.push(buildDegreeResource('llb'));
  }

  // Relevant published blog articles
  if (combined.includes('scholarship') || combined.includes('ehsaas') || combined.includes('peef') || combined.includes('hec') || combined.includes('financial aid') || combined.includes('fulbright')) {
    candidates.push(buildBlogResource('hec-ehsaas-scholarships-guide'));
  }
  if (combined.includes('mdcat') || combined.includes('ecat') || combined.includes('nust net') || combined.includes('entry test') || combined.includes('nums')) {
    candidates.push(buildBlogResource('nust-fast-mdcat-prep-2026'));
  }
  if (combined.includes('computer science') || combined.includes('bs ai') || combined.includes('high-paying') || combined.includes('tech')) {
    candidates.push(buildBlogResource('top-10-high-paying-cs-ai-degrees'));
  }
  if (combined.includes('choose') || combined.includes('confused') || combined.includes('fsc') || combined.includes('matric')) {
    candidates.push(buildBlogResource('5-simple-steps-to-choose-the-right-career'));
  }

  // Core platform tools matched to intent
  if (combined.includes('counseling') || combined.includes('counselling') || combined.includes('book') || combined.includes('1-to-1')) {
    candidates.push(STATIC_RESOURCES.appointment);
  }
  if (combined.includes('assessment') || combined.includes('12-question') || combined.includes('suits me') || combined.includes('choose')) {
    candidates.push(STATIC_RESOURCES.assessment);
  }
  if (combined.includes('roadmap') || combined.includes('4-year') || combined.includes('4 year') || combined.includes('pathway')) {
    candidates.push(STATIC_RESOURCES.roadmaps);
  }
  if (combined.includes('universit') || combined.includes('eligibility') || combined.includes('merit')) {
    candidates.push(STATIC_RESOURCES.dashboard);
  }

  // Ensure 2-3 high-value resources even for broad questions
  if (candidates.filter(Boolean).length < 2) {
    candidates.push(STATIC_RESOURCES.assessment, STATIC_RESOURCES.roadmaps);
  }

  return dedupeResources(candidates, 3);
}
