import { DEGREES } from '../data';
import { Degree, DomainType } from '../types';

export interface StudentAcademicInfo {
  fullName: string;
  email: string;
  city: string;
  province: string;
  educationLevel: string;
  academicPercentage: string;
}

export type AssessmentAnswers = Record<number, string>;

export type EligibilityStatus =
  | 'Directly Eligible'
  | 'Conditional / Prerequisite Note'
  | 'Alternative / Bridging Route';

export interface ScoredRecommendation {
  degree: Degree;
  matchScore: number;
  rawScore: number;
  maxScore: number;
  eligibilityStatus: EligibilityStatus;
  eligibilityNote: string;
  mathRequirementNote: string;
  matchReasons: string[];
  summaryExplanation: string;
  verifiedDuration: string;
  importantSubjects: string[];
  requiredSkills: string[];
  careerOpportunities: string[];
  admissionConsiderations: string[];
  alternativeDegrees: string[];
}

export interface RoadmapPhase {
  phaseLabel: string;
  title: string;
  focusSummary: string;
  actionItems: string[];
  recommendedResources: string[];
}

export interface PersonalizedRoadmap {
  targetDegreeTitle: string;
  targetDomain: DomainType;
  entryTests: string[];
  phases: RoadmapPhase[];
}

export interface AssessmentEvaluation {
  primaryDomain: DomainType;
  recommendations: ScoredRecommendation[];
  answeredCount: number;
  completionPercentage: number;
  alignmentSummary: string;
  mismatchNotice: string | null;
  recommendedUniversities: string[];
  roadmap: PersonalizedRoadmap;
}

const POSTGRADUATE_ONLY_IDS = new Set([
  'llm-specialist',
  'law-llm-master-of-laws',
  'judiciary-path',
  'law-judicial-services-civil-judge',
  'css-path',
]);

const HIGH_MATH_DEGREE_IDS = new Set([
  'bs-cs',
  'bs-se',
  'bs-ai',
  'bs-data-science',
  'bs-cyber-security',
  'eng-bs-computer',
  'eng-bs-software',
  'eng-bs-electrical',
  'eng-bs-mechanical',
  'eng-bs-civil',
  'eng-bs-chemical',
  'eng-bs-industrial',
  'eng-bs-mechatronics',
  'eng-bs-automotive',
  'eng-bs-aerospace',
  'eng-bs-electronic',
  'eng-bs-telecom',
  'sci-bs-mathematics',
  'sci-bs-statistics',
  'sci-bs-physics',
  'bus-bs-economics-and-finance',
  'bus-bs-economics',
  'bus-ca-icap',
]);

const MODERATE_MATH_DEGREE_IDS = new Set([
  'bs-it',
  'web-development',
  'app-development',
  'cyber-security-skill',
  'eng-bs-biomedical',
  'dae-civil',
  'dae-electrical',
  'dae-mechanical',
  'bus-bba-hons',
  'bus-bs-banking-and-finance',
  'bus-bs-commerce',
  'bus-bs-forensic-accounting',
  'bus-bs-supply-chain-management',
  'bus-acca',
  'sci-bs-chemistry',
  'sci-bs-biochemistry',
]);

const CLINICAL_BIO_DEGREE_IDS = new Set([
  'mbbs',
  'pharm-d',
  'dpt',
  'dvm',
  'bs-nursing',
  'bs-mlt',
  'bs-microbiology',
  'bs-nutrition',
  'bs-physiology',
  'bs-radiologic-tech',
  'mlt-cert',
  'htc-cert',
  'pharmacy-assistant',
]);

const ENGINEERING_PEC_IDS = new Set([
  'eng-bs-civil',
  'eng-bs-mechanical',
  'eng-bs-electrical',
  'eng-bs-chemical',
  'eng-bs-industrial',
  'eng-bs-mechatronics',
  'eng-bs-automotive',
  'eng-bs-aerospace',
  'eng-bs-biomedical',
  'eng-bs-computer',
  'eng-bs-telecom',
  'eng-bs-electronic',
  'eng-bs-software',
]);

const COMPUTING_DEGREE_IDS = new Set([
  'bs-cs',
  'bs-se',
  'bs-it',
  'bs-ai',
  'bs-data-science',
  'bs-cyber-security',
  'web-development',
  'app-development',
  'cyber-security-skill',
  'eng-bs-computer',
  'eng-bs-software',
]);

const DESIGN_MEDIA_IDS = new Set([
  'ui-ux-design',
  'arts-bachelor-of-communication-design',
  'arts-bachelor-of-fine-arts',
  'arts-bachelor-of-textile-design',
  'arts-bs-media-and-communication-studies',
  'arts-bs-development-communication',
  'bus-digital-marketing',
  'web-development',
]);

const ENTREPRENEURIAL_IDS = new Set([
  'bus-bba-hons',
  'bus-digital-marketing',
  'bus-ecommerce-management',
  'bus-sales-bookkeeping',
  'bus-bs-supply-chain-management',
  'web-development',
  'app-development',
  'bs-se',
  'eng-bs-industrial',
  'arts-bachelor-of-communication-design',
]);

const RESEARCH_HEAVY_IDS = new Set([
  'bs-ai',
  'bs-data-science',
  'sci-bs-biotechnology',
  'sci-bs-genetics',
  'sci-bs-biochemistry',
  'sci-bs-physics',
  'sci-bs-chemistry',
  'sci-bs-mathematics',
  'sci-bs-statistics',
  'sci-bs-environmental',
  'sci-bs-coastal-marine',
  'sci-bs-zoology',
  'sci-bs-botany',
  'bs-microbiology',
  'bs-physiology',
  'soc-bs-psychology-science',
]);

const PUBLIC_SERVICE_LAW_IDS = new Set([
  'llb',
  'law-bs-criminology',
  'law-bs-criminology-legal-studies',
  'soc-bs-international-relations',
  'soc-bs-political-science',
  'soc-bs-public-administration',
  'soc-bs-sociology',
  'soc-bs-social-work',
  'soc-bs-disaster-management',
  'soc-bs-psychology-arts',
  'soc-bs-psychology-science',
  'bs-public-health',
]);

const HIGHLY_COMPETITIVE_IDS = new Set([
  'mbbs',
  'bs-cs',
  'bs-ai',
  'bs-se',
  'bs-data-science',
  'eng-bs-electrical',
  'eng-bs-mechanical',
  'eng-bs-aerospace',
  'bus-ca-icap',
]);

function inferQ1FromEducationLevel(educationLevel?: string): string | undefined {
  if (!educationLevel) return undefined;
  const val = educationLevel.toLowerCase();
  if (val.includes('pre-engineering')) return 'A';
  if (val.includes('pre-medical')) return 'B';
  if (val.includes('ics') || val.includes('computer')) return 'C';
  if (val.includes('commerce') || val.includes('i.com')) return 'D';
  if (val.includes('dae')) return 'E';
  if (val.includes('o-level') || val.includes('matric')) return 'F';
  if (val.includes('a-level') && (val.includes('science') || val.includes('ics'))) return 'G';
  if (val.includes('a-level') && val.includes('commerce')) return 'H';
  if (val.includes('a-level') || val.includes('arts') || val.includes('humanities') || val.includes('fa')) return 'I';
  return undefined;
}

function inferQ2FromPercentage(pct?: string): string | undefined {
  if (!pct) return undefined;
  const val = pct.toLowerCase();
  if (val.includes('80%')) return 'A';
  if (val.includes('70%')) return 'B';
  if (val.includes('60%')) return 'C';
  if (val.includes('below')) return 'D';
  return undefined;
}

function getEffectiveQ1(answers: AssessmentAnswers, info: StudentAcademicInfo): string | undefined {
  return answers[1] || inferQ1FromEducationLevel(info.educationLevel);
}

function getEffectiveQ2(answers: AssessmentAnswers, info: StudentAcademicInfo): string | undefined {
  return answers[2] || inferQ2FromPercentage(info.academicPercentage);
}

function evaluateEligibility(
  degree: Degree,
  q1: string | undefined,
  q2: string | undefined
): { status: EligibilityStatus; note: string; bonus: number } {
  const isClinicalBio = CLINICAL_BIO_DEGREE_IDS.has(degree.id);
  const isPecEng = ENGINEERING_PEC_IDS.has(degree.id);
  const isComputing = COMPUTING_DEGREE_IDS.has(degree.id);
  const isSkillOrDiploma = degree.category === 'Skill' || degree.category === 'Diploma';
  const isBusiness = degree.domain === DomainType.BUSINESS;
  const isArtsOrSocialOrLaw =
    degree.domain === DomainType.ARTS ||
    degree.domain === DomainType.SOCIAL_SCIENCES ||
    degree.domain === DomainType.LAW;

  // Low academic marks check for competitive programs
  const lowMarksWarning =
    q2 === 'D' && (HIGHLY_COMPETITIVE_IDS.has(degree.id) || isPecEng || degree.id === 'mbbs')
      ? ' Note: With marks below 60%, verify HEC/PEC/PMC minimum percentage eligibility (typically 50%–60%+) and consider skill diplomas or open-merit BS programs as safe backups.'
      : q2 === 'C' && (degree.id === 'mbbs' || degree.id === 'bs-cs' || degree.id === 'bs-ai')
      ? ' Note: With 60%–69% marks, admission to top public merit lists can be highly competitive; include strong entrance test prep and diverse public/private campus choices.'
      : '';

  if (!q1) {
    return {
      status: 'Conditional / Prerequisite Note',
      note: `Verify subject prerequisites (HSSC/A-Level equivalence) and entrance test requirements for ${degree.title}.${lowMarksWarning}`,
      bonus: 7,
    };
  }

  // Q1 = A: FSc Pre-Engineering
  if (q1 === 'A') {
    if (isClinicalBio) {
      if (degree.id === 'bs-nutrition' || degree.id === 'bs-public-health' || degree.id === 'bs-pe-sport-science') {
        return {
          status: 'Conditional / Prerequisite Note',
          note: `Some universities admit Pre-Engineering students into ${degree.title}, though Pre-Medical is preferred for clinical tracks.${lowMarksWarning}`,
          bonus: 6,
        };
      }
      return {
        status: 'Alternative / Bridging Route',
        note: `Clinical medical degrees like ${degree.title} normally require FSc Pre-Medical (Biology). Consider BS Biomedical Engineering, Biotechnology/Data Science, or Biology additional-paper equivalence if switching to healthcare.${lowMarksWarning}`,
        bonus: 2,
      };
    }
    return {
      status: 'Directly Eligible',
      note: `Your FSc Pre-Engineering background (Math, Physics, Chemistry) directly satisfies standard entry prerequisites for ${degree.title}.${lowMarksWarning}`,
      bonus: 14,
    };
  }

  // Q1 = B: FSc Pre-Medical
  if (q1 === 'B') {
    if (isClinicalBio || degree.domain === DomainType.HEALTH || degree.id === 'sci-bs-biotechnology' || degree.id === 'sci-bs-biochemistry' || degree.id === 'sci-bs-genetics' || degree.id === 'sci-bs-botany' || degree.id === 'sci-bs-zoology' || degree.id === 'sci-bs-environmental' || degree.id === 'sci-bs-chemistry') {
      return {
        status: 'Directly Eligible',
        note: `Your FSc Pre-Medical (Biology, Chemistry, Physics) directly matches prerequisites for ${degree.title}.${lowMarksWarning}`,
        bonus: 14,
      };
    }
    if (degree.id === 'eng-bs-biomedical') {
      return {
        status: 'Conditional / Prerequisite Note',
        note: `Many PEC-accredited universities allow FSc Pre-Medical students into BS Biomedical Engineering with deficiency Mathematics; verify specific university criteria.${lowMarksWarning}`,
        bonus: 10,
      };
    }
    if (isPecEng) {
      return {
        status: 'Alternative / Bridging Route',
        note: `Standard PEC BE/BS Engineering requires Intermediate Mathematics (Pre-Engineering/ICS or Additional Math). Without Additional Math, explore BS Biomedical/Computing bridging tracks.${lowMarksWarning}`,
        bonus: 3,
      };
    }
    if (isComputing) {
      if (isSkillOrDiploma) {
        return {
          status: 'Directly Eligible',
          note: `Hands-on tech skill tracks like ${degree.title} are open to FSc Pre-Medical students without requiring Additional Math exams.${lowMarksWarning}`,
          bonus: 12,
        };
      }
      return {
        status: 'Conditional / Prerequisite Note',
        note: `Many Pakistani universities accept FSc Pre-Medical students into ${degree.title} with mandatory non-credit Deficiency Math courses in Semesters 1–2; confirm each university's current policy.${lowMarksWarning}`,
        bonus: 9,
      };
    }
    return {
      status: 'Directly Eligible',
      note: `FSc Pre-Medical students are eligible to apply for ${degree.title} across major universities.${lowMarksWarning}`,
      bonus: 11,
    };
  }

  // Q1 = C: ICS / Computer Science
  if (q1 === 'C') {
    if (isComputing || isBusiness || isArtsOrSocialOrLaw || degree.id === 'sci-bs-mathematics' || degree.id === 'sci-bs-statistics' || degree.id === 'sci-bs-physics') {
      return {
        status: 'Directly Eligible',
        note: `Your ICS background gives direct entry into ${degree.title}.${lowMarksWarning}`,
        bonus: 14,
      };
    }
    if (isPecEng) {
      return {
        status: 'Conditional / Prerequisite Note',
        note: `ICS with Mathematics and Physics is accepted for ${degree.title} at most engineering universities; ICS with Statistics/Economics may face PEC restrictions.${lowMarksWarning}`,
        bonus: 10,
      };
    }
    if (isClinicalBio) {
      return {
        status: 'Alternative / Bridging Route',
        note: `${degree.title} generally requires FSc Pre-Medical (Biology). Consider Health Informatics, Data Science, or Bioinformatics as tech-aligned alternatives.${lowMarksWarning}`,
        bonus: 2,
      };
    }
    return {
      status: 'Conditional / Prerequisite Note',
      note: `Verify subject combination (Math/Physics/Stats) against target university prerequisites for ${degree.title}.${lowMarksWarning}`,
      bonus: 8,
    };
  }

  // Q1 = D: I.Com / Commerce
  if (q1 === 'D') {
    if (isBusiness || isArtsOrSocialOrLaw || isSkillOrDiploma) {
      return {
        status: 'Directly Eligible',
        note: `Your I.Com / Commerce qualification directly aligns with admissions for ${degree.title}.${lowMarksWarning}`,
        bonus: 14,
      };
    }
    if (degree.id === 'bs-it') {
      return {
        status: 'Conditional / Prerequisite Note',
        note: `Some universities admit I.Com students to BS IT or Business Analytics with foundational quantitative courses, while BS CS/SE typically require Intermediate Mathematics.${lowMarksWarning}`,
        bonus: 8,
      };
    }
    if (isComputing || isPecEng || isClinicalBio) {
      return {
        status: 'Alternative / Bridging Route',
        note: `${degree.title} usually requires Science/Math or Biology prerequisites. Look at Digital Marketing, E-Commerce, Fintech/BBA, or Skill Certifications as direct routes.${lowMarksWarning}`,
        bonus: 3,
      };
    }
    return {
      status: 'Conditional / Prerequisite Note',
      note: `Confirm subject prerequisites for ${degree.title} since I.Com focuses on commerce rather than lab sciences.${lowMarksWarning}`,
      bonus: 7,
    };
  }

  // Q1 = E: DAE
  if (q1 === 'E') {
    if (degree.category === 'Diploma' || degree.category === 'Skill') {
      return {
        status: 'Directly Eligible',
        note: `Your DAE background fits directly with practical technical and skill-based qualifications.${lowMarksWarning}`,
        bonus: 14,
      };
    }
    if (isPecEng || isComputing) {
      return {
        status: 'Conditional / Prerequisite Note',
        note: `DAE holders can apply on reserved DAE engineering seats or B.Tech / BS Engineering Technology / BS IT tracks matching their specialization (subject to IBCC/PBTE/SBTE rules).${lowMarksWarning}`,
        bonus: 11,
      };
    }
    if (isClinicalBio) {
      return {
        status: 'Alternative / Bridging Route',
        note: `${degree.title} requires FSc Pre-Medical; your DAE aligns much more naturally with engineering technology, computing, or industrial operations.${lowMarksWarning}`,
        bonus: 2,
      };
    }
    return {
      status: 'Directly Eligible',
      note: `With IBCC equivalence, DAE graduates can apply to many general BS programs in Business, Tech, and Management.${lowMarksWarning}`,
      bonus: 10,
    };
  }

  // Q1 = F: O-Levels / Matriculation
  if (q1 === 'F') {
    if (degree.category === 'Skill' || degree.category === 'Diploma') {
      return {
        status: 'Directly Eligible',
        note: `After Matric / O-Levels, you can enter ${degree.title} or DAE technical diplomas immediately.${lowMarksWarning}`,
        bonus: 13,
      };
    }
    return {
      status: 'Conditional / Prerequisite Note',
      note: `After Matric/O-Levels, choose the right 2-year Intermediate/A-Level stream (Pre-Med, Pre-Eng, ICS, or Commerce) to unlock university admission to ${degree.title}.${lowMarksWarning}`,
      bonus: 10,
    };
  }

  // Q1 = G: A-Levels (Science / Pre-Eng / ICS)
  if (q1 === 'G') {
    if (isClinicalBio) {
      return {
        status: 'Conditional / Prerequisite Note',
        note: `A-Levels Science students with Biology + Chemistry + Physics (plus IBCC Pre-Medical equivalence) are directly eligible for ${degree.title}; without Biology, consider CS/Engineering.${lowMarksWarning}`,
        bonus: 11,
      };
    }
    return {
      status: 'Directly Eligible',
      note: `A-Levels Science subjects (with IBCC equivalence) directly qualify you for ${degree.title}.${lowMarksWarning}`,
      bonus: 14,
    };
  }

  // Q1 = H: A-Levels (Commerce / Economics)
  if (q1 === 'H') {
    if (isBusiness || isArtsOrSocialOrLaw || isSkillOrDiploma) {
      return {
        status: 'Directly Eligible',
        note: `A-Levels Commerce/Economics (with IBCC equivalence) directly supports admission to ${degree.title}.${lowMarksWarning}`,
        bonus: 14,
      };
    }
    if (isComputing) {
      return {
        status: 'Conditional / Prerequisite Note',
        note: `Eligibility for ${degree.title} depends on whether A-Level Mathematics was taken (plus IBCC equivalence); otherwise consider Business Analytics, UI/UX, or E-Commerce.${lowMarksWarning}`,
        bonus: 8,
      };
    }
    return {
      status: 'Alternative / Bridging Route',
      note: `${degree.title} requires science lab subjects not typically included in Commerce/Economics A-Levels.${lowMarksWarning}`,
      bonus: 3,
    };
  }

  // Q1 = I: A-Levels / FA (Arts / Humanities)
  if (isArtsOrSocialOrLaw || isSkillOrDiploma || degree.domain === DomainType.BUSINESS) {
    return {
      status: 'Directly Eligible',
      note: `Your FA / Arts & Humanities background directly qualifies you for ${degree.title}.${lowMarksWarning}`,
      bonus: 13,
    };
  }
  return {
    status: 'Alternative / Bridging Route',
    note: `${degree.title} generally requires FSc Science/Math prerequisites. Consider UI/UX, Digital Marketing, Media & Communication, Law, or BBA as direct alternatives.${lowMarksWarning}`,
    bonus: 3,
  };
}

function getMathNote(degree: Degree, q6: string | undefined): string {
  const isHighMath = HIGH_MATH_DEGREE_IDS.has(degree.id);
  const isModMath = MODERATE_MATH_DEGREE_IDS.has(degree.id);

  if (isHighMath) {
    if (q6 === 'A') return 'Strong quantitative match: this pathway makes heavy use of calculus, linear algebra, probability, and analytical modeling.';
    if (q6 === 'C') return 'Learning plan recommended: this degree requires calculus, discrete math, and statistics—plan a focused 6–8 week math refresher before semester 1.';
    if (q6 === 'D') return 'Math caution: this pathway demands substantial formal mathematics; evaluate whether applied or creative tracks suit you better.';
    return 'Moderate-to-high quantitative focus: expect core university courses in calculus, statistics, and problem modeling.';
  }
  if (isModMath) {
    if (q6 === 'D') return 'Applied math present: involves practical numeracy, accounting, or basic logic rather than heavy pure calculus.';
    return 'Practical quantitative requirement: manageable business, applied IT, or technical numeracy.';
  }
  return 'Low formal math load: relies primarily on biological, clinical, analytical reading, communication, or creative skills.';
}

function buildMatchReasons(
  degree: Degree,
  answers: AssessmentAnswers,
  eligibilityStatus: EligibilityStatus
): string[] {
  const reasons: string[] = [];
  const q3 = answers[3];
  const q4 = answers[4];
  const q5 = answers[5];
  const q6 = answers[6];
  const q7 = answers[7];
  const q8 = answers[8];
  const q9 = answers[9];
  const q10 = answers[10];
  const q11 = answers[11];
  const q12 = answers[12];

  // Q3 primary interest reason
  if (q3 === 'A' && COMPUTING_DEGREE_IDS.has(degree.id)) {
    reasons.push(`Directly serves your primary interest in coding, logic, AI, and software systems (Q3).`);
  } else if (q3 === 'B' && degree.domain === DomainType.HEALTH) {
    reasons.push(`Aligns directly with your healthcare, biology, and patient-care interest (Q3).`);
  } else if (q3 === 'C' && (degree.domain === DomainType.ENGINEERING || degree.id === 'sci-bs-physics' || degree.id === 'sci-bs-mathematics')) {
    reasons.push(`Built around mathematics, physics, and technical problem-solving (Q3).`);
  } else if (q3 === 'D' && degree.domain === DomainType.BUSINESS) {
    reasons.push(`Focuses on business strategy, finance, markets, and entrepreneurship (Q3).`);
  } else if (q3 === 'E' && DESIGN_MEDIA_IDS.has(degree.id)) {
    reasons.push(`Combines visual creativity, UI/UX, media, and digital product craft (Q3).`);
  } else if (q3 === 'F' && PUBLIC_SERVICE_LAW_IDS.has(degree.id)) {
    reasons.push(`Connects law, policy, governance, and measurable social impact (Q3).`);
  } else if (q3 === 'G' && degree.domain === DomainType.NATURAL_SCIENCES) {
    reasons.push(`Matches your interest in environment, biology, research, and natural sciences (Q3).`);
  }

  // Q1 / Eligibility reason
  if (eligibilityStatus === 'Directly Eligible') {
    reasons.push(`Fits your current academic background without requiring major stream changes (Q1).`);
  } else if (eligibilityStatus === 'Conditional / Prerequisite Note') {
    reasons.push(`Viable cross-stream path with specific prerequisite or bridging math/test verification needed (Q1).`);
  }

  // Q4 + Q12 work environment & style
  if (q4 === 'A' && (COMPUTING_DEGREE_IDS.has(degree.id) || degree.id === 'ui-ux-design' || degree.id === 'bus-digital-marketing' || degree.id === 'bus-ecommerce-management')) {
    reasons.push(`Supports laptop-based, flexible, and remote-friendly project work (Q4).`);
  } else if (q4 === 'B' && (degree.domain === DomainType.HEALTH || RESEARCH_HEAVY_IDS.has(degree.id))) {
    reasons.push(`Prepares you for hospital, clinical, or scientific laboratory settings (Q4).`);
  } else if (q4 === 'C' && degree.domain === DomainType.ENGINEERING) {
    reasons.push(`Prepares you for industrial, site, hardware, and field engineering environments (Q4).`);
  } else if (q4 === 'D' && (degree.domain === DomainType.BUSINESS || degree.domain === DomainType.LAW)) {
    reasons.push(`Matches corporate, client-facing, financial, or leadership work settings (Q4).`);
  } else if (q4 === 'E' && DESIGN_MEDIA_IDS.has(degree.id)) {
    reasons.push(`Fits studio, agency, branding, and digital media collaboration (Q4).`);
  }

  // Q5 + Q9 career goals
  if ((q5 === 'B' || q9 === 'B') && (COMPUTING_DEGREE_IDS.has(degree.id) || DESIGN_MEDIA_IDS.has(degree.id) || degree.id === 'bus-ecommerce-management')) {
    reasons.push(`Strong global remote work and international freelancing potential after graduation (Q5/Q9).`);
  } else if ((q5 === 'D' || q9 === 'D') && ENTREPRENEURIAL_IDS.has(degree.id)) {
    reasons.push(`Equips you with venture, product, or agency-building skills for entrepreneurship (Q5/Q9).`);
  } else if ((q5 === 'C' || q9 === 'C' || q10 === 'D' || q10 === 'E') && (HIGHLY_COMPETITIVE_IDS.has(degree.id) || degree.id === 'bus-acca' || degree.id === 'bs-nursing' || RESEARCH_HEAVY_IDS.has(degree.id))) {
    reasons.push(`Recognized credential base for international Master's scholarships and global career mobility (Q5/Q9/Q10).`);
  } else if (q9 === 'E' && PUBLIC_SERVICE_LAW_IDS.has(degree.id)) {
    reasons.push(`Builds analytical writing, legal reasoning, and policy context useful for CSS / public service prep (Q9).`);
  }

  // Q6 + Q7 math & tech orientation
  if (q7 === 'A' && COMPUTING_DEGREE_IDS.has(degree.id)) {
    reasons.push(`Focuses directly on building software, AI systems, or technical infrastructure (Q7).`);
  } else if (q7 === 'B' && (degree.domain === DomainType.BUSINESS || DESIGN_MEDIA_IDS.has(degree.id) || degree.id === 'bs-it')) {
    reasons.push(`Lets you apply AI and modern digital tools inside business or creative workflows (Q7).`);
  } else if (q6 === 'D' && !HIGH_MATH_DEGREE_IDS.has(degree.id)) {
    reasons.push(`Respects your preference for minimal advanced mathematics while keeping strong career scope (Q6).`);
  } else if (q6 === 'C' && (HIGH_MATH_DEGREE_IDS.has(degree.id) || MODERATE_MATH_DEGREE_IDS.has(degree.id))) {
    reasons.push(`Rewards your willingness to learn mathematics steadily through structured foundational study (Q6).`);
  }

  // Q8 track / Q11 budget / Q12 work style
  if (q8 === 'A' && (degree.category === 'Skill' || degree.category === 'Diploma')) {
    reasons.push(`Matches your preference for a fast, skill-first diploma/certificate route (Q8).`);
  } else if (q8 === 'C' && (degree.duration.includes('5') || degree.category === 'Doctor level Career' || degree.id === 'llb')) {
    reasons.push(`Matches your readiness for a structured 5-year professional qualification (Q8).`);
  }

  if (q11 === 'A' || q11 === 'C') {
    reasons.push(`Offered at reputable public-sector and scholarship-supported Pakistani universities (Q11).`);
  }

  if (q12 === 'C' && (degree.domain === DomainType.HEALTH || PUBLIC_SERVICE_LAW_IDS.has(degree.id) || degree.id === 'arts-bed-hons-elementary')) {
    reasons.push(`Centers on helping people directly through care, guidance, or community service (Q12).`);
  } else if (q12 === 'E' && RESEARCH_HEAVY_IDS.has(degree.id)) {
    reasons.push(`Appeals to your curiosity for research, experimentation, and deeper discovery (Q12).`);
  }

  if (reasons.length < 3) {
    reasons.push(`Offers structured curriculum coverage (${degree.subjects.slice(0, 3).join(', ')}) aligned with your profile.`);
  }

  return reasons.slice(0, 4);
}

function getRelevantUniversities(
  primaryDomain: DomainType,
  topDegrees: ScoredRecommendation[],
  answers: AssessmentAnswers,
  info: StudentAcademicInfo
): string[] {
  const budget = answers[11];
  const locationPref = answers[10];
  const cityLower = (info.city || '').toLowerCase();

  const pool = new Set<string>();

  // Pull verified universities directly from top matched degrees first
  topDegrees.forEach((rec) => {
    rec.degree.universities.slice(0, 4).forEach((u) => pool.add(u));
  });

  // Domain-level anchors across Pakistan
  const domainAnchors: Record<DomainType, string[]> = {
    [DomainType.TECHNOLOGY]: [
      'NUST Islamabad',
      'FAST-NUCES (Islamabad, Lahore, Karachi, Peshawar)',
      'COMSATS University Islamabad',
      'ITU Lahore',
      'NED University Karachi',
      'GIKI Swabi',
      'LUMS Lahore',
      'IBA Karachi',
    ],
    [DomainType.HEALTH]: [
      'King Edward Medical University Lahore',
      'Dow University of Health Sciences (DUHS) Karachi',
      'Khyber Medical University (KMU) Peshawar',
      'Aga Khan University (AKU) Karachi',
      'Liaquat University of Medical & Health Sciences (LUMHS) Jamshoro',
      'University of Health Sciences (UHS) Lahore',
      'Shifa Tameer-e-Millat University Islamabad',
    ],
    [DomainType.ENGINEERING]: [
      'NUST Islamabad',
      'UET Lahore',
      'NED University of Engineering & Technology Karachi',
      'PIEAS Islamabad',
      'UET Peshawar',
      'MUET Jamshoro',
      'GIKI Swabi',
    ],
    [DomainType.BUSINESS]: [
      'IBA Karachi',
      'LUMS Lahore',
      'NUST Business School (NBS) Islamabad',
      'Sukkur IBA University',
      'Quaid-i-Azam University (QAU) Islamabad',
      'ICAP / ACCA Approved Learning Partners',
      'IoBM Karachi',
    ],
    [DomainType.LAW]: [
      'Quaid-i-Azam University Islamabad',
      'University of the Punjab (Law College) Lahore',
      'LUMS Shaikh Ahmad Hassan School of Law Lahore',
      'International Islamic University (IIUI) Islamabad',
      'University of Karachi (School of Law)',
      'University of Sindh Jamshoro',
    ],
    [DomainType.NATURAL_SCIENCES]: [
      'Quaid-i-Azam University (QAU) Islamabad',
      'NUST Islamabad (ASAB / SNS)',
      'University of the Punjab Lahore',
      'University of Karachi (HEJ / Departments)',
      'GC University Lahore',
      'COMSATS University Islamabad',
    ],
    [DomainType.SOCIAL_SCIENCES]: [
      'Quaid-i-Azam University (QAU) Islamabad',
      'University of the Punjab Lahore',
      'NUST (S3H) Islamabad',
      'LUMS Lahore',
      'University of Karachi',
      'GC University Lahore',
    ],
    [DomainType.ARTS]: [
      'National College of Arts (NCA) Lahore / Rawalpindi',
      'Indus Valley School of Art and Architecture (IVS) Karachi',
      'Beaconhouse National University (BNU) Lahore',
      'University of the Punjab (CAD) Lahore',
      'University of Karachi (Visual Studies)',
      'COMSATS University (Architecture & Design) Islamabad / Lahore',
    ],
  };

  (domainAnchors[primaryDomain] || []).forEach((u) => pool.add(u));

  let list = Array.from(pool);

  // If user prefers public / affordable tuition (Q11 = A), prioritize public sector institutions
  if (budget === 'A') {
    const privateMarkers = ['lums', 'giki', 'aga khan', 'aku', 'shifa', 'iobm', 'beaconhouse', 'bnu', 'indus valley', 'ivs', 'fast-nuces'];
    const publicOnly = list.filter((u) => !privateMarkers.some((m) => u.toLowerCase().includes(m)));
    if (publicOnly.length >= 3) {
      list = publicOnly;
    }
  }

  // If user entered a specific city and wants local study (Q10 = A), float matching city universities to the top
  if (locationPref === 'A' && cityLower.length >= 3) {
    list.sort((a, b) => {
      const aMatch = a.toLowerCase().includes(cityLower) ? 1 : 0;
      const bMatch = b.toLowerCase().includes(cityLower) ? 1 : 0;
      return bMatch - aMatch;
    });
  }

  // If user wants abroad / international scholarships (Q10 = D or E), append honest note about HEC/international pathways
  if (locationPref === 'D' || locationPref === 'E') {
    list = [
      ...list.slice(0, 4),
      'International University Pathways (check HEC Equivalence, IELTS/TOEFL & Merit Scholarships)',
    ];
  }

  return list.slice(0, 6);
}

export function buildPersonalizedRoadmap(
  topMatch: ScoredRecommendation,
  answers: AssessmentAnswers,
  info: StudentAcademicInfo
): PersonalizedRoadmap {
  const deg = topMatch.degree;
  const domain = deg.domain;
  const q6 = answers[6];
  const q8 = answers[8];
  const q10 = answers[10];
  const q11 = answers[11];
  const subjectsList = deg.subjects.slice(0, 4).join(', ');
  const skillsList = deg.skills.slice(0, 4).join(', ');
  const topUnis = deg.universities.slice(0, 3).join(', ');

  const needsMathBridge =
    (q6 === 'C' || answers[1] === 'B') && (HIGH_MATH_DEGREE_IDS.has(deg.id) || MODERATE_MATH_DEGREE_IDS.has(deg.id));

  let entryTests: string[] = ['University-Specific Admission Test & Interview'];
  let phases: RoadmapPhase[] = [];

  if (domain === DomainType.HEALTH) {
    const isClinicalDoctor = CLINICAL_BIO_DEGREE_IDS.has(deg.id) && deg.category !== 'Skill';
    entryTests = isClinicalDoctor
      ? ['MDCAT (PMDC National Medical Test)', 'NUMS / AKU Entry Test (where applicable)', 'University Allied Health Merit Assessment']
      : ['Allied Health Institute Entry Screening / Interview', 'Matric / FSc Science Merit Verification'];

    phases = [
      {
        phaseLabel: 'Phase 1 (Months 1–2)',
        title: 'Biology, Chemistry & Clinical Foundations',
        focusSummary: `Strengthen core life-science fundamentals required for ${deg.title}.`,
        actionItems: [
          `Master foundational topics aligned with ${deg.title}: ${subjectsList}.`,
          'Complete chapter-wise Biology, Chemistry, and Physics MCQs from PTB/Federal textbooks without rote guessing.',
          'Review PMDC / university syllabus weightage and identify weak chapters early.',
        ],
        recommendedResources: ['FSc Pre-Medical NCERT/PTB Core Textbooks', 'Official PMDC MDCAT Syllabus & Past Question Banks'],
      },
      {
        phaseLabel: 'Phase 2 (Months 3–4)',
        title: 'Applied Healthcare Exposure & Core Skills',
        focusSummary: `Build real clinical awareness and transferable competencies (${skillsList}).`,
        actionItems: [
          `Shadow or observe local clinic, diagnostic lab, or hospital workflows relevant to ${deg.title} (or complete a certified First Aid / Basic Life Support workshop).`,
          'Write concise weekly clinical case notes or disease-prevention summaries to sharpen scientific communication.',
          `Verify council accreditation rules (PMDC / PNC / Pharmacy Council / AHPC) for ${deg.title}.`,
        ],
        recommendedResources: ['Local Hospital / Diagnostic Lab Observation', 'WHO / Red Crescent Basic First Aid & Public Health Modules'],
      },
      {
        phaseLabel: 'Phase 3 (Months 5–6)',
        title: 'Timed Entry Tests & Medical Admissions',
        focusSummary: `Execute timed practice and finalize applications for ${topUnis || 'recognized medical institutions'}.`,
        actionItems: [
          'Take 8–10 full-length timed mock tests under strict exam conditions and analyze error logs.',
          'Prepare IBCC/equivalence certificates, domicile/PRC, and financial-aid or merit-scholarship documents.',
          'Apply to a balanced mix of public medical universities and accredited allied health backups.',
        ],
        recommendedResources: ['Official University Admission Portals', 'HEC / Provincial Need & Merit Scholarship Guides'],
      },
    ];
  } else if (domain === DomainType.TECHNOLOGY) {
    entryTests =
      deg.category === 'Skill'
        ? ['Skill Bootcamp Portfolio Review / Practical Task', 'No university entry test required for self-paced / institute tracks']
        : ['NUST NET (Computing)', 'FAST-NUCES Admission Test', 'NTS NAT-ICS / NAT-IE', 'ITU / GIKI / LUMS / IBA Aptitude Tests'];

    const mathBullet = needsMathBridge
      ? 'Complete a dedicated Quantitative & Discrete Math refresher (functions, matrices, probability, basic calculus) to bridge into computing smoothly.'
      : `Solidify logical problem-solving and foundational concepts in ${subjectsList}.`;

    phases = [
      {
        phaseLabel: 'Phase 1 (Months 1–2)',
        title: 'Programming Logic & Quantitative Foundations',
        focusSummary: `Build core analytical thinking and introductory technical depth for ${deg.title}.`,
        actionItems: [
          mathBullet,
          deg.id === 'ui-ux-design'
            ? 'Learn visual hierarchy, typography, wireframing, and Figma basics while studying user research.'
            : 'Learn one primary language cleanly (Python or C++/JavaScript) focusing on variables, loops, functions, and data structures.',
          'Practice breaking down 3–5 small logic exercises every week cleanly without copy-pasting solutions.',
        ],
        recommendedResources: ['CS50x / FreeCodeCamp / Official Python & Figma Docs', 'NUST NET & FAST Quantitative Prep Guides'],
      },
      {
        phaseLabel: 'Phase 2 (Months 3–4)',
        title: 'Portfolio Projects & Practical Tech Skills',
        focusSummary: `Create verifiable proof of work using skills like ${skillsList}.`,
        actionItems: [
          deg.id === 'ui-ux-design'
            ? 'Design 2–3 end-to-end mobile/web case studies in Figma (problem statement, wireframes, interactive prototype).'
            : deg.id === 'bs-cyber-security' || deg.id === 'cyber-security-skill'
            ? 'Set up a Linux virtual lab, learn TCP/IP networking basics, and solve beginner CTF/TryHackMe rooms.'
            : 'Build 2–3 clean beginner projects (e.g., data tracker, CLI/web app, or mini ML notebook) hosted on GitHub with READMEs.',
          'Document what broke and how you debugged it—employers and universities value clear engineering thinking.',
        ],
        recommendedResources: ['GitHub Student Portfolio', 'Kaggle / TryHackMe / Figma Community'],
      },
      {
        phaseLabel: 'Phase 3 (Months 5–6)',
        title: 'Computing Entry Tests & University Applications',
        focusSummary: `Target admissions and merit/need scholarships across ${topUnis || 'top computing universities'}.`,
        actionItems: [
          'Practice timed MCQs in Mathematics, Analytical Reasoning, and English for NET / FAST / NAT.',
          `Shortlist 4–6 campuses matching your city/relocation (${q10 === 'A' ? info.city || 'your city' : 'target cities'}) and budget preference.`,
          'Apply for need-based/merit aid alongside regular admission forms before summer deadlines close.',
        ],
        recommendedResources: ['NUST / FAST / COMSATS / IBA Admission Portals', 'NTS NAT Sample Papers'],
      },
    ];
  } else if (domain === DomainType.ENGINEERING) {
    entryTests =
      deg.category === 'Diploma'
        ? ['Technical Board / TEVTA Diploma Admission Merit', 'Post-Matric Registration & Workshop Allocation']
        : ['ECAT (UET)', 'NUST NET (Engineering)', 'GIKI / PIEAS / NED Admission Tests', 'NTS NAT-IE'];

    phases = [
      {
        phaseLabel: 'Phase 1 (Months 1–2)',
        title: 'Mathematics, Physics & Engineering Core',
        focusSummary: `Strengthen the analytical base required for ${deg.title}.`,
        actionItems: [
          `Review mechanics, electricity/magnetism, calculus, and core subjects (${subjectsList}).`,
          needsMathBridge
            ? 'Prioritize Trigonometry, Calculus, and Vectors daily to satisfy PEC engineering math demands.'
            : 'Solve numericals step by step using unit analysis and first-principles diagrams.',
          'Familiarize yourself with PEC accreditation checks for any engineering program you shortlist.',
        ],
        recommendedResources: ['FSc Math & Physics Reference Guides', 'Khan Academy Calculus & Physics'],
      },
      {
        phaseLabel: 'Phase 2 (Months 3–4)',
        title: 'CAD, Simulation & Hands-On Technical Mini-Projects',
        focusSummary: `Develop practical engineering tooling (${skillsList}).`,
        actionItems: [
          `Complete 1–2 introductory technical builds or simulations (e.g., AutoCAD/Fusion 360 3D part, Arduino/circuit prototype, or MATLAB/Excel engineering calculation sheet).`,
          'Watch virtual industrial/plant walkthroughs or visit a local workshop/university open house to understand real field roles.',
          'Compile a clean 2-page technical project log documenting calculations and outcomes.',
        ],
        recommendedResources: ['Autodesk Student / Tinkercad / Arduino Basics', 'PEC Program Directory'],
      },
      {
        phaseLabel: 'Phase 3 (Months 5–6)',
        title: 'ECAT / NET Prep & Campus Shortlisting',
        focusSummary: `Prepare for competitive tests at ${topUnis || 'PEC-recognized engineering universities'}.`,
        actionItems: [
          'Complete full-length timed mock exams for ECAT, NUST NET, or NED/MUET with negative-marking strategy.',
          'Prepare DAE reserved-seat documentation or FSc/IBCC equivalence transcripts ahead of portals opening.',
          'Compare public-sector merit vs scholarship options carefully before locking seat preferences.',
        ],
        recommendedResources: ['Official ECAT / NET / NED Portals', 'HEC / PEC Accredited Program Lists'],
      },
    ];
  } else if (domain === DomainType.BUSINESS) {
    entryTests =
      deg.id === 'bus-ca-icap' || deg.id === 'bus-acca'
        ? ['ICAP Entry / PRC Registration (for CA)', 'ACCA Foundation / Exemption Eligibility Verification']
        : ['LUMS LCAT / SAT', 'IBA Karachi Aptitude Test', 'NUST NET (Business & Social Sciences)', 'NTS NAT-ICOM / NAT-IG'];

    phases = [
      {
        phaseLabel: 'Phase 1 (Months 1–2)',
        title: 'Business Quantitative, Accounting & Market Literacy',
        focusSummary: `Build strong commercial fluency for ${deg.title}.`,
        actionItems: [
          `Study introductory concepts in ${subjectsList}.`,
          'Strengthen practical percentages, ratios, basic statistics, and financial spreadsheet formulas (Excel / Google Sheets).',
          'Read weekly Pakistani and global business briefings to understand real company models and inflation/interest-rate basics.',
        ],
        recommendedResources: ['Excel / Google Sheets Financial Basics', 'ICAP / ACCA / CFA Introductory Guides'],
      },
      {
        phaseLabel: 'Phase 2 (Months 3–4)',
        title: 'Applied Commercial Case Studies & Practical Portfolio',
        focusSummary: `Practice market-ready capabilities (${skillsList}).`,
        actionItems: [
          deg.id === 'bus-digital-marketing' || deg.id === 'bus-ecommerce-management'
            ? 'Launch a mock online storefront or marketing campaign plan with audience research, ad copy, and KPI tracking sheet.'
            : 'Analyze 2 Pakistani businesses (unit economics, pricing, customer channels, and profit drivers) in a structured 3-page case memo.',
          'Sharpen spoken English, presentation clarity, and structured interview communication.',
        ],
        recommendedResources: ['Google Digital Garage / HubSpot Academy', 'Harvard Business Review / Local Startup Case Notes'],
      },
      {
        phaseLabel: 'Phase 3 (Months 5–6)',
        title: 'Business Aptitude Tests & Scholarship Applications',
        focusSummary: `Prepare for admissions and financial aid at ${topUnis || 'leading business schools'}.`,
        actionItems: [
          'Practice quantitative word problems, data interpretation, and reading comprehension for IBA/LUMS/NUST tests.',
          'Check merit and need-based programs (e.g., LUMS NOP, IBA NTHP, Sukkur IBA scholarships) early.',
          'Submit applications with polished academic transcripts and personal statements.',
        ],
        recommendedResources: ['IBA / LUMS / NBS Admission Portals', 'ICAP Student Registration Portal'],
      },
    ];
  } else if (domain === DomainType.LAW) {
    entryTests = [
      'HEC LAT (Law Admission Test — Mandatory for LLB in Pakistan)',
      'University Law Interview & Essay Screening',
      'LUMS LCAT / SAT (for LUMS BA-LLB)',
    ];

    phases = [
      {
        phaseLabel: 'Phase 1 (Months 1–2)',
        title: 'Constitutional Basics, Reading Comprehension & Argumentation',
        focusSummary: `Build the reading and reasoning foundations essential for ${deg.title}.`,
        actionItems: [
          `Explore core introductory areas: ${subjectsList}.`,
          'Practice structured essay writing (English and Urdu) plus critical reading comprehension 3 times a week.',
          'Study the LAT syllabus breakdown (Essay, Personal Statement, English, General Knowledge, Islamic/Pakistan Studies, Basic Math).',
        ],
        recommendedResources: ['HEC LAT Official Syllabus & Past Papers', 'Constitution of Pakistan Overview'],
      },
      {
        phaseLabel: 'Phase 2 (Months 3–4)',
        title: 'Legal Research, Debate & Case Brief Writing',
        focusSummary: `Sharpen real advocacy and policy competencies (${skillsList}).`,
        actionItems: [
          'Summarize 3 landmark public-interest or commercial legal issues cleanly (facts, legal question, reasoning).',
          'Join a school/college debate, Model UN, or community civic initiative to build courtroom/panel confidence.',
          'Shadow a local legal aid clinic or watch public policy briefings to see legal practice firsthand.',
        ],
        recommendedResources: ['Pakistan Bar Council Recognized Law Colleges List', 'Dawn / Policy Research Briefings'],
      },
      {
        phaseLabel: 'Phase 3 (Months 5–6)',
        title: 'HEC LAT Attempt & Law College Verification',
        focusSummary: `Clear entrance requirements and verify Bar accreditation at ${topUnis || 'HEC/PBC-approved institutions'}.`,
        actionItems: [
          'Register early for the HEC LAT exam cycle and complete timed essay + MCQ mock runs.',
          'Confirm every shortlisted law program holds valid HEC and Pakistan Bar Council (PBC) recognition.',
          'Draft a strong personal statement reflecting civic awareness and ethical motivation.',
        ],
        recommendedResources: ['HEC ETC Portal (for LAT Registration)', 'Pakistan Bar Council Approved Institutions Directory'],
      },
    ];
  } else if (domain === DomainType.ARTS || domain === DomainType.SOCIAL_SCIENCES) {
    entryTests =
      domain === DomainType.ARTS && DESIGN_MEDIA_IDS.has(deg.id)
        ? ['Studio Drawing / Design Aptitude Test (NCA, IVS, BNU)', 'Portfolio Presentation & Interview', 'University General Admission Test']
        : ['University Social Sciences / Humanities Entry Test', 'Writing Sample / Interview (LUMS, NUST S3H, QAU)'];

    phases = [
      {
        phaseLabel: 'Phase 1 (Months 1–2)',
        title: 'Conceptual Foundations, Observation & Research Reading',
        focusSummary: `Develop foundational depth in ${deg.title}.`,
        actionItems: [
          `Build familiarity with core areas: ${subjectsList}.`,
          domain === DomainType.ARTS && DESIGN_MEDIA_IDS.has(deg.id)
            ? 'Practice daily observational sketching, color composition, typography, or digital tool fluency (Illustrator/Figma/Premiere).'
            : 'Practice critical reading, structured writing, and basic research-survey design on real social topics.',
        ],
        recommendedResources: ['NCA / IVS Portfolio Guidelines', 'OpenCourseWare Humanities & Social Science Lectures'],
      },
      {
        phaseLabel: 'Phase 2 (Months 3–4)',
        title: 'Creative Portfolio / Field Research Output',
        focusSummary: `Produce tangible work demonstrating skills (${skillsList}).`,
        actionItems: [
          domain === DomainType.ARTS && DESIGN_MEDIA_IDS.has(deg.id)
            ? 'Assemble a focused 8–12 piece portfolio showing process sketches, iterations, and finished creative pieces.'
            : 'Complete 2 small independent research essays, community field interviews, or media/communication projects.',
          'Seek constructive critique from teachers, working designers, or media/policy practitioners.',
        ],
        recommendedResources: ['Behance / Medium / Portfolio PDF Builder', 'Local Cultural & Research Institutes'],
      },
      {
        phaseLabel: 'Phase 3 (Months 5–6)',
        title: 'Aptitude Tests, Interviews & Scholarship Applications',
        focusSummary: `Prepare applications and portfolio reviews for ${topUnis || 'top arts and social science departments'}.`,
        actionItems: [
          'Rehearse explaining your portfolio pieces or research interests clearly in a 5-minute panel interview.',
          'Apply to merit/need-based scholarships across public and private universities before closing dates.',
        ],
        recommendedResources: ['Official University Fine Arts / Social Sciences Portals', 'HEC Scholarship Announcements'],
      },
    ];
  } else {
    // Natural and Life Sciences
    entryTests = [
      'University Science Entry Test (QAU / NUST / COMSATS / PU)',
      'NTS NAT-IE / NAT-IM',
      'Departmental Merit Verification',
    ];

    phases = [
      {
        phaseLabel: 'Phase 1 (Months 1–2)',
        title: 'Experimental & Scientific Theory Foundations',
        focusSummary: `Consolidate core scientific concepts for ${deg.title}.`,
        actionItems: [
          `Strengthen intermediate mastery across ${subjectsList}.`,
          'Practice reading concise scientific abstracts and recording laboratory observations systematically.',
          needsMathBridge
            ? 'Review statistics, data plotting, and scientific notation to support lab and research analysis.'
            : 'Build fluency with scientific data interpretation, units, and experimental controls.',
        ],
        recommendedResources: ['Khan Academy / MIT OpenCourseWare Science', 'FSc Science Core Texts'],
      },
      {
        phaseLabel: 'Phase 2 (Months 3–4)',
        title: 'Lab Literacy, Data Analysis & Mini Literature Review',
        focusSummary: `Develop research-ready habits (${skillsList}).`,
        actionItems: [
          'Write a 2-page literature review on an emerging topic in Pakistan (e.g., climate resilience, biotech diagnostics, water quality, or renewable materials).',
          'Learn spreadsheet/statistical graphing or introductory Python/R data visualization for scientific datasets.',
          'Explore university research labs and faculty focus areas before selecting campuses.',
        ],
        recommendedResources: ['Google Scholar / PubMed Open Access', 'NIH / Pakistan Science Foundation Student Resources'],
      },
      {
        phaseLabel: 'Phase 3 (Months 5–6)',
        title: 'University Entry Tests & Research Department Applications',
        focusSummary: `Target research-active departments at ${topUnis || 'major Pakistani science universities'}.`,
        actionItems: [
          'Complete past NTS NAT / university science aptitude tests under timed conditions.',
          `Verify lab facilities, HEC accreditation, and ${q11 === 'C' ? 'scholarship pathways' : 'tuition structure'} at each department.`,
          'Prepare transcripts and apply across 3–5 strong public and research universities.',
        ],
        recommendedResources: ['QAU / NUST / PU / COMSATS Admission Portals', 'HEC Indigenous & International Scholarship Info'],
      },
    ];
  }

  return {
    targetDegreeTitle: deg.title,
    targetDomain: domain,
    entryTests,
    phases,
  };
}

export function evaluateAssessment(
  answers: AssessmentAnswers,
  info: StudentAcademicInfo
): AssessmentEvaluation {
  const q1 = getEffectiveQ1(answers, info);
  const q2 = getEffectiveQ2(answers, info);
  const q3 = answers[3];
  const q4 = answers[4];
  const q5 = answers[5];
  const q6 = answers[6];
  const q7 = answers[7];
  const q8 = answers[8];
  const q9 = answers[9];
  const q10 = answers[10];
  const q11 = answers[11];
  const q12 = answers[12];

  const answeredCount = Array.from({ length: 12 }, (_, idx) => idx + 1).filter(
    (qId) => Boolean(answers[qId])
  ).length;
  const completionPercentage = Math.round((answeredCount / 12) * 100);
  const completenessFactor = 0.72 + 0.28 * (answeredCount / 12);

  // Determine preferred broad interest domain from Q3 (or fallback Q1)
  let primaryInterestDomain = DomainType.TECHNOLOGY;
  if (q3 === 'A') primaryInterestDomain = DomainType.TECHNOLOGY;
  else if (q3 === 'B') primaryInterestDomain = DomainType.HEALTH;
  else if (q3 === 'C') primaryInterestDomain = DomainType.ENGINEERING;
  else if (q3 === 'D') primaryInterestDomain = DomainType.BUSINESS;
  else if (q3 === 'E') primaryInterestDomain = DomainType.ARTS;
  else if (q3 === 'F') primaryInterestDomain = DomainType.LAW;
  else if (q3 === 'G') primaryInterestDomain = DomainType.NATURAL_SCIENCES;
  else if (q1 === 'A') primaryInterestDomain = DomainType.ENGINEERING;
  else if (q1 === 'B') primaryInterestDomain = DomainType.HEALTH;
  else if (q1 === 'C') primaryInterestDomain = DomainType.TECHNOLOGY;
  else if (q1 === 'D' || q1 === 'H') primaryInterestDomain = DomainType.BUSINESS;
  else if (q1 === 'I') primaryInterestDomain = DomainType.ARTS;

  // Exclude postgraduate-only tracks unless Q9 === 'E' (and even then only keep css-path as conditional)
  const candidates = DEGREES.filter((deg) => {
    if (POSTGRADUATE_ONLY_IDS.has(deg.id)) {
      return deg.id === 'css-path' && q9 === 'E';
    }
    return true;
  });

  // Total weighted point pool = 128 points across all 12 factors
  const MAX_RAW_SCORE = 128;

  const scoredAll: ScoredRecommendation[] = candidates.map((deg) => {
    let raw = 0;

    // 1. Q3 Main Interest & Strength (Weight: 28)
    if (q3 === 'A') {
      if (deg.id === 'bs-cs' || deg.id === 'bs-ai' || deg.id === 'bs-se') raw += 28;
      else if (deg.id === 'bs-data-science' || deg.id === 'bs-cyber-security') raw += 26;
      else if (COMPUTING_DEGREE_IDS.has(deg.id)) raw += 23;
      else if (deg.domain === DomainType.TECHNOLOGY) raw += 20;
      else if (deg.id === 'eng-bs-electronic' || deg.id === 'eng-bs-mechatronics') raw += 15;
      else if (deg.id === 'sci-bs-mathematics' || deg.id === 'sci-bs-statistics') raw += 13;
      else raw += 2;
    } else if (q3 === 'B') {
      if (deg.domain === DomainType.HEALTH) raw += 28;
      else if (deg.id === 'eng-bs-biomedical' || deg.id === 'sci-bs-biotechnology' || deg.id === 'sci-bs-biochemistry' || deg.id === 'sci-bs-genetics') raw += 20;
      else if (deg.id === 'soc-bs-psychology-science') raw += 13;
      else raw += 2;
    } else if (q3 === 'C') {
      if (deg.id === 'eng-bs-electrical' || deg.id === 'eng-bs-mechanical' || deg.id === 'eng-bs-civil' || deg.id === 'eng-bs-mechatronics') raw += 28;
      else if (deg.domain === DomainType.ENGINEERING) raw += 26;
      else if (deg.id === 'sci-bs-physics' || deg.id === 'sci-bs-mathematics') raw += 22;
      else if (deg.id === 'bs-cs' || deg.id === 'bs-ai') raw += 15;
      else raw += 2;
    } else if (q3 === 'D') {
      if (deg.domain === DomainType.BUSINESS) raw += 28;
      else if (deg.id === 'eng-bs-industrial') raw += 16;
      else if (deg.id === 'web-development' || deg.id === 'app-development') raw += 12;
      else raw += 2;
    } else if (q3 === 'E') {
      if (deg.id === 'ui-ux-design' || deg.id === 'arts-bachelor-of-communication-design' || deg.id === 'arts-bs-media-and-communication-studies') raw += 28;
      else if (deg.id === 'arts-bachelor-of-fine-arts' || deg.id === 'arts-bachelor-of-textile-design' || deg.id === 'bus-digital-marketing') raw += 24;
      else if (deg.id === 'web-development' || deg.id === 'app-development') raw += 20;
      else if (deg.domain === DomainType.ARTS) raw += 17;
      else raw += 2;
    } else if (q3 === 'F') {
      if (deg.id === 'llb') raw += 28;
      else if (deg.domain === DomainType.LAW) raw += 26;
      else if (PUBLIC_SERVICE_LAW_IDS.has(deg.id)) raw += 25;
      else if (deg.domain === DomainType.SOCIAL_SCIENCES) raw += 21;
      else if (deg.id === 'arts-bs-development-communication' || deg.id === 'arts-bs-media-and-communication-studies') raw += 16;
      else raw += 2;
    } else if (q3 === 'G') {
      if (deg.id === 'sci-bs-environmental' || deg.id === 'sci-bs-biotechnology' || deg.id === 'sci-bs-coastal-marine' || deg.id === 'sci-bs-botany' || deg.id === 'sci-bs-zoology') raw += 28;
      else if (deg.domain === DomainType.NATURAL_SCIENCES) raw += 24;
      else if (deg.id === 'eng-bs-chemical' || deg.id === 'eng-bs-civil' || deg.id === 'bs-public-health' || deg.id === 'soc-bs-geography' || deg.id === 'soc-bs-disaster-management') raw += 16;
      else raw += 2;
    } else {
      raw += 12;
    }

    // 2. Q1 Academic Background & Eligibility (Weight: 14)
    const eligibility = evaluateEligibility(deg, q1, q2);
    raw += eligibility.bonus;

    // 3. Q2 Academic Percentage Competitiveness (Weight: 8)
    if (q2 === 'A') {
      if (HIGHLY_COMPETITIVE_IDS.has(deg.id)) raw += 8;
      else raw += 7;
    } else if (q2 === 'B') {
      if (deg.id === 'mbbs') raw += 5;
      else if (deg.category === 'Degree' || deg.category === 'Professional' || deg.category === 'Professional Health Career') raw += 8;
      else raw += 7;
    } else if (q2 === 'C') {
      if (deg.id === 'mbbs' || deg.id === 'bus-ca-icap') raw += 3;
      else if (deg.id === 'bs-cs' || deg.id === 'bs-ai') raw += 5;
      else raw += 8;
    } else if (q2 === 'D') {
      if (deg.category === 'Skill' || deg.category === 'Diploma') raw += 8;
      else if (HIGHLY_COMPETITIVE_IDS.has(deg.id)) raw += 2;
      else raw += 6;
    } else {
      raw += 5;
    }

    // 4. Q4 Preferred Work Environment (Weight: 10)
    if (q4 === 'A') {
      if (COMPUTING_DEGREE_IDS.has(deg.id) || deg.id === 'ui-ux-design' || deg.id === 'bus-digital-marketing' || deg.id === 'bus-ecommerce-management') raw += 10;
      else if (deg.domain === DomainType.BUSINESS || deg.id === 'sci-bs-mathematics' || deg.id === 'sci-bs-statistics') raw += 6;
      else raw += 2;
    } else if (q4 === 'B') {
      if (deg.domain === DomainType.HEALTH || RESEARCH_HEAVY_IDS.has(deg.id) || deg.id === 'eng-bs-biomedical') raw += 10;
      else raw += 2;
    } else if (q4 === 'C') {
      if (deg.id === 'eng-bs-civil' || deg.id === 'eng-bs-mechanical' || deg.id === 'eng-bs-electrical' || deg.id === 'eng-bs-chemical' || deg.id === 'eng-bs-mechatronics') raw += 10;
      else if (deg.domain === DomainType.ENGINEERING) raw += 8;
      else if (deg.id === 'sci-bs-environmental' || deg.id === 'sci-bs-coastal-marine' || deg.id === 'bus-bs-supply-chain-management' || deg.id === 'soc-bs-disaster-management') raw += 7;
      else raw += 2;
    } else if (q4 === 'D') {
      if (deg.domain === DomainType.BUSINESS || deg.domain === DomainType.LAW || deg.id === 'soc-bs-public-administration' || deg.id === 'soc-bs-international-relations') raw += 10;
      else if (deg.id === 'bs-se' || deg.id === 'bs-it') raw += 6;
      else raw += 2;
    } else if (q4 === 'E') {
      if (DESIGN_MEDIA_IDS.has(deg.id) || deg.domain === DomainType.ARTS) raw += 10;
      else if (deg.id === 'bs-se' || deg.id === 'app-development') raw += 6;
      else raw += 2;
    } else {
      raw += 5;
    }

    // 5. Q5 Career Priority (Weight: 8)
    if (q5 === 'A') {
      if (deg.id === 'bs-ai' || deg.id === 'bs-cs' || deg.id === 'mbbs' || deg.id === 'bus-ca-icap') raw += 8;
      else if (HIGHLY_COMPETITIVE_IDS.has(deg.id) || deg.id === 'bs-cyber-security' || deg.id === 'bus-acca' || deg.id === 'bus-bs-banking-and-finance') raw += 7;
      else raw += 5;
    } else if (q5 === 'B') {
      if (deg.id === 'bs-se' || deg.id === 'web-development' || deg.id === 'app-development' || deg.id === 'ui-ux-design' || deg.id === 'bus-digital-marketing') raw += 8;
      else if (COMPUTING_DEGREE_IDS.has(deg.id) || DESIGN_MEDIA_IDS.has(deg.id) || deg.id === 'bus-ecommerce-management') raw += 7;
      else raw += 3;
    } else if (q5 === 'C') {
      if (HIGHLY_COMPETITIVE_IDS.has(deg.id) || deg.id === 'bs-nursing' || deg.id === 'bus-acca' || RESEARCH_HEAVY_IDS.has(deg.id) || deg.domain === DomainType.ENGINEERING) raw += 8;
      else raw += 4;
    } else if (q5 === 'D') {
      if (deg.id === 'bus-bba-hons' || deg.id === 'bus-ecommerce-management' || deg.id === 'bs-se' || deg.id === 'web-development' || deg.id === 'app-development') raw += 8;
      else if (ENTREPRENEURIAL_IDS.has(deg.id)) raw += 7;
      else if (deg.domain === DomainType.BUSINESS || deg.domain === DomainType.TECHNOLOGY) raw += 6;
      else raw += 3;
    } else if (q5 === 'E') {
      if (deg.domain === DomainType.HEALTH || PUBLIC_SERVICE_LAW_IDS.has(deg.id) || deg.id === 'sci-bs-environmental' || deg.id === 'arts-bed-hons-elementary') raw += 8;
      else raw += 3;
    } else if (q5 === 'F') {
      if (deg.id === 'eng-bs-electrical' || deg.id === 'eng-bs-civil' || deg.id === 'mbbs' || deg.id === 'pharm-d' || deg.id === 'bus-ca-icap') raw += 8;
      else if (deg.domain === DomainType.HEALTH || deg.domain === DomainType.ENGINEERING || deg.id === 'bus-bs-banking-and-finance' || PUBLIC_SERVICE_LAW_IDS.has(deg.id) || deg.id === 'bs-cyber-security') raw += 7;
      else raw += 4;
    } else {
      raw += 4;
    }

    // 6. Q6 Mathematics & Logical Thinking (Weight: 10)
    const isHighMath = HIGH_MATH_DEGREE_IDS.has(deg.id);
    const isModMath = MODERATE_MATH_DEGREE_IDS.has(deg.id);
    if (q6 === 'A') {
      if (deg.id === 'bs-ai' || deg.id === 'bs-data-science' || deg.id === 'bs-cs' || deg.id === 'sci-bs-mathematics' || deg.id === 'eng-bs-electrical' || deg.id === 'eng-bs-mechanical') raw += 10;
      else if (isHighMath) raw += 9;
      else if (isModMath) raw += 7;
      else raw += 3;
    } else if (q6 === 'B') {
      if (isModMath) raw += 10;
      else if (isHighMath) raw += 7;
      else raw += 6;
    } else if (q6 === 'C') {
      if (isHighMath || isModMath) raw += 8;
      else raw += 7;
    } else if (q6 === 'D') {
      if (!isHighMath && !isModMath) raw += 10;
      else if (isModMath) raw += 4;
      else raw += 1;
    } else {
      raw += 5;
    }

    // 7. Q7 Technology and AI (Weight: 10)
    if (q7 === 'A') {
      if (deg.id === 'bs-ai' || deg.id === 'bs-cs' || deg.id === 'bs-se' || deg.id === 'bs-data-science') raw += 10;
      else if (COMPUTING_DEGREE_IDS.has(deg.id) || deg.id === 'eng-bs-mechatronics') raw += 9;
      else if (deg.domain === DomainType.ENGINEERING || deg.id === 'sci-bs-mathematics' || deg.id === 'sci-bs-statistics') raw += 6;
      else raw += 2;
    } else if (q7 === 'B') {
      if (deg.domain === DomainType.BUSINESS || DESIGN_MEDIA_IDS.has(deg.id) || deg.id === 'bs-it' || deg.id === 'eng-bs-industrial' || deg.id === 'eng-bs-computer') raw += 10;
      else if (deg.domain === DomainType.ENGINEERING || COMPUTING_DEGREE_IDS.has(deg.id)) raw += 8;
      else raw += 4;
    } else if (q7 === 'C') {
      if (!COMPUTING_DEGREE_IDS.has(deg.id) && deg.domain !== DomainType.ENGINEERING) raw += 8;
      else if (deg.id === 'bs-it') raw += 6;
      else raw += 3;
    } else if (q7 === 'D') {
      if (deg.domain === DomainType.HEALTH || deg.domain === DomainType.LAW || deg.domain === DomainType.SOCIAL_SCIENCES || (deg.domain === DomainType.ARTS && deg.id !== 'ui-ux-design') || deg.domain === DomainType.NATURAL_SCIENCES) raw += 10;
      else raw += 1;
    } else {
      raw += 5;
    }

    // 8. Q8 Degree Duration / Track (Weight: 10)
    const isShort = deg.category === 'Skill' || deg.category === 'Diploma';
    const isFiveYear =
      deg.duration.includes('5') ||
      deg.category === 'Doctor level Career' ||
      deg.id === 'llb' ||
      deg.id === 'bus-ca-icap';

    if (q8 === 'A') {
      if (isShort) raw += 10;
      else if (!isFiveYear) raw += 3;
      else raw += 1;
    } else if (q8 === 'B') {
      if (!isShort && !isFiveYear) raw += 10;
      else if (isShort) raw += 4;
      else raw += 6;
    } else if (q8 === 'C') {
      if (isFiveYear) raw += 10;
      else if (!isShort) raw += 5;
      else raw += 2;
    } else if (q8 === 'D') {
      raw += 7;
    } else {
      raw += 5;
    }

    // 9. Q9 Goal After Graduation (Weight: 6)
    if (q9 === 'A') {
      if (!isShort) raw += 6;
      else raw += 5;
    } else if (q9 === 'B') {
      if (deg.id === 'bs-se' || deg.id === 'web-development' || deg.id === 'app-development' || deg.id === 'ui-ux-design' || deg.id === 'bs-cs') raw += 6;
      else if (COMPUTING_DEGREE_IDS.has(deg.id) || DESIGN_MEDIA_IDS.has(deg.id) || deg.id === 'bus-ecommerce-management' || deg.id === 'arts-bs-english-applied-linguistics') raw += 5;
      else raw += 2;
    } else if (q9 === 'C') {
      if (!isShort && (HIGHLY_COMPETITIVE_IDS.has(deg.id) || RESEARCH_HEAVY_IDS.has(deg.id) || deg.domain === DomainType.ENGINEERING || deg.domain === DomainType.BUSINESS)) raw += 6;
      else raw += 3;
    } else if (q9 === 'D') {
      if (ENTREPRENEURIAL_IDS.has(deg.id)) raw += 6;
      else raw += 2;
    } else if (q9 === 'E') {
      if (PUBLIC_SERVICE_LAW_IDS.has(deg.id) || deg.id === 'css-path' || deg.id === 'bus-bs-economics' || deg.id === 'arts-bs-pakistan-studies' || deg.id === 'arts-bs-general-history') raw += 6;
      else raw += 2;
    } else if (q9 === 'F') {
      if (RESEARCH_HEAVY_IDS.has(deg.id)) raw += 6;
      else if (!isShort) raw += 3;
      else raw += 1;
    } else {
      raw += 3;
    }

    // 10. Q10 University Location & Q11 Budget (Weight: 6)
    if (q10 === 'D' || q10 === 'E') {
      if (HIGHLY_COMPETITIVE_IDS.has(deg.id) || deg.id === 'bus-acca' || deg.id === 'bs-nursing' || RESEARCH_HEAVY_IDS.has(deg.id)) raw += 3;
      else raw += 2;
    } else if (q10 === 'A') {
      if (deg.id === 'bs-cs' || deg.id === 'bs-it' || deg.id === 'bus-bba-hons' || deg.id === 'bus-bs-commerce' || deg.id === 'llb' || deg.id === 'bs-nursing' || isShort) raw += 3;
      else raw += 2;
    } else {
      raw += 3;
    }

    if (q11 === 'A' || q11 === 'C') {
      if (deg.id !== 'bus-acca') raw += 3;
      else raw += 1;
    } else {
      raw += 3;
    }

    // 11. Q12 Work Style (Weight: 8)
    if (q12 === 'A') {
      if (deg.id === 'bs-cs' || deg.id === 'bs-se' || deg.id === 'eng-bs-electrical' || deg.id === 'eng-bs-mechanical' || deg.id === 'eng-bs-civil') raw += 8;
      else if (COMPUTING_DEGREE_IDS.has(deg.id) || deg.domain === DomainType.ENGINEERING || deg.id === 'sci-bs-mathematics' || deg.id === 'sci-bs-physics') raw += 7;
      else raw += 2;
    } else if (q12 === 'B') {
      if (deg.domain === DomainType.BUSINESS || deg.domain === DomainType.LAW || deg.id === 'soc-bs-public-administration' || deg.id === 'soc-bs-international-relations' || deg.id === 'eng-bs-industrial') raw += 8;
      else raw += 3;
    } else if (q12 === 'C') {
      if (deg.id === 'mbbs' || deg.id === 'bs-nursing' || deg.id === 'dpt' || deg.id === 'llb') raw += 8;
      else if (deg.domain === DomainType.HEALTH || PUBLIC_SERVICE_LAW_IDS.has(deg.id) || deg.id === 'arts-bed-hons-elementary') raw += 7;
      else raw += 2;
    } else if (q12 === 'D') {
      if (DESIGN_MEDIA_IDS.has(deg.id) || deg.domain === DomainType.ARTS) raw += 8;
      else if (deg.id === 'app-development') raw += 5;
      else raw += 2;
    } else if (q12 === 'E') {
      if (deg.id === 'bs-ai' || deg.id === 'bs-data-science' || RESEARCH_HEAVY_IDS.has(deg.id)) raw += 8;
      else if (deg.domain === DomainType.NATURAL_SCIENCES) raw += 6;
      else raw += 2;
    } else {
      raw += 4;
    }

    const normalizedPct = Math.round((raw / MAX_RAW_SCORE) * 100 * completenessFactor);
    const clampedScore = Math.max(35, Math.min(97, normalizedPct));

    const matchReasons = buildMatchReasons(deg, answers, eligibility.status);
    const summaryExplanation = `${matchReasons[0]} ${eligibility.status === 'Directly Eligible' ? 'Directly eligible from your academic stream.' : 'Includes specific academic bridging/prerequisite notes.'}`;

    const admissionConsiderations: string[] = [
      eligibility.note,
      ...deg.chooseIf.slice(0, 2),
    ];

    return {
      degree: deg,
      matchScore: clampedScore,
      rawScore: raw,
      maxScore: MAX_RAW_SCORE,
      eligibilityStatus: eligibility.status,
      eligibilityNote: eligibility.note,
      mathRequirementNote: getMathNote(deg, q6),
      matchReasons,
      summaryExplanation,
      verifiedDuration: deg.duration,
      importantSubjects: deg.subjects.slice(0, 5),
      requiredSkills: deg.skills.slice(0, 5),
      careerOpportunities: deg.jobRoles.slice(0, 5),
      admissionConsiderations,
      alternativeDegrees: [],
    };
  });

  // Sort strictly by raw score descending, preferring Directly Eligible on close ties
  scoredAll.sort((a, b) => {
    if (b.rawScore !== a.rawScore) return b.rawScore - a.rawScore;
    const eligOrder = (s: EligibilityStatus) =>
      s === 'Directly Eligible' ? 2 : s === 'Conditional / Prerequisite Note' ? 1 : 0;
    return eligOrder(b.eligibilityStatus) - eligOrder(a.eligibilityStatus);
  });

  // Pick top 3 distinct recommendations (avoiding near-duplicate titles such as twin Criminology degrees)
  const selected: ScoredRecommendation[] = [];
  const usedRoots = new Set<string>();

  for (const item of scoredAll) {
    if (selected.length >= 3) break;
    let rootKey = item.degree.id.replace(/-skill$/, '');
    if (rootKey.startsWith('law-bs-criminology')) rootKey = 'law-bs-criminology';
    if (rootKey.startsWith('soc-bs-psychology')) rootKey = 'soc-bs-psychology';
    if (usedRoots.has(rootKey)) continue;
    usedRoots.add(rootKey);
    selected.push(item);
  }

  // Ensure strictly non-increasing matchScore badges if rounding produced duplicates/inversions and populate alternatives from rank 4-6
  const alternativeTitles = scoredAll.slice(3, 8).map((s) => s.degree.title);
  const top3 = selected.map((rec, idx) => ({
    ...rec,
    alternativeDegrees: alternativeTitles.filter((t) => t !== rec.degree.title).slice(0, 3),
    matchScore:
      idx === 0
        ? rec.matchScore
        : Math.min(rec.matchScore, selected[idx - 1].matchScore),
  }));

  const topDeg = top3[0];
  const resolvedPrimaryDomain = topDeg ? topDeg.degree.domain : primaryInterestDomain;

  // Detect background vs interest divergence
  let mismatchNotice: string | null = null;
  if (topDeg && topDeg.eligibilityStatus !== 'Directly Eligible') {
    mismatchNotice = `Important Academic Alignment Note: Your top interest match (${topDeg.degree.title}) differs slightly from your current academic background (${info.educationLevel}). Check the Eligibility & Prerequisite notes below carefully so you plan the right bridging courses, entry tests, or alternative routes.`;
  } else if (
    (q1 === 'B' && (q3 === 'A' || q3 === 'C')) ||
    (q1 === 'A' && q3 === 'B') ||
    (q1 === 'I' && (q3 === 'A' || q3 === 'B' || q3 === 'C'))
  ) {
    mismatchNotice = `Cross-Stream Guidance: Your interests span beyond your current HSSC/A-Level subjects. Review both your primary pathway and directly eligible alternative degrees below before finalizing university forms.`;
  }

  const alignmentSummary = topDeg
    ? `Evaluated ${answeredCount}/12 assessment responses across interest, academic eligibility, quantitative readiness (${q6 ? `Q6-${q6}` : 'general'}), study duration (${q8 ? `Q8-${q8}` : 'flexible'}), and career goals.`
    : 'Assessment evaluated across your academic profile.';

  const recommendedUniversities = getRelevantUniversities(
    resolvedPrimaryDomain,
    top3,
    answers,
    info
  );

  const roadmap = buildPersonalizedRoadmap(top3[0], answers, info);

  return {
    primaryDomain: resolvedPrimaryDomain,
    recommendations: top3,
    answeredCount,
    completionPercentage,
    alignmentSummary,
    mismatchNotice,
    recommendedUniversities,
    roadmap,
  };
}
