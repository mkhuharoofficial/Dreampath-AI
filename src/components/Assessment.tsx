import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Sparkles, ArrowRight, ArrowLeft, RotateCcw, Download, Copy, Check, 
  User, GraduationCap, CheckCircle2, 
  Brain, Compass, AlertCircle, Building2, Lightbulb, MessageSquare, ShieldCheck,
  Clock, BookOpen, Briefcase, Loader2, AlertTriangle
} from 'lucide-react';
import jsPDF from 'jspdf';
import { db, collection, addDoc, doc as firestoreDoc, setDoc, serverTimestamp, auth } from '../services/firebase';
import { Degree } from '../types';
import { getLogoDataUrl } from '../utils/logoHelper';
import { LOGO_BASE64 } from '../assets/logoBase64';
import { LogoImage } from './LogoImage';
import { evaluateAssessment, AssessmentEvaluation, ScoredRecommendation } from '../utils/assessmentAlgorithm';

export interface StudentInfo {
  fullName: string;
  email: string;
  city: string;
  province: string;
  educationLevel: string;
  academicPercentage: string;
}

export interface QuestionOption {
  id: string;
  label: string;
  description?: string;
}

export interface Question {
  id: number;
  title: string;
  subtitle: string;
  options: QuestionOption[];
}

export const ASSESSMENT_QUESTIONS: Question[] = [
  {
    id: 1,
    title: "Academic Background",
    subtitle: "Which academic background best describes your current or completed studies?",
    options: [
      {
        id: 'A',
        label: "FSc Pre-Engineering",
        description: "I studied Mathematics, Physics and Chemistry and enjoy technical or engineering subjects."
      },
      {
        id: 'B',
        label: "FSc Pre-Medical",
        description: "I studied Biology, Chemistry and Physics and am interested in health, science or biology-related fields."
      },
      {
        id: 'C',
        label: "ICS / Computer Science",
        description: "I studied computer science and/or mathematics and am interested in technology and computing."
      },
      {
        id: 'D',
        label: "I.Com / Commerce",
        description: "I am interested in accounting, finance, business and commerce."
      },
      {
        id: 'E',
        label: "DAE (Diploma of Associate Engineer)",
        description: "I completed a technical diploma and want practical or specialized engineering/technical paths."
      },
      {
        id: 'F',
        label: "O-Levels / Matriculation",
        description: "I completed foundational school education and am exploring higher secondary/degree pathways."
      },
      {
        id: 'G',
        label: "A-Levels (Science / Pre-Eng / ICS)",
        description: "I completed A-Levels with sciences, math, or computer science."
      },
      {
        id: 'H',
        label: "A-Levels (Commerce / Economics)",
        description: "I completed A-Levels with business, economics, or accounting subjects."
      },
      {
        id: 'I',
        label: "A-Levels / FA (Arts / Humanities)",
        description: "I completed A-Levels or FA with humanities, arts, social sciences, or related areas."
      }
    ]
  },
  {
    id: 2,
    title: "Academic Performance",
    subtitle: "What is your approximate current academic percentage?",
    options: [
      {
        id: 'A',
        label: "80% or above",
        description: "Strong academic performance and potentially competitive for many universities and scholarships."
      },
      {
        id: 'B',
        label: "70% to 79%",
        description: "Good academic performance with many degree and university options."
      },
      {
        id: 'C',
        label: "60% to 69%",
        description: "Moderate academic performance. Degree selection and entry requirements should be considered carefully."
      },
      {
        id: 'D',
        label: "Below 60%",
        description: "I may need flexible admission routes, skill-based education, diplomas, foundation programs or suitable universities."
      }
    ]
  },
  {
    id: 3,
    title: "Main Interest and Strength",
    subtitle: "Which area interests you the most?",
    options: [
      {
        id: 'A',
        label: "Coding, Logic, AI and Technology",
        description: "I enjoy computers, programming, problem-solving, software and artificial intelligence."
      },
      {
        id: 'B',
        label: "Medicine, Biology and Healthcare",
        description: "I enjoy biology, health sciences, patient care and medical subjects."
      },
      {
        id: 'C',
        label: "Mathematics, Physics and Engineering",
        description: "I enjoy mathematics, physics, machines, electronics, construction or technical problem-solving."
      },
      {
        id: 'D',
        label: "Business, Finance and Entrepreneurship",
        description: "I enjoy business ideas, money management, leadership, marketing and entrepreneurship."
      },
      {
        id: 'E',
        label: "UI/UX, Graphic Design and Digital Media",
        description: "I enjoy creativity, visual design, websites, videos, graphics and digital content."
      },
      {
        id: 'F',
        label: "Law, Social Impact and Policy",
        description: "I enjoy communication, society, law, public policy, leadership and helping communities."
      },
      {
        id: 'G',
        label: "Environment and Natural Sciences",
        description: "I am interested in nature, environment, agriculture, climate and scientific research."
      }
    ]
  },
  {
    id: 4,
    title: "Preferred Work Environment",
    subtitle: "Where would you feel most comfortable working?",
    options: [
      {
        id: 'A',
        label: "Laptop / Desk / Remote Work",
        description: "I prefer computers, software offices, remote work or flexible digital careers."
      },
      {
        id: 'B',
        label: "Hospital / Clinic / Laboratory",
        description: "I prefer healthcare, medical environments, laboratories or direct patient-related work."
      },
      {
        id: 'C',
        label: "Engineering / Industrial / Field Environment",
        description: "I prefer construction sites, machines, factories, engineering projects or outdoor fieldwork."
      },
      {
        id: 'D',
        label: "Corporate Office / Business Environment",
        description: "I prefer meetings, clients, management, finance, sales or business environments."
      },
      {
        id: 'E',
        label: "Creative Studio / Digital Environment",
        description: "I prefer design, media, content, branding or creative technology environments."
      }
    ]
  },
  {
    id: 5,
    title: "Career Priority",
    subtitle: "What is your most important career goal?",
    options: [
      {
        id: 'A',
        label: "High earning potential",
        description: "I want a career with strong earning potential."
      },
      {
        id: 'B',
        label: "Remote jobs and freelancing",
        description: "I want flexibility and the possibility of earning online or internationally."
      },
      {
        id: 'C',
        label: "Study or work abroad",
        description: "I want a career that can provide opportunities for international education or employment."
      },
      {
        id: 'D',
        label: "Build my own company",
        description: "I want to become an entrepreneur or build a startup/business."
      },
      {
        id: 'E',
        label: "Social impact",
        description: "I want my career to help people or improve society."
      },
      {
        id: 'F',
        label: "Job stability",
        description: "I prefer a stable and predictable career path."
      }
    ]
  },
  {
    id: 6,
    title: "Mathematics and Logical Thinking",
    subtitle: "Distinguish your current math ability, interest, and willingness to learn:",
    options: [
      {
        id: 'A',
        label: "High Ability & Passion for Math",
        description: "I have strong current math ability and genuinely enjoy advanced mathematics, calculus, and statistics."
      },
      {
        id: 'B',
        label: "Practical Math Comfort",
        description: "I am comfortable with basic and applied mathematics used in daily problem-solving."
      },
      {
        id: 'C',
        label: "Eager & Willing to Learn Math",
        description: "My math ability is developing, but I am highly willing and eager to learn mathematics if required for my career."
      },
      {
        id: 'D',
        label: "Minimal Math Preferred",
        description: "I strongly prefer career pathways with little to no mathematical requirements."
      }
    ]
  },
  {
    id: 7,
    title: "Technology and AI",
    subtitle: "How interested are you in using or building technology?",
    options: [
      {
        id: 'A',
        label: "Build AI & Software",
        description: "I want to build AI models, software, cloud systems and technical products."
      },
      {
        id: 'B',
        label: "Apply AI in Business/Design",
        description: "I want to use AI and digital tools in business, education, design or other fields."
      },
      {
        id: 'C',
        label: "Basic Technology Usage",
        description: "I am interested in basic technology but do not want a highly technical career."
      },
      {
        id: 'D',
        label: "Non-Technical Focus",
        description: "I prefer biological, medical, social or non-technical fields."
      }
    ]
  },
  {
    id: 8,
    title: "Degree Duration",
    subtitle: "What type of education path do you prefer?",
    options: [
      {
        id: 'A',
        label: "Short course / diploma / skill-based training",
        description: "I want to start learning practical skills quickly."
      },
      {
        id: 'B',
        label: "Standard 4-year BS degree",
        description: "I want a traditional undergraduate university degree."
      },
      {
        id: 'C',
        label: "Professional 5-year degree",
        description: "I am interested in careers such as MBBS, BDS, DPT, Pharm-D or similar professional programs."
      },
      {
        id: 'D',
        label: "I am not sure yet",
        description: "I am open to exploring different durations."
      }
    ]
  },
  {
    id: 9,
    title: "Goal After Graduation",
    subtitle: "What would you most likely want to do immediately after graduation?",
    options: [
      {
        id: 'A',
        label: "Get a job in Pakistan",
        description: "Direct entry into the domestic job market."
      },
      {
        id: 'B',
        label: "Work remotely or freelance internationally",
        description: "Global client work and remote technology/creative positions."
      },
      {
        id: 'C',
        label: "Apply for a Master's degree abroad",
        description: "Higher education scholarships and international universities."
      },
      {
        id: 'D',
        label: "Start my own company or business",
        description: "Entrepreneurship, tech startups, or agency ownership."
      },
      {
        id: 'E',
        label: "Prepare for CSS / civil services / government employment",
        description: "Public sector leadership and civil services examinations."
      },
      {
        id: 'F',
        label: "Continue into research or higher education",
        description: "Academia, scientific research, or specialized PhD tracks."
      }
    ]
  },
  {
    id: 10,
    title: "University Location",
    subtitle: "Where are you willing to study?",
    options: [
      {
        id: 'A',
        label: "In my current city",
        description: "I prefer local universities close to home."
      },
      {
        id: 'B',
        label: "Major Pakistani Cities",
        description: "I can relocate to major Pakistani cities such as Karachi, Lahore or Islamabad."
      },
      {
        id: 'C',
        label: "Anywhere in Pakistan",
        description: "I am flexible to move to any top university campus nationwide."
      },
      {
        id: 'D',
        label: "Universities Abroad",
        description: "I want to apply directly to universities abroad."
      },
      {
        id: 'E',
        label: "Both Pakistan and Abroad",
        description: "Open to both top domestic institutions and international options."
      }
    ]
  },
  {
    id: 11,
    title: "University Budget",
    subtitle: "What is your preferred university funding situation?",
    options: [
      {
        id: 'A',
        label: "Public / Government University",
        description: "I prefer affordable merit-based public tuition."
      },
      {
        id: 'B',
        label: "Private University",
        description: "I can consider higher tuition if the university is a good fit."
      },
      {
        id: 'C',
        label: "Scholarship-Dependent",
        description: "I need financial assistance or a fully/partially funded opportunity."
      },
      {
        id: 'D',
        label: "I am not sure yet",
        description: "Exploring all financial options."
      }
    ]
  },
  {
    id: 12,
    title: "Work Style",
    subtitle: "Which type of work sounds most attractive to you?",
    options: [
      {
        id: 'A',
        label: "Solving technical problems independently",
        description: "I enjoy programming, analysis, systems and technical problem-solving."
      },
      {
        id: 'B',
        label: "Leading teams and managing business",
        description: "I enjoy leadership, communication, strategy and entrepreneurship."
      },
      {
        id: 'C',
        label: "Helping people directly",
        description: "I enjoy healthcare, counseling, education or other people-focused work."
      },
      {
        id: 'D',
        label: "Designing and creating",
        description: "I enjoy graphics, UI/UX, content, media and creative work."
      },
      {
        id: 'E',
        label: "Researching and discovering",
        description: "I enjoy scientific research, experiments, analysis and learning."
      }
    ]
  }
];

const PROVINCES = [
  'Punjab',
  'Sindh',
  'Khyber Pakhtunkhwa (KPK)',
  'Balochistan',
  'Islamabad Capital Territory (ICT)',
  'Gilgit-Baltistan',
  'Azad Jammu & Kashmir (AJK)'
];

const EDUCATION_LEVELS = [
  'FSc Pre-Engineering',
  'FSc Pre-Medical',
  'ICS / Computer Science',
  'I.Com / Commerce',
  'DAE (Diploma of Associate Engineer)',
  'O-Levels / Matriculation',
  'A-Levels (Science / Pre-Eng / ICS)',
  'A-Levels (Commerce / Economics)',
  'A-Levels / FA (Arts / Humanities)',
  'Humanities / Arts',
  'A-Levels',
  'Other'
];

const ANALYSIS_STAGES = [
  'Assessment completed',
  'Analyzing your 12 answers',
  'Evaluating interests & academic background',
  'Comparing suitable degree pathways',
  'Preparing personalized career recommendations',
  'Your report is ready'
];

const ACADEMIC_PERCENTAGES = [
  '80% or above',
  '70% to 79%',
  '60% to 69%',
  'Below 60%'
];

interface AssessmentProps {
  user?: { uid?: string; name: string; email: string; phone?: string; city?: string } | null;
  onBackToMain?: () => void;
  onSelectDegree?: (degree: Degree) => void;
  onOpenChatWithPrompt?: (promptText: string) => void;
}

const getUserStorageKey = (u: { uid?: string; email?: string } | null | undefined, prefix: string) => {
  if (!u) return `dreampath_guest_${prefix}`;
  const id = u.uid || (u.email ? u.email.toLowerCase().replace(/[^a-z0-9]/g, '_') : 'user');
  return `dreampath_user_${id}_${prefix}`;
};

export default function Assessment({ user, onBackToMain, onSelectDegree, onOpenChatWithPrompt }: AssessmentProps) {
  const getUserDefaultInfo = (u: typeof user): StudentInfo => ({
    fullName: u?.name || '',
    email: u?.email || '',
    city: u?.city || '',
    province: 'Sindh',
    educationLevel: 'ICS / Computer Science',
    academicPercentage: '70% to 79%'
  });

  const loadUserData = (u: typeof user) => {
    try {
      const stepKey = getUserStorageKey(u, 'step');
      const infoKey = getUserStorageKey(u, 'info');
      const ansKey = getUserStorageKey(u, 'answers');

      const savedStep = localStorage.getItem(stepKey);
      const parsedStep = savedStep ? parseInt(savedStep, 10) : 0;

      const savedInfo = localStorage.getItem(infoKey);
      const defaultInfo = getUserDefaultInfo(u);
      const parsedInfo: StudentInfo = savedInfo ? { ...defaultInfo, ...JSON.parse(savedInfo) } : defaultInfo;
      
      // Keep student name, email, city populated from active user if empty
      if (u?.name && !parsedInfo.fullName) parsedInfo.fullName = u.name;
      if (u?.email && !parsedInfo.email) parsedInfo.email = u.email;
      if (u?.city && !parsedInfo.city) parsedInfo.city = u.city;

      const savedAns = localStorage.getItem(ansKey);
      const parsedAns = savedAns ? JSON.parse(savedAns) : {};

      return {
        step: isNaN(parsedStep) ? 0 : parsedStep,
        info: parsedInfo,
        answers: parsedAns
      };
    } catch {
      return {
        step: 0,
        info: getUserDefaultInfo(u),
        answers: {}
      };
    }
  };

  const initialData = loadUserData(user);
  const [currentStep, setCurrentStep] = useState<number>(initialData.step);
  const [studentInfo, setStudentInfo] = useState<StudentInfo>(initialData.info);
  const [answers, setAnswers] = useState<Record<number, string>>(initialData.answers);

  const [validationError, setValidationError] = useState<string>('');
  const [showRestartModal, setShowRestartModal] = useState<boolean>(false);
  const [copiedPrompt, setCopiedPrompt] = useState<boolean>(false);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState<boolean>(false);
  const [pdfSuccess, setPdfSuccess] = useState<boolean>(false);
  const [pdfError, setPdfError] = useState<string>('');

  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [analysisStage, setAnalysisStage] = useState<number>(0);
  const [analysisError, setAnalysisError] = useState<string>('');
  const analysisTimersRef = useRef<number[]>([]);

  const clearAnalysisTimers = () => {
    analysisTimersRef.current.forEach((id) => window.clearTimeout(id));
    analysisTimersRef.current = [];
  };

  useEffect(() => {
    return () => clearAnalysisTimers();
  }, []);

  // Clean legacy global unsynced keys on mount so old shared assessment data never leaks
  useEffect(() => {
    try {
      localStorage.removeItem('dreampath_assessment_step');
      localStorage.removeItem('dreampath_student_info');
      localStorage.removeItem('dreampath_assessment_answers');
    } catch {}
  }, []);

  // Sync state whenever the active user changes (switching account or login/logout)
  const prevUserKeyRef = useRef<string>(getUserStorageKey(user, 'key'));
  useEffect(() => {
    const newUserKey = getUserStorageKey(user, 'key');
    if (prevUserKeyRef.current !== newUserKey) {
      prevUserKeyRef.current = newUserKey;
      clearAnalysisTimers();
      setIsAnalyzing(false);
      setAnalysisStage(0);
      setAnalysisError('');
      setPdfError('');
      setPdfSuccess(false);
      const data = loadUserData(user);
      setCurrentStep(data.step);
      setStudentInfo(data.info);
      setAnswers(data.answers);
      setValidationError('');
      setShowRestartModal(false);
    }
  }, [user]);

  // Sync state to User-Scoped LocalStorage
  useEffect(() => {
    try {
      const stepKey = getUserStorageKey(user, 'step');
      const infoKey = getUserStorageKey(user, 'info');
      const ansKey = getUserStorageKey(user, 'answers');

      localStorage.setItem(stepKey, currentStep.toString());
      localStorage.setItem(infoKey, JSON.stringify(studentInfo));
      localStorage.setItem(ansKey, JSON.stringify(answers));
    } catch (e) {
      console.error('Failed to store assessment progress', e);
    }
  }, [user, currentStep, studentInfo, answers]);

  const evaluation: AssessmentEvaluation = useMemo(
    () => evaluateAssessment(answers, studentInfo),
    [answers, studentInfo]
  );

  const handleStudentInfoChange = (field: keyof StudentInfo, value: string) => {
    setStudentInfo(prev => ({ ...prev, [field]: value }));
    if (validationError) setValidationError('');
    setPdfSuccess(false);
  };

  const handleSelectAnswer = (questionId: number, optionId: string) => {
    setAnswers(prev => ({ ...prev, [questionId]: optionId }));
    if (validationError) setValidationError('');
    setPdfSuccess(false);
  };

  const startAnalysisSequence = () => {
    if (isAnalyzing) return;
    clearAnalysisTimers();
    setAnalysisError('');
    setIsAnalyzing(true);
    setAnalysisStage(0);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    const stageDelays = [0, 420, 900, 1450, 2000, 2550];
    stageDelays.forEach((delay, idx) => {
      const timerId = window.setTimeout(() => {
        setAnalysisStage(idx);
      }, delay);
      analysisTimersRef.current.push(timerId);
    });

    const completeTimerId = window.setTimeout(() => {
      try {
        // Verify evaluation runs cleanly before showing results
        const check = evaluateAssessment(answers, studentInfo);
        if (!check || check.recommendations.length === 0) {
          throw new Error('Could not match career pathways for the selected answers.');
        }
        setIsAnalyzing(false);
        setCurrentStep(13);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } catch (err) {
        console.error('Assessment evaluation failed:', err);
        setAnalysisError('We encountered a temporary issue while preparing your career report. Your 12 answers are safely preserved.');
      }
    }, 3000);
    analysisTimersRef.current.push(completeTimerId);
  };

  const handleNextStep = () => {
    if (isAnalyzing) return;

    if (currentStep === 0) {
      if (!studentInfo.fullName.trim()) {
        setValidationError('Please enter your full name to proceed.');
        return;
      }
      if (!studentInfo.city.trim()) {
        setValidationError('Please enter your city.');
        return;
      }
      setValidationError('');
      setCurrentStep(1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (currentStep >= 1 && currentStep <= 12) {
      if (!answers[currentStep]) {
        setValidationError('Please select an option to continue.');
        return;
      }
      setValidationError('');
      if (currentStep === 12) {
        startAnalysisSequence();
      } else {
        setCurrentStep(currentStep + 1);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  };

  const handlePrevStep = () => {
    if (isAnalyzing) return;
    if (currentStep > 0) {
      setValidationError('');
      setCurrentStep(prev => prev - 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Start a fresh new assessment test for the current user
  const handleStartNewAssessment = () => {
    clearAnalysisTimers();
    const stepKey = getUserStorageKey(user, 'step');
    const infoKey = getUserStorageKey(user, 'info');
    const ansKey = getUserStorageKey(user, 'answers');

    try {
      localStorage.removeItem(stepKey);
      localStorage.removeItem(infoKey);
      localStorage.removeItem(ansKey);
    } catch {}

    setAnswers({});
    setCurrentStep(0);
    setStudentInfo(getUserDefaultInfo(user));
    setValidationError('');
    setIsAnalyzing(false);
    setAnalysisStage(0);
    setAnalysisError('');
    setIsGeneratingPDF(false);
    setPdfSuccess(false);
    setPdfError('');
    setCopiedPrompt(false);
    setShowRestartModal(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const generateAIPrompt = (): string => {
    const qSummary = ASSESSMENT_QUESTIONS.map(q => {
      const selectedOptId = answers[q.id];
      const selectedOpt = q.options.find(o => o.id === selectedOptId);
      return `- Q${q.id} (${q.title}): ${selectedOpt ? selectedOpt.label : 'Not answered'}`;
    }).join('\n');

    const topSummary = evaluation.recommendations
      .map(
        (rec, i) =>
          `${i + 1}. ${rec.degree.title} — ${rec.matchScore}% Match (${rec.eligibilityStatus})\n   Reason: ${rec.summaryExplanation}\n   Duration: ${rec.verifiedDuration}`
      )
      .join('\n');

    return `Assalam-o-Alaikum Dreampath AI! Please review my 12-question Career Self-Assessment profile and guide my next steps.

STUDENT BACKGROUND SUMMARY:
- City & Province: ${studentInfo.city}, ${studentInfo.province}
- Education Stream: ${studentInfo.educationLevel}
- Academic Performance: ${studentInfo.academicPercentage}
- Questions Completed: ${evaluation.answeredCount}/12

12 ASSESSMENT RESPONSES:
${qSummary}

ALGORITHM TOP 3 MATCHED PATHWAYS (${evaluation.primaryDomain}):
${topSummary}

TARGET ENTRY TESTS:
- ${evaluation.roadmap.entryTests.join('\n- ')}

Please provide personalized guidance on:
1. Comparing my top 3 matched pathways for job scope in Pakistan and abroad, and clarifying any prerequisite or bridging requirements for my background.
2. Which specific Pakistani universities from ${evaluation.recommendedUniversities.slice(0, 4).join(', ')} best fit my city/relocation preference and budget.
3. A practical month-by-month checklist for my next 6 months covering entry test prep, beginner portfolio/clinical/practical skills, and scholarship applications.`;
  };

  const handleCopyPrompt = async () => {
    const promptText = generateAIPrompt();
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(promptText);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = promptText;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      setCopiedPrompt(true);
      window.setTimeout(() => setCopiedPrompt(false), 3000);
    } catch (err) {
      console.error('Copy prompt failed:', err);
    }
  };

  const getEligibilityBadgeStyle = (status: ScoredRecommendation['eligibilityStatus']) => {
    if (status === 'Directly Eligible') {
      return 'bg-emerald-100 text-emerald-800 border-emerald-200';
    }
    if (status === 'Conditional / Prerequisite Note') {
      return 'bg-amber-100 text-amber-900 border-amber-200';
    }
    return 'bg-rose-100 text-rose-800 border-rose-200';
  };

  const handleDownloadPDF = async () => {
    if (isGeneratingPDF) return;
    setIsGeneratingPDF(true);
    setPdfError('');
    setPdfSuccess(false);

    // Fast non-blocking logo load with embedded LOGO_BASE64 fallback (max 1.5s wait)
    let logoDataUrl: string = LOGO_BASE64;
    try {
      const raced = await Promise.race([
        getLogoDataUrl(),
        new Promise<string>((resolve) => window.setTimeout(() => resolve(LOGO_BASE64), 1500))
      ]);
      if (raced && raced.startsWith('data:image')) {
        logoDataUrl = raced;
      }
    } catch {
      logoDataUrl = LOGO_BASE64;
    }

    try {
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });

      const topMatches = evaluation.recommendations;
      const recommendedUnis = evaluation.recommendedUniversities;
      const roadmap = evaluation.roadmap;
      const completionDate = new Date().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });

      const pageWidth = doc.internal.pageSize.getWidth(); // 210mm
      const pageHeight = doc.internal.pageSize.getHeight(); // 297mm
      const margin = 14;
      const contentWidth = pageWidth - margin * 2;
      const printableBottom = pageHeight - 20;

      let currentPage = 1;

      const addHeaderAndFooter = (pageNum: number) => {
        // Top Branded Header
        doc.setFillColor(15, 23, 42);
        doc.rect(0, 0, pageWidth, 16, 'F');
        doc.setFillColor(37, 99, 235);
        doc.rect(0, 15.2, pageWidth, 0.8, 'F');

        try {
          doc.addImage(logoDataUrl, 'PNG', margin, 2.2, 11.5, 11.5, 'dreampath-logo', 'FAST');
        } catch {}

        doc.setTextColor(255, 255, 255);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9.5);
        doc.text('DREAMPATH AI — CAREER SELF-ASSESSMENT REPORT', margin + 14.5, 10.2);

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(203, 213, 225);
        doc.text('https://dreampathai.vercel.app/', pageWidth - margin, 10.2, { align: 'right' });

        // Bottom Footer
        doc.setFillColor(248, 250, 252);
        doc.rect(0, pageHeight - 15, pageWidth, 15, 'F');
        doc.setDrawColor(226, 232, 240);
        doc.line(0, pageHeight - 15, pageWidth, pageHeight - 15);

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8);
        doc.setTextColor(51, 65, 85);
        doc.text('Made by Muhammad Khan Khuharo  |  https://dreampathai.vercel.app/', margin, pageHeight - 6);

        doc.setFont('helvetica', 'normal');
        doc.text(`Page ${pageNum}`, pageWidth - margin, pageHeight - 6, { align: 'right' });
      };

      const ensureSpace = (neededHeight: number, yPos: number): number => {
        if (yPos + neededHeight > printableBottom) {
          doc.addPage();
          currentPage++;
          addHeaderAndFooter(currentPage);
          return 22;
        }
        return yPos;
      };

      // ================= PAGE 1: PROFILE & TOP 3 RECOMMENDATIONS =================
      addHeaderAndFooter(currentPage);
      let yPos = 22;

      // Report Title Card
      doc.setFillColor(15, 23, 42);
      doc.roundedRect(margin, yPos, contentWidth, 22, 2.5, 2.5, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(14);
      doc.text('Career Self-Assessment Report', margin + 6, yPos + 9);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(125, 211, 252);
      doc.text(
        `Primary Domain: ${evaluation.primaryDomain}  |  Completed: ${completionDate}  |  Questions: ${evaluation.answeredCount}/12`,
        margin + 6,
        yPos + 16
      );
      yPos += 26;

      // Student Summary Card
      doc.setFillColor(248, 250, 252);
      doc.setDrawColor(226, 232, 240);
      doc.roundedRect(margin, yPos, contentWidth, 24, 2, 2, 'FD');

      doc.setTextColor(15, 23, 42);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.text(`Student Name: ${studentInfo.fullName || 'Guest Student'}`, margin + 5, yPos + 7);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.5);
      doc.setTextColor(51, 65, 85);
      doc.text(`Location: ${studentInfo.city || 'N/A'}, ${studentInfo.province}`, margin + 5, yPos + 13.5);
      doc.text(`Education Stream: ${studentInfo.educationLevel}`, margin + 5, yPos + 19.5);
      doc.text(`Academic Performance: ${studentInfo.academicPercentage}`, margin + 102, yPos + 13.5);
      doc.text(`Report Date: ${completionDate}`, margin + 102, yPos + 19.5);
      yPos += 28;

      if (evaluation.mismatchNotice) {
        const noticeLines = doc.splitTextToSize(evaluation.mismatchNotice, contentWidth - 10);
        const noticeH = 8 + noticeLines.length * 4;
        yPos = ensureSpace(noticeH + 4, yPos);
        doc.setFillColor(255, 251, 235);
        doc.setDrawColor(251, 191, 36);
        doc.roundedRect(margin, yPos, contentWidth, noticeH, 2, 2, 'FD');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8);
        doc.setTextColor(146, 64, 14);
        doc.text(noticeLines, margin + 5, yPos + 6);
        yPos += noticeH + 4;
      }

      // Section Header: Top 3 Recommendations
      yPos = ensureSpace(12, yPos);
      doc.setFillColor(241, 245, 249);
      doc.rect(margin, yPos, contentWidth, 7.5, 'F');
      doc.setFillColor(37, 99, 235);
      doc.rect(margin, yPos, 3.5, 7.5, 'F');
      doc.setTextColor(15, 23, 42);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.text('TOP 3 PERSONALIZED CAREER & DEGREE RECOMMENDATIONS', margin + 6, yPos + 5.2);
      yPos += 11;

      topMatches.forEach((rec, idx) => {
        const whyText = `Why it fits: ${rec.matchReasons.slice(0, 2).join(' ')}`;
        const subjText = `Core Subjects: ${rec.importantSubjects.slice(0, 4).join(', ')}`;
        const skillText = `Key Skills: ${rec.requiredSkills.slice(0, 4).join(', ')}`;
        const roleText = `Career Roles: ${rec.careerOpportunities.slice(0, 4).join(', ')}`;
        const eligText = `Eligibility Note: ${rec.eligibilityNote}`;

        const whyLines = doc.splitTextToSize(whyText, contentWidth - 10);
        const subjLines = doc.splitTextToSize(subjText, contentWidth - 10);
        const skillLines = doc.splitTextToSize(skillText, contentWidth - 10);
        const roleLines = doc.splitTextToSize(roleText, contentWidth - 10);
        const eligLines = doc.splitTextToSize(eligText, contentWidth - 10);

        const cardH =
          17 +
          whyLines.length * 3.8 +
          subjLines.length * 3.8 +
          skillLines.length * 3.8 +
          roleLines.length * 3.8 +
          eligLines.length * 3.8 +
          7;

        yPos = ensureSpace(cardH + 4, yPos);

        doc.setFillColor(248, 250, 252);
        doc.setDrawColor(203, 213, 225);
        doc.roundedRect(margin, yPos, contentWidth, cardH, 2, 2, 'FD');

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        doc.setTextColor(67, 56, 202);
        doc.text(`#${idx + 1}  ${rec.degree.title}`, margin + 5, yPos + 6.5);

        doc.setFontSize(8.5);
        doc.setTextColor(5, 150, 105);
        doc.text(`${rec.matchScore}% Match | ${rec.eligibilityStatus}`, pageWidth - margin - 5, yPos + 6.5, { align: 'right' });

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.8);
        doc.setTextColor(71, 85, 105);
        doc.text(`Domain: ${rec.degree.domain}  |  Duration: ${rec.verifiedDuration}  |  Category: ${rec.degree.category}`, margin + 5, yPos + 12);

        let lineY = yPos + 17;
        doc.setTextColor(30, 41, 59);
        [whyLines, subjLines, skillLines, roleLines, eligLines].forEach((lines) => {
          doc.text(lines, margin + 5, lineY);
          lineY += lines.length * 3.8 + 1;
        });

        yPos += cardH + 4;
      });

      // ================= PAGE 2+: COMPARISON TABLE & 6-MONTH ROADMAP =================
      yPos = ensureSpace(55, yPos);
      doc.setFillColor(241, 245, 249);
      doc.rect(margin, yPos, contentWidth, 7.5, 'F');
      doc.setFillColor(13, 148, 136);
      doc.rect(margin, yPos, 3.5, 7.5, 'F');
      doc.setTextColor(15, 23, 42);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.text('SIDE-BY-SIDE CAREER COMPARISON', margin + 6, yPos + 5.2);
      yPos += 10;

      // Table Header
      doc.setFillColor(15, 23, 42);
      doc.rect(margin, yPos, contentWidth, 7, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(7.5);
      doc.text('Career / Degree', margin + 3, yPos + 4.8);
      doc.text('Match', margin + 78, yPos + 4.8);
      doc.text('Eligibility', margin + 96, yPos + 4.8);
      doc.text('Duration', margin + 138, yPos + 4.8);
      yPos += 7;

      topMatches.forEach((rec, i) => {
        yPos = ensureSpace(10, yPos);
        doc.setFillColor(i % 2 === 0 ? 255 : 248, 250, 252);
        doc.setDrawColor(226, 232, 240);
        doc.rect(margin, yPos, contentWidth, 8.5, 'FD');
        doc.setTextColor(15, 23, 42);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(7.5);
        const titleTrimmed = doc.splitTextToSize(rec.degree.title, 72)[0];
        const durTrimmed = doc.splitTextToSize(rec.verifiedDuration, 40)[0];
        doc.text(titleTrimmed, margin + 3, yPos + 5.4);
        doc.setTextColor(67, 56, 202);
        doc.text(`${rec.matchScore}%`, margin + 78, yPos + 5.4);
        doc.setFont('helvetica', 'normal');
        doc.setTextColor(51, 65, 85);
        doc.text(rec.eligibilityStatus, margin + 96, yPos + 5.4);
        doc.text(durTrimmed, margin + 138, yPos + 5.4);
        yPos += 8.5;
      });
      yPos += 6;

      // Personalized 6-Month Roadmap Section
      yPos = ensureSpace(24, yPos);
      doc.setFillColor(15, 23, 42);
      doc.roundedRect(margin, yPos, contentWidth, 12, 2, 2, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.text(`PERSONALIZED 6-MONTH ROADMAP — ${roadmap.targetDegreeTitle.toUpperCase()}`, margin + 5, yPos + 7.8);
      yPos += 16;

      roadmap.phases.forEach((phase) => {
        const bullets = phase.actionItems.map((item) => `• ${item}`).join('\n');
        const bulletLines = doc.splitTextToSize(bullets, contentWidth - 10);
        const resText = `Recommended Resources: ${phase.recommendedResources.join(', ')}`;
        const resLines = doc.splitTextToSize(resText, contentWidth - 10);
        const boxH = 14 + bulletLines.length * 3.9 + resLines.length * 3.9 + 4;

        yPos = ensureSpace(boxH + 4, yPos);

        doc.setFillColor(248, 250, 252);
        doc.setDrawColor(203, 213, 225);
        doc.roundedRect(margin, yPos, contentWidth, boxH, 2, 2, 'FD');

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.5);
        doc.setTextColor(13, 148, 136);
        doc.text(`${phase.phaseLabel} — ${phase.title}`, margin + 5, yPos + 6);

        doc.setFont('helvetica', 'italic');
        doc.setFontSize(7.8);
        doc.setTextColor(71, 85, 105);
        doc.text(phase.focusSummary, margin + 5, yPos + 11);

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.8);
        doc.setTextColor(30, 41, 59);
        doc.text(bulletLines, margin + 5, yPos + 16);

        const rY = yPos + 16 + bulletLines.length * 3.9 + 1.5;
        doc.setFont('helvetica', 'bold');
        doc.setTextColor(67, 56, 202);
        doc.text(resLines, margin + 5, rY);

        yPos += boxH + 4;
      });

      // Universities, Entry Tests & Next Steps
      const uniLines = recommendedUnis.slice(0, 6).map((u) => `• ${u}`);
      const testLine = `Target Entry Tests: ${roadmap.entryTests.join(' | ')}`;
      const testLines = doc.splitTextToSize(testLine, contentWidth - 10);
      const uniBoxH = 14 + uniLines.length * 4.5 + testLines.length * 4 + 6;
      yPos = ensureSpace(uniBoxH + 4, yPos);

      doc.setFillColor(241, 245, 249);
      doc.setDrawColor(203, 213, 225);
      doc.roundedRect(margin, yPos, contentWidth, uniBoxH, 2, 2, 'FD');

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9);
      doc.setTextColor(15, 23, 42);
      doc.text('RECOMMENDED UNIVERSITIES & NEXT STEPS', margin + 5, yPos + 6.5);

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.setTextColor(30, 41, 59);
      let uY = yPos + 12.5;
      uniLines.forEach((line) => {
        doc.text(line, margin + 6, uY);
        uY += 4.5;
      });
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(67, 56, 202);
      doc.text(testLines, margin + 6, uY + 2);
      yPos += uniBoxH + 5;

      // Disclaimer Note
      const disclaimer =
        'Guidance Disclaimer: This report provides structured educational guidance based on your 12 assessment responses. Always confirm latest admission merit, subject equivalence (IBCC/HEC/PEC/PMDC/PBC), deadlines, and fee structures directly on official university portals.';
      const discLines = doc.splitTextToSize(disclaimer, contentWidth - 8);
      const discH = 6 + discLines.length * 3.8;
      yPos = ensureSpace(discH + 4, yPos);
      doc.setFillColor(254, 249, 195);
      doc.setDrawColor(253, 224, 71);
      doc.roundedRect(margin, yPos, contentWidth, discH, 2, 2, 'FD');
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(113, 63, 18);
      doc.text(discLines, margin + 4, yPos + 5);
      yPos += discH + 6;

      // ================= APPENDIX: 12-QUESTION RESPONSES =================
      doc.addPage();
      currentPage++;
      addHeaderAndFooter(currentPage);
      yPos = 22;

      doc.setFillColor(15, 23, 42);
      doc.roundedRect(margin, yPos, contentWidth, 12, 2, 2, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10.5);
      doc.text('YOUR 12 SELF-ASSESSMENT ANSWERS SUMMARY', margin + 5, yPos + 7.8);
      yPos += 16;

      ASSESSMENT_QUESTIONS.forEach((q) => {
        const selectedOpt = q.options.find(o => o.id === answers[q.id]);
        const ansText = selectedOpt ? `${selectedOpt.label} — ${selectedOpt.description || ''}` : 'Not answered';
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.8);
        const splitAns = doc.splitTextToSize(ansText, contentWidth - 10);
        const rowH = 5.5 + splitAns.length * 3.8 + 2.5;
        yPos = ensureSpace(rowH, yPos);

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(8.2);
        doc.setTextColor(15, 23, 42);
        doc.text(`Q${q.id}. ${q.title}`, margin + 2, yPos + 4);

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(7.8);
        doc.setTextColor(51, 65, 85);
        doc.text(splitAns, margin + 5, yPos + 8.5);
        yPos += rowH;
      });

      // Trigger reliable immediate file download (works cleanly across Android Chrome, mobile browsers & desktop)
      const safeName = (studentInfo.fullName || 'Student').trim().replace(/[^a-zA-Z0-9_-]+/g, '_');
      const fileName = `Dreampath_AI_Report_${safeName}.pdf`;
      const pdfBlob = doc.output('blob');

      if (typeof window !== 'undefined' && typeof document !== 'undefined' && window.URL?.createObjectURL) {
        const blobUrl = window.URL.createObjectURL(pdfBlob);
        const link = document.createElement('a');
        link.href = blobUrl;
        link.download = fileName;
        link.rel = 'noopener';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.setTimeout(() => window.URL.revokeObjectURL(blobUrl), 10000);
      } else {
        doc.save(fileName);
      }

      setPdfSuccess(true);

      // Fire-and-forget lightweight metadata save ONLY for signed-in users (no large base64, never blocks PDF download)
      const currentUserId = auth.currentUser?.uid;
      if (currentUserId) {
        const lightweightRecord = {
          studentName: studentInfo.fullName,
          city: studentInfo.city,
          province: studentInfo.province,
          educationLevel: studentInfo.educationLevel,
          academicPercentage: studentInfo.academicPercentage,
          answers,
          topRecommendations: topMatches.map(m => ({
            id: m.degree.id,
            title: m.degree.title,
            domain: m.degree.domain,
            matchScore: m.matchScore,
            eligibilityStatus: m.eligibilityStatus
          })),
          userId: currentUserId,
          createdAt: serverTimestamp()
        };

        void addDoc(collection(db, 'self_assessment'), lightweightRecord).catch(() => {});
        void setDoc(
          firestoreDoc(db, 'users', currentUserId),
          {
            latestSelfAssessment: {
              completedAt: serverTimestamp(),
              topMatches: topMatches.map(m => m.degree.title),
              primaryDomain: evaluation.primaryDomain
            }
          },
          { merge: true }
        ).catch(() => {});
      }
    } catch (err) {
      console.error('Failed to generate PDF:', err);
      setPdfError('PDF download could not start automatically. Please tap Download Report again.');
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  // Calculate Progress Percentage
  const progressPercent = currentStep === 0 ? 0 : Math.min(100, Math.round((currentStep / 12) * 100));

  return (
    <div className="w-full max-w-4xl mx-auto px-3 sm:px-4 py-5 md:py-10 relative overflow-x-hidden">
      {/* Top Utility / Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-3 mb-6 bg-white/80 backdrop-blur-md p-3 sm:p-3.5 rounded-2xl border border-slate-200/80 shadow-xs">
        <div className="flex items-center gap-2">
          {onBackToMain && (
            <button
              onClick={onBackToMain}
              className="px-3 sm:px-3.5 py-1.5 rounded-xl border border-slate-200 hover:border-slate-300 text-slate-600 hover:text-slate-900 text-xs font-bold transition-all flex items-center gap-1.5"
            >
              <ArrowLeft size={14} /> Back
            </button>
          )}
          {user && (
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 border border-slate-200/60 rounded-xl text-slate-700 text-xs font-semibold">
              <User size={13} className="text-indigo-600" />
              <span>Assessment for: <strong className="text-slate-900 font-extrabold">{user.name || user.email}</strong></span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              if (currentStep > 0 || isAnalyzing) {
                setShowRestartModal(true);
              } else {
                handleStartNewAssessment();
              }
            }}
            className="px-3.5 sm:px-4 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 hover:text-indigo-900 border border-indigo-200/90 rounded-xl font-extrabold text-xs flex items-center gap-1.5 transition-all shadow-xs active:scale-95"
            title="Start a new assessment test"
          >
            <RotateCcw size={14} className="text-indigo-600" />
            <span>New Assessment Test</span>
          </button>
        </div>
      </div>

      {/* Header Banner */}
      <motion.div
        initial={{ opacity: 0, y: -15 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-6 sm:mb-8 relative z-10"
      >
        <div className="flex justify-center mb-3 sm:mb-4">
          <LogoImage className="h-16 sm:h-20 md:h-24 w-auto object-contain" />
        </div>
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-50 border border-indigo-100/80 text-indigo-600 font-extrabold text-xs uppercase tracking-widest mb-4 shadow-xs">
          <Sparkles size={14} className="text-indigo-500" /> Career Self-Assessment System
        </div>

        <h1 className="text-3xl md:text-5xl font-black text-slate-900 tracking-tight font-display mb-3">
          DREAMPATH <span className="bg-gradient-to-r from-indigo-600 via-blue-600 to-teal-500 bg-clip-text text-transparent">AI</span>
        </h1>
        <p className="text-slate-500 text-sm md:text-base font-medium max-w-xl mx-auto leading-relaxed">
          Answer 12 simple questions to discover the degree and career paths that may fit you best.
        </p>
      </motion.div>

      {/* Progress Card (When on Question steps 1..12 and not analyzing) */}
      {!isAnalyzing && currentStep >= 1 && currentStep <= 12 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="bg-white border border-slate-200/80 rounded-2xl p-4 md:p-5 mb-6 sm:mb-8 shadow-xs relative overflow-hidden"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-4 mb-3">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 rounded-xl bg-indigo-50 text-indigo-600 font-black text-xs">
                Question {currentStep} of 12
              </span>
              <span className="text-xs font-bold text-slate-500 hidden sm:inline">
                {ASSESSMENT_QUESTIONS[currentStep - 1]?.title}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-extrabold text-indigo-600">
                {currentStep}/12 Completed ({progressPercent}%)
              </span>
            </div>
          </div>

          {/* Glowing Animated Progress Bar */}
          <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden p-0.5 border border-slate-200/60">
            <motion.div
              className="h-full bg-gradient-to-r from-indigo-600 via-blue-600 to-teal-500 rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${progressPercent}%` }}
              transition={{ duration: 0.4, ease: "easeOut" }}
            />
          </div>
        </motion.div>
      )}

      {/* Validation Error Alert */}
      {validationError && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-semibold flex items-center gap-3 shadow-xs"
        >
          <AlertCircle size={18} className="text-rose-500 shrink-0" />
          <span>{validationError}</span>
        </motion.div>
      )}

      {/* STEP 0: Student Information Collection */}
      {currentStep === 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className="bg-white border border-slate-200/80 rounded-3xl p-6 md:p-10 shadow-xl shadow-indigo-600/5 relative overflow-hidden"
        >
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-indigo-600 via-blue-600 to-teal-500" />

          <div className="flex items-center gap-3 mb-6">
            <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl border border-indigo-100">
              <User size={22} />
            </div>
            <div>
              <h2 className="text-2xl font-extrabold text-slate-900 font-display">Student Profile Information</h2>
              <p className="text-xs text-slate-400 font-medium">Please provide your academic background to help us tailor recommendations.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">
            {/* Full Name */}
            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-1.5">
                Full Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                placeholder="e.g. Muhammad Ali"
                value={studentInfo.fullName}
                onChange={(e) => handleStudentInfoChange('fullName', e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-800 focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 outline-none transition-all font-medium"
              />
            </div>

            {/* Email (Optional) */}
            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-1.5">
                Email Address <span className="text-slate-400 font-normal lowercase">(optional)</span>
              </label>
              <input
                type="email"
                placeholder="e.g. student@example.com"
                value={studentInfo.email}
                onChange={(e) => handleStudentInfoChange('email', e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-800 focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 outline-none transition-all font-medium"
              />
            </div>

            {/* City */}
            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-1.5">
                City <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                placeholder="e.g. Karachi, Lahore, Islamabad, Quetta, Sukkur"
                value={studentInfo.city}
                onChange={(e) => handleStudentInfoChange('city', e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-800 focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 outline-none transition-all font-medium"
              />
            </div>

            {/* Province */}
            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-1.5">
                Province <span className="text-rose-500">*</span>
              </label>
              <select
                value={studentInfo.province}
                onChange={(e) => handleStudentInfoChange('province', e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-800 focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 outline-none transition-all font-medium"
              >
                {PROVINCES.map(p => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>

            {/* Current Education Level */}
            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-1.5">
                Current Education Level <span className="text-rose-500">*</span>
              </label>
              <select
                value={studentInfo.educationLevel}
                onChange={(e) => handleStudentInfoChange('educationLevel', e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-800 focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 outline-none transition-all font-medium"
              >
                {EDUCATION_LEVELS.map(e => (
                  <option key={e} value={e}>{e}</option>
                ))}
              </select>
            </div>

            {/* Academic Percentage */}
            <div>
              <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-1.5">
                Academic Percentage <span className="text-rose-500">*</span>
              </label>
              <select
                value={studentInfo.academicPercentage}
                onChange={(e) => handleStudentInfoChange('academicPercentage', e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-800 focus:bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 outline-none transition-all font-medium"
              >
                {ACADEMIC_PERCENTAGES.map(p => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex justify-end items-center pt-4 border-t border-slate-100">
            <button
              onClick={handleNextStep}
              className="px-8 py-4 bg-gradient-to-r from-indigo-600 via-blue-600 to-teal-600 hover:from-indigo-500 hover:to-teal-500 text-white font-black rounded-2xl shadow-lg shadow-indigo-600/15 transition-all flex items-center gap-2 text-sm uppercase tracking-wider"
            >
              Start 12-Question Assessment <ArrowRight size={18} />
            </button>
          </div>
        </motion.div>
      )}

      {/* STEPS 1..12: Individual Assessment Questions */}
      {!isAnalyzing && currentStep >= 1 && currentStep <= 12 && (
        <AnimatePresence mode="wait">
          {(() => {
            const question = ASSESSMENT_QUESTIONS[currentStep - 1];
            if (!question) return null;

            return (
              <motion.div
                key={question.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                className="bg-white border border-slate-200/80 rounded-3xl p-5 sm:p-6 md:p-10 shadow-xl shadow-indigo-600/5 relative overflow-hidden"
              >
                <div className="mb-6 sm:mb-8">
                  <span className="text-xs font-extrabold text-indigo-600 uppercase tracking-widest block mb-1">
                    QUESTION {question.id} OF 12
                  </span>
                  <h2 className="text-xl sm:text-2xl md:text-3xl font-black text-slate-900 font-display mb-2">
                    {question.title}
                  </h2>
                  <p className="text-slate-500 text-sm sm:text-base md:text-lg font-medium">
                    "{question.subtitle}"
                  </p>
                </div>

                {/* Options List */}
                <div className="space-y-3 sm:space-y-3.5 mb-8 sm:mb-10">
                  {question.options.map((opt) => {
                    const isSelected = answers[question.id] === opt.id;

                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleSelectAnswer(question.id, opt.id)}
                        className={`w-full text-left p-3.5 sm:p-4 md:p-5 rounded-2xl border transition-all flex items-start gap-3 sm:gap-4 group relative overflow-hidden ${
                          isSelected
                            ? 'bg-indigo-50/80 border-indigo-500 text-slate-900 ring-2 ring-indigo-500/20 shadow-sm'
                            : 'bg-slate-50/50 hover:bg-white border-slate-200/80 text-slate-700 hover:border-indigo-200 hover:shadow-xs'
                        }`}
                      >
                        <div className={`w-7 h-7 sm:w-8 sm:h-8 rounded-xl font-black text-xs sm:text-sm flex items-center justify-center shrink-0 mt-0.5 transition-all ${
                          isSelected
                            ? 'bg-indigo-600 text-white'
                            : 'bg-white border border-slate-200 text-slate-500 group-hover:border-indigo-300 group-hover:text-indigo-600'
                        }`}>
                          {opt.id}
                        </div>

                        <div className="flex-1 min-w-0 pr-2">
                          <h3 className={`font-bold text-sm sm:text-base leading-snug mb-1 ${
                            isSelected ? 'text-indigo-950 font-extrabold' : 'text-slate-800'
                          }`}>
                            {opt.label}
                          </h3>
                          {opt.description && (
                            <p className="text-xs md:text-sm text-slate-500 font-medium leading-relaxed">
                              {opt.description}
                            </p>
                          )}
                        </div>

                        <div className="self-center shrink-0">
                          <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                            isSelected ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-slate-300'
                          }`}>
                            {isSelected && <Check size={14} className="stroke-[3]" />}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Question Navigation Controls (responsive mobile stack) */}
                <div className="flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3 pt-6 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={handlePrevStep}
                    disabled={currentStep === 1}
                    className="w-full sm:w-auto px-6 py-3.5 rounded-2xl border border-slate-200 text-slate-600 hover:text-indigo-600 hover:border-indigo-200 font-bold text-sm transition-all flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    <ArrowLeft size={16} /> Previous
                  </button>

                  <button
                    type="button"
                    onClick={handleNextStep}
                    disabled={isAnalyzing}
                    className="w-full sm:w-auto px-7 sm:px-8 py-3.5 bg-gradient-to-r from-indigo-600 via-blue-600 to-teal-600 hover:from-indigo-500 hover:to-teal-500 text-white font-black rounded-2xl shadow-lg shadow-indigo-600/15 transition-all flex items-center justify-center gap-2 text-sm uppercase tracking-wider disabled:opacity-60"
                  >
                    {currentStep === 12 ? (
                      <>🎯 Complete My Assessment</>
                    ) : (
                      <>Next Question <ArrowRight size={16} /></>
                    )}
                  </button>
                </div>
              </motion.div>
            );
          })()}
        </AnimatePresence>
      )}

      {/* TRANSITION SCREEN: 6-Stage Analysis Progress */}
      {isAnalyzing && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white border border-slate-200/80 rounded-3xl p-6 sm:p-10 shadow-xl shadow-indigo-600/10 max-w-2xl mx-auto mb-24 relative overflow-hidden"
        >
          <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-indigo-600 via-blue-600 to-teal-500" />
          <div className="text-center mb-8">
            <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
              {analysisError ? <AlertTriangle size={28} className="text-rose-500" /> : <Loader2 size={28} className="animate-spin text-indigo-600" />}
            </div>
            <h2 className="text-2xl font-black text-slate-900 font-display mb-2">
              {analysisError ? 'Analysis Interrupted' : 'Evaluating Your Career Profile'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 font-medium">
              {analysisError
                ? analysisError
                : 'Our career matching system is scoring your 12 responses across eligibility, math readiness, and degree fit.'}
            </p>
          </div>

          {/* Stage Progress Bar */}
          <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden mb-6 border border-slate-200/60">
            <motion.div
              className="h-full bg-gradient-to-r from-indigo-600 via-blue-600 to-teal-500 rounded-full"
              animate={{ width: `${Math.round(((analysisStage + 1) / ANALYSIS_STAGES.length) * 100)}%` }}
              transition={{ duration: 0.35 }}
            />
          </div>

          <div className="space-y-3">
            {ANALYSIS_STAGES.map((label, idx) => {
              const isDone = idx < analysisStage || (idx === ANALYSIS_STAGES.length - 1 && analysisStage === idx);
              const isCurrent = idx === analysisStage && !analysisError;
              return (
                <div
                  key={label}
                  className={`flex items-center gap-3 p-3 rounded-2xl border text-xs sm:text-sm font-bold transition-all ${
                    isDone
                      ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
                      : isCurrent
                      ? 'bg-indigo-50 border-indigo-300 text-indigo-950 shadow-2xs'
                      : 'bg-slate-50/60 border-slate-200/60 text-slate-400'
                  }`}
                >
                  <div className="shrink-0">
                    {isDone ? (
                      <CheckCircle2 size={18} className="text-emerald-600" />
                    ) : isCurrent ? (
                      <Loader2 size={18} className="animate-spin text-indigo-600" />
                    ) : (
                      <div className="w-4 h-4 rounded-full border-2 border-slate-300" />
                    )}
                  </div>
                  <span>{label}</span>
                </div>
              );
            })}
          </div>

          {analysisError && (
            <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
              <button
                type="button"
                onClick={() => {
                  setIsAnalyzing(false);
                  startAnalysisSequence();
                }}
                className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-black text-xs uppercase tracking-wider"
              >
                Retry Analysis
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsAnalyzing(false);
                  setAnalysisError('');
                  setCurrentStep(12);
                }}
                className="px-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold text-xs"
              >
                Return to Question 12
              </button>
            </div>
          )}
        </motion.div>
      )}

      {/* STEP 13: Results Summary & Action Hub */}
      {!isAnalyzing && currentStep > 12 && (
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="space-y-6 sm:space-y-8 pb-32 md:pb-28"
        >
          {/* 1. Profile Ready Banner */}
          <div className="bg-gradient-to-br from-indigo-900 via-slate-900 to-teal-950 text-white rounded-3xl p-6 sm:p-8 md:p-12 shadow-2xl relative overflow-hidden border border-indigo-500/20 text-center">
            <div className="absolute top-0 right-0 -mr-12 -mt-12 w-64 h-64 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-teal-500/15 border border-teal-400/30 text-teal-300 font-extrabold text-xs uppercase tracking-widest mb-5">
              <Sparkles size={14} className="text-teal-400" /> Assessment Complete • {evaluation.answeredCount}/12 Evaluated
            </div>

            <h2 className="text-2xl sm:text-3xl md:text-5xl font-black font-display mb-3 tracking-tight">
              🎉 Your Dreampath AI Profile Is Ready
            </h2>
            <p className="text-slate-300 text-sm sm:text-base md:text-lg max-w-2xl mx-auto font-medium leading-relaxed">
              {evaluation.alignmentSummary}
            </p>
          </div>

          {/* 2. Student Information Summary */}
          <div className="bg-white border border-slate-200/80 rounded-3xl p-5 sm:p-6 md:p-8 shadow-sm">
            <h3 className="text-xs font-black uppercase tracking-widest text-indigo-600 mb-4 flex items-center gap-2">
              <User size={16} /> Student Information Summary
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-200/60 text-xs font-medium">
              <div>
                <span className="text-slate-400 block uppercase font-bold text-[10px]">Name</span>
                <span className="text-slate-800 font-extrabold text-sm break-words">{studentInfo.fullName || 'Guest Student'}</span>
              </div>
              <div>
                <span className="text-slate-400 block uppercase font-bold text-[10px]">Location</span>
                <span className="text-slate-800 font-bold break-words">{studentInfo.city}, {studentInfo.province}</span>
              </div>
              <div>
                <span className="text-slate-400 block uppercase font-bold text-[10px]">Education Stream</span>
                <span className="text-slate-800 font-bold break-words">{studentInfo.educationLevel}</span>
              </div>
              <div>
                <span className="text-slate-400 block uppercase font-bold text-[10px]">Academic Marks</span>
                <span className="text-indigo-600 font-extrabold">{studentInfo.academicPercentage}</span>
              </div>
            </div>

            {evaluation.mismatchNotice && (
              <div className="mt-4 p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-950 text-xs flex items-start gap-3">
                <AlertTriangle size={18} className="text-amber-600 shrink-0 mt-0.5" />
                <p className="leading-relaxed font-medium">{evaluation.mismatchNotice}</p>
              </div>
            )}
          </div>

          {/* 3. Top Matched Career Pathways */}
          <div className="bg-white border border-slate-200/80 rounded-3xl p-5 sm:p-6 md:p-8 shadow-sm">
            <div className="flex items-center justify-between mb-6 gap-3">
              <div>
                <span className="text-xs font-black uppercase tracking-widest text-teal-600 block">
                  WEIGHTED 12-FACTOR MATCH RESULTS
                </span>
                <h3 className="text-xl md:text-2xl font-black text-slate-900 font-display">
                  Top Matched Career Pathways
                </h3>
              </div>
              <Compass size={24} className="text-indigo-600 shrink-0" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
              {evaluation.recommendations.map((rec, idx) => (
                <div
                  key={rec.degree.id}
                  className="bg-slate-50 border border-slate-200/80 rounded-2xl p-5 flex flex-col justify-between hover:border-indigo-300 transition-all hover:shadow-md group"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                      <span className="px-2.5 py-1 rounded-full bg-indigo-100 text-indigo-700 font-black text-[10px] uppercase">
                        #{idx + 1} Recommendation
                      </span>
                      <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 font-black text-[11px]">
                        {rec.matchScore}% Match
                      </span>
                    </div>

                    <div className="mb-3">
                      <span className={`inline-block px-2.5 py-0.5 rounded-lg border text-[10px] font-extrabold ${getEligibilityBadgeStyle(rec.eligibilityStatus)}`}>
                        {rec.eligibilityStatus}
                      </span>
                    </div>

                    <h4 className="font-extrabold text-slate-900 text-lg mb-1 group-hover:text-indigo-600 transition-colors leading-snug">
                      {rec.degree.title}
                    </h4>
                    <p className="text-[11px] font-bold text-indigo-600 mb-3 flex items-center gap-1.5">
                      <Clock size={12} /> {rec.verifiedDuration} • {rec.degree.domain}
                    </p>

                    {/* Why This Fits */}
                    <div className="mb-3 bg-white p-3 rounded-xl border border-slate-200/70">
                      <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block mb-1.5">
                        Why This Pathway Matches You
                      </span>
                      <ul className="space-y-1.5 text-xs text-slate-700 font-medium leading-relaxed">
                        {rec.matchReasons.slice(0, 3).map((reason, rIdx) => (
                          <li key={rIdx} className="flex items-start gap-1.5">
                            <CheckCircle2 size={13} className="text-teal-600 shrink-0 mt-0.5" />
                            <span>{reason}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Eligibility & Math Notes */}
                    <div className="mb-3 p-3 rounded-xl bg-indigo-50/60 border border-indigo-100 text-[11px] text-slate-700 space-y-1.5 leading-relaxed">
                      <p>
                        <strong className="text-indigo-950">Eligibility:</strong> {rec.eligibilityNote}
                      </p>
                      <p>
                        <strong className="text-indigo-950">Math Profile:</strong> {rec.mathRequirementNote}
                      </p>
                    </div>

                    {/* Subjects, Skills, Careers */}
                    <div className="space-y-2.5 text-[11px] pt-2 border-t border-slate-200/70 mb-4">
                      <div>
                        <span className="font-extrabold text-slate-700 flex items-center gap-1 mb-1">
                          <BookOpen size={12} className="text-indigo-500" /> Important Subjects:
                        </span>
                        <p className="text-slate-600 leading-relaxed">{rec.importantSubjects.slice(0, 4).join(' • ')}</p>
                      </div>
                      <div>
                        <span className="font-extrabold text-slate-700 flex items-center gap-1 mb-1">
                          <Sparkles size={12} className="text-teal-500" /> Required Skills:
                        </span>
                        <p className="text-slate-600 leading-relaxed">{rec.requiredSkills.slice(0, 4).join(' • ')}</p>
                      </div>
                      <div>
                        <span className="font-extrabold text-slate-700 flex items-center gap-1 mb-1">
                          <Briefcase size={12} className="text-blue-500" /> Career Opportunities:
                        </span>
                        <p className="text-slate-600 leading-relaxed">{rec.careerOpportunities.slice(0, 4).join(' • ')}</p>
                      </div>
                      {rec.alternativeDegrees.length > 0 && (
                        <div>
                          <span className="font-extrabold text-slate-700 block mb-0.5">Alternative Degrees:</span>
                          <p className="text-slate-500">{rec.alternativeDegrees.join(' • ')}</p>
                        </div>
                      )}
                    </div>
                  </div>

                  {onSelectDegree && (
                    <button
                      type="button"
                      onClick={() => onSelectDegree(rec.degree)}
                      className="w-full py-2.5 bg-white border border-slate-200 text-slate-700 hover:bg-indigo-600 hover:text-white hover:border-indigo-600 rounded-xl font-bold text-xs transition-all cursor-pointer shadow-2xs"
                    >
                      View Full Blueprint & Roadmap
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* 4. Side-by-Side Career Comparison */}
          <div className="bg-white border border-slate-200/80 rounded-3xl p-5 sm:p-6 md:p-8 shadow-sm">
            <h3 className="text-xs font-black uppercase tracking-widest text-indigo-600 mb-2 flex items-center gap-2">
              <Building2 size={16} /> Side-by-Side Career Comparison
            </h3>
            <p className="text-xs text-slate-500 font-medium mb-4">
              Compare your top 3 recommended pathways across match score, eligibility status, study duration, and primary focus.
            </p>
            <div className="overflow-x-auto -mx-1 px-1">
              <table className="w-full min-w-[600px] text-left text-xs">
                <thead>
                  <tr className="bg-slate-100 text-slate-700 font-black uppercase tracking-wider">
                    <th className="p-3 rounded-l-xl">Degree / Career</th>
                    <th className="p-3">Match Score</th>
                    <th className="p-3">Eligibility</th>
                    <th className="p-3">Duration</th>
                    <th className="p-3 rounded-r-xl">Core Skill Focus</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium text-slate-700">
                  {evaluation.recommendations.map((rec) => (
                    <tr key={rec.degree.id} className="hover:bg-slate-50/80">
                      <td className="p-3 font-extrabold text-slate-900">{rec.degree.title}</td>
                      <td className="p-3 text-indigo-600 font-black">{rec.matchScore}%</td>
                      <td className="p-3">
                        <span className={`inline-block px-2 py-0.5 rounded-md border text-[10px] font-bold ${getEligibilityBadgeStyle(rec.eligibilityStatus)}`}>
                          {rec.eligibilityStatus}
                        </span>
                      </td>
                      <td className="p-3">{rec.verifiedDuration}</td>
                      <td className="p-3 text-slate-600">{rec.requiredSkills.slice(0, 2).join(', ')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* 5. Recommended Pakistani Universities */}
          <div className="bg-white border border-slate-200/80 rounded-3xl p-5 sm:p-6 md:p-8 shadow-sm">
            <h3 className="text-xs font-black uppercase tracking-widest text-teal-600 mb-2 flex items-center gap-2">
              <GraduationCap size={16} /> Recommended Universities & Institutions
            </h3>
            <p className="text-xs text-slate-500 font-medium mb-4">
              Matched to your primary pathway ({evaluation.primaryDomain}), study location choice, and tuition preference:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {evaluation.recommendedUniversities.map((uni) => (
                <div
                  key={uni}
                  className="flex items-center gap-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200/70 text-xs font-bold text-slate-800"
                >
                  <CheckCircle2 size={15} className="text-indigo-600 shrink-0" />
                  <span>{uni}</span>
                </div>
              ))}
            </div>
          </div>

          {/* 6. Personalized 6-Month Career Roadmap */}
          <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950 text-white rounded-3xl p-5 sm:p-6 md:p-8 shadow-xl border border-indigo-500/20">
            <div className="flex items-center justify-between mb-4 gap-3">
              <div>
                <span className="text-[10px] font-black uppercase tracking-widest text-teal-400 block">
                  ACTIONABLE 6-MONTH GUIDANCE
                </span>
                <h3 className="text-xl md:text-2xl font-black font-display text-white">
                  Personalized 6-Month Career Roadmap
                </h3>
              </div>
              <Lightbulb className="text-amber-400 shrink-0" size={24} />
            </div>
            <p className="text-xs text-slate-300 mb-4 leading-relaxed">
              Tailored specifically for <strong className="text-white">{evaluation.roadmap.targetDegreeTitle}</strong> ({evaluation.roadmap.targetDomain}), reflecting your academic background and math readiness.
            </p>

            {/* Target Entry Tests */}
            <div className="mb-5 p-3.5 rounded-2xl bg-slate-800/70 border border-slate-700/80 text-xs">
              <span className="text-[10px] font-black uppercase tracking-wider text-teal-400 block mb-1.5">
                Target Entry Tests & Screening
              </span>
              <div className="flex flex-wrap gap-2">
                {evaluation.roadmap.entryTests.map((t) => (
                  <span key={t} className="px-2.5 py-1 rounded-lg bg-slate-900/90 border border-slate-600 text-slate-200 font-semibold text-[11px]">
                    {t}
                  </span>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-medium">
              {evaluation.roadmap.phases.map((phase) => (
                <div key={phase.phaseLabel} className="bg-slate-800/80 p-4 rounded-2xl border border-slate-700 flex flex-col justify-between">
                  <div>
                    <span className="text-teal-400 font-black uppercase text-[10px] block mb-1">{phase.phaseLabel}</span>
                    <p className="font-bold text-white text-sm mb-1.5">{phase.title}</p>
                    <p className="text-slate-300 text-[11px] mb-3 leading-relaxed">{phase.focusSummary}</p>
                    <ul className="space-y-1.5 text-[11px] text-slate-200 mb-3">
                      {phase.actionItems.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-1.5">
                          <span className="text-teal-400 font-bold">•</span>
                          <span className="leading-relaxed">{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="pt-2.5 border-t border-slate-700/80 text-[10px] text-indigo-300 font-semibold">
                    Resources: {phase.recommendedResources.join(' • ')}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 7. Privacy & Data Security Notice */}
          <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-2xl p-4 text-xs text-emerald-900 flex items-start gap-3">
            <ShieldCheck size={18} className="text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-extrabold block text-emerald-950">Privacy, Data Protection & Guidance Notice</span>
              <p className="text-emerald-800 text-[11px] mt-0.5 leading-relaxed">
                Your 12 responses are stored privately for your active browser session (and signed-in account metadata only when logged in). Recommendations serve as educational guidance—always confirm official HEC/PEC/PMDC/PBC eligibility criteria and university admission dates directly.
              </p>
            </div>
          </div>

          {/* PDF Status / Error Banner */}
          {pdfError && (
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <AlertCircle size={18} className="text-rose-600 shrink-0" />
                <span>{pdfError}</span>
              </div>
              <button
                type="button"
                onClick={handleDownloadPDF}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-xl font-bold text-xs shrink-0"
              >
                Retry PDF Download
              </button>
            </div>
          )}

          {/* 8. Main Action Buttons Grid (Download Report, Copy AI Prompt, New Test) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button
              type="button"
              onClick={handleDownloadPDF}
              disabled={isGeneratingPDF}
              className="p-4 sm:p-5 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white rounded-2xl shadow-lg shadow-indigo-600/15 font-black text-sm flex items-center justify-center gap-2.5 transition-all border border-indigo-400/20 disabled:opacity-60 cursor-pointer"
            >
              {isGeneratingPDF ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  <span>Preparing Your Report...</span>
                </>
              ) : pdfSuccess ? (
                <>
                  <Check size={18} className="text-emerald-300" />
                  <span>Downloaded! Download Again</span>
                </>
              ) : (
                <>
                  <Download size={18} />
                  <span>1. Download Report (PDF)</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleCopyPrompt}
              className="p-4 sm:p-5 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl shadow-lg font-black text-sm flex items-center justify-center gap-2.5 transition-all border border-slate-700 cursor-pointer"
            >
              {copiedPrompt ? <Check size={18} className="text-emerald-400" /> : <Copy size={18} />}
              <span>{copiedPrompt ? 'Copied AI Prompt!' : '2. Copy AI Prompt'}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowRestartModal(true)}
              className="p-4 sm:p-5 bg-gradient-to-r from-teal-600 to-emerald-600 hover:from-teal-500 hover:to-emerald-500 text-white rounded-2xl shadow-lg shadow-teal-600/15 font-black text-sm flex items-center justify-center gap-2.5 transition-all border border-teal-400/20 cursor-pointer"
            >
              <RotateCcw size={18} />
              <span>3. New Test</span>
            </button>
          </div>

          {/* 9. Continue with AI Career Assistant */}
          {onOpenChatWithPrompt && (
            <div className="bg-gradient-to-r from-teal-500/10 via-indigo-500/10 to-purple-500/10 border border-teal-200 rounded-3xl p-5 sm:p-6 text-center flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="text-left">
                <h4 className="font-black text-slate-900 text-lg flex items-center gap-2">
                  <Brain className="text-teal-600 shrink-0" size={20} /> Continue with AI Career Assistant
                </h4>
                <p className="text-xs text-slate-600 font-medium mt-1">
                  Ask follow-up questions about admissions, {evaluation.roadmap.entryTests[0] || 'entrance tests'}, fee structures, and scholarship options.
                </p>
              </div>

              <button
                type="button"
                onClick={() => onOpenChatWithPrompt(generateAIPrompt())}
                className="w-full md:w-auto shrink-0 px-6 py-3.5 bg-teal-600 hover:bg-teal-500 text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <MessageSquare size={16} /> Continue with AI
              </button>
            </div>
          )}
        </motion.div>
      )}

      {/* Start New Assessment Test Confirmation Modal */}
      <AnimatePresence>
        {showRestartModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="bg-white rounded-3xl p-6 md:p-8 max-w-md w-full shadow-2xl border border-slate-200 text-center relative overflow-hidden"
            >
              <div className="w-14 h-14 mx-auto rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4 border border-indigo-100 shadow-xs">
                <RotateCcw size={26} />
              </div>
              <h3 className="text-xl font-black text-slate-900 font-display mb-2">
                Start New Assessment Test?
              </h3>
              <p className="text-xs text-slate-500 font-medium mb-6 leading-relaxed">
                Starting a new assessment will clear your current answers and let you start a fresh 12-question career evaluation for your profile.
              </p>
              <div className="flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setShowRestartModal(false)}
                  className="w-1/2 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold text-xs transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleStartNewAssessment}
                  className="w-1/2 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-black text-xs shadow-md shadow-indigo-600/20 transition-all flex items-center justify-center gap-1.5"
                >
                  <RotateCcw size={14} /> Yes, Start New
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
