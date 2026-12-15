import React from 'react';
import { motion } from 'framer-motion';
import { 
  ShieldCheck, FileText, HelpCircle, Mail, MapPin, User, Compass, 
  ArrowLeft, CheckCircle2, Lock, AlertTriangle, Building2, Globe
} from 'lucide-react';
import { SOCIAL_MEDIA_LINKS, SocialIconsBar } from './SocialLinks';
import { LogoImage } from './LogoImage';

interface InfoPagesProps {
  page: 'about' | 'privacy' | 'terms' | 'disclaimer' | 'contact' | 'founder';
  onNavigate: (screen: any) => void;
  onOpenAssessment: () => void;
}

export default function InfoPages({ page, onNavigate, onOpenAssessment }: InfoPagesProps) {
  const renderContent = () => {
    switch (page) {
      case 'about':
        return (
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 font-extrabold text-xs uppercase tracking-wider">
              <span>About Dreampath AI</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-black text-slate-900 font-display tracking-tight">
              Empowering Pakistani Students with Intelligent Career Guidance
            </h1>
            <p className="text-slate-600 text-sm leading-relaxed font-medium">
              Dreampath AI is Pakistan's premier AI-powered career guidance platform. Founded by <strong className="text-slate-900">Muhammad Khan Khuharo</strong>, our mission is to help matric, FSc, ICS, A-Level, and university students make informed, structured educational and career decisions.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-4">
              <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-5 space-y-2">
                <h3 className="font-extrabold text-slate-900 text-base flex items-center gap-2">
                  <Compass className="text-indigo-600" size={20} /> Self-Assessment & Pathfinding
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Our interactive 12-question career self-assessment matches students with tailored degree pathways based on academic background, interests, budget, and career goals.
                </p>
              </div>

              <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-5 space-y-2">
                <h3 className="font-extrabold text-slate-900 text-base flex items-center gap-2">
                  <Globe className="text-teal-600" size={20} /> Comprehensive Degree Roadmaps
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Explore structured 4-year roadmaps across Technology, Engineering, Medicine, Business, Law, and Arts, complete with university guides and admission criteria.
                </p>
              </div>

              <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-5 space-y-2">
                <h3 className="font-extrabold text-slate-900 text-base flex items-center gap-2">
                  <Building2 className="text-blue-600" size={20} /> University & Merit Insights
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Discover top public and private universities in Pakistan (NUST, FAST, LUMS, GIKI, COMSATS, Aga Khan, etc.) and understand entry test preparation.
                </p>
              </div>

              <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-5 space-y-2">
                <h3 className="font-extrabold text-slate-900 text-base flex items-center gap-2">
                  <User className="text-purple-600" size={20} /> 1-to-1 Expert Counseling
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Connect directly with professional career advisors for personalized counseling sessions to resolve complex admission and subject choice dilemmas.
                </p>
              </div>
            </div>
          </div>
        );

      case 'privacy':
        return (
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 font-extrabold text-xs uppercase tracking-wider">
              <span>Privacy Policy</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-black text-slate-900 font-display tracking-tight">
              Privacy & Data Protection Policy
            </h1>
            <p className="text-slate-600 text-sm leading-relaxed font-medium">
              At Dreampath AI, we respect your privacy and are committed to protecting any personal information you share with us. This policy outlines how we collect, use, and secure your data.
            </p>

            <div className="space-y-4 text-xs md:text-sm text-slate-600 leading-relaxed">
              <h3 className="font-extrabold text-slate-900 text-base pt-2">1. Information We Collect</h3>
              <p>
                We may collect account details (name, email), self-assessment answers and generated reports, counseling application details, payment transaction IDs (for verification), and basic technical analytics to ensure platform stability.
              </p>

              <h3 className="font-extrabold text-slate-900 text-base pt-2">2. How We Use Your Information</h3>
              <p>
                Your data is used solely to generate your personalized career recommendations, process your counseling applications, maintain your secure account session, and improve our career guidance algorithms.
              </p>

              <h3 className="font-extrabold text-slate-900 text-base pt-2">3. Data Security & Storage</h3>
              <p>
                Assessment and account records are securely stored using industry-standard cloud infrastructure (Firebase Firestore). We never sell, trade, or rent your personal information to third parties.
              </p>

              <h3 className="font-extrabold text-slate-900 text-base pt-2">4. User Rights & Data Deletion</h3>
              <p>
                You have the right to access, update, or request the deletion of your personal assessment and account data at any time by contacting our support team or initiating a new assessment session.
              </p>
            </div>
          </div>
        );

      case 'terms':
        return (
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-50 border border-amber-200 text-amber-800 font-extrabold text-xs uppercase tracking-wider">
              <span>Terms & Conditions</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-black text-slate-900 font-display tracking-tight">
              Website Terms of Use
            </h1>
            <p className="text-slate-600 text-sm leading-relaxed font-medium">
              By accessing and using Dreampath AI, you agree to comply with and be bound by the following terms and conditions. Please read them carefully.
            </p>

            <div className="space-y-4 text-xs md:text-sm text-slate-600 leading-relaxed">
              <h3 className="font-extrabold text-slate-900 text-base pt-2">1. Use of Educational Services</h3>
              <p>
                Dreampath AI provides educational guidance, career roadmaps, and self-assessment tools for informational and developmental purposes. All users are expected to use the platform respectfully and lawfully.
              </p>

              <h3 className="font-extrabold text-slate-900 text-base pt-2">2. Account Security</h3>
              <p>
                If you create an account, you are responsible for maintaining the confidentiality of your login credentials and for all activities that occur under your account.
              </p>

              <h3 className="font-extrabold text-slate-900 text-base pt-2">3. AI-Generated & Algorithmic Content</h3>
              <p>
                Our AI chatbot mentor and assessment recommendation algorithms provide supportive career insights. Users should verify official university merit criteria, admission dates, and fee schedules directly with official university portals.
              </p>

              <h3 className="font-extrabold text-slate-900 text-base pt-2">4. Limitation of Liability</h3>
              <p>
                Dreampath AI and its founders shall not be held liable for any direct or indirect decisions made regarding university admissions, career choices, or employment outcomes based on platform recommendations.
              </p>
            </div>
          </div>
        );

      case 'disclaimer':
        return (
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-50 border border-rose-200 text-rose-700 font-extrabold text-xs uppercase tracking-wider">
              <span>Educational Disclaimer</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-black text-slate-900 font-display tracking-tight">
              Educational & Career Disclaimer
            </h1>
            <p className="text-slate-600 text-sm leading-relaxed font-medium">
              Important notices regarding the scope, limitations, and verification of information provided on Dreampath AI.
            </p>

            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5 space-y-3 text-xs md:text-sm text-amber-900 font-medium">
              <div className="flex items-start gap-2.5">
                <AlertTriangle size={18} className="text-amber-600 shrink-0 mt-0.5" />
                <p>
                  Dreampath AI is an independent educational initiative. We are not an official representative or admissions office of any university or government institution unless explicitly stated.
                </p>
              </div>
              <div className="flex items-start gap-2.5">
                <AlertTriangle size={18} className="text-amber-600 shrink-0 mt-0.5" />
                <p>
                  Assessment recommendations and AI-generated responses are advisory guidelines based on user input. Admission policies, eligibility criteria, test dates, and fee structures change frequently and must be verified with official institutional authorities.
                </p>
              </div>
            </div>
          </div>
        );

      case 'contact':
        return (
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 font-extrabold text-xs uppercase tracking-wider">
              <span>Contact Us</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-black text-slate-900 font-display tracking-tight">
              Get in Touch with Dreampath AI
            </h1>
            <p className="text-slate-600 text-sm leading-relaxed font-medium">
              Have questions about university admissions, career counseling, or technical support? Reach out to us through our official channels.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-4">
              <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-6 space-y-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold">
                  <Mail size={20} />
                </div>
                <h3 className="font-extrabold text-slate-900 text-base">Official Support Email</h3>
                <p className="text-xs text-slate-600">For inquiries, feedback, and counseling support:</p>
                <a href="mailto:dreampathai.official@gmail.com" className="inline-block text-xs font-bold text-indigo-600 hover:underline">
                  dreampathai.official@gmail.com
                </a>
              </div>

              <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-6 space-y-3">
                <div className="w-10 h-10 rounded-xl bg-teal-100 text-teal-600 flex items-center justify-center font-bold">
                  <Globe size={20} />
                </div>
                <h3 className="font-extrabold text-slate-900 text-base">Community Channels</h3>
                <p className="text-xs text-slate-600">Join our official WhatsApp and social communities:</p>
                <div className="pt-1">
                  <SocialIconsBar />
                </div>
              </div>
            </div>
          </div>
        );

      case 'founder':
        return (
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-50 border border-purple-200 text-purple-700 font-extrabold text-xs uppercase tracking-wider">
              <span>Founder Information</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-black text-slate-900 font-display tracking-tight">
              Meet the Founder
            </h1>
            <p className="text-slate-600 text-sm leading-relaxed font-medium">
              The vision and dedication behind Dreampath AI.
            </p>

            <div className="bg-slate-900 text-white rounded-3xl p-8 md:p-10 relative overflow-hidden shadow-xl border border-slate-800">
              <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-bl from-indigo-500/20 to-transparent rounded-full blur-3xl pointer-events-none" />
              <div className="relative z-10 space-y-4 max-w-2xl">
                <div className="inline-block p-3 rounded-2xl bg-indigo-600/30 border border-indigo-500/40 text-indigo-300">
                  <LogoImage className="h-14 w-auto object-contain brightness-110" />
                </div>
                <h3 className="text-2xl md:text-3xl font-black font-display text-white">
                  Muhammad Khan Khuharo
                </h3>
                <p className="text-teal-400 font-bold text-xs uppercase tracking-wider">
                  Founder & Platform Architect — Dreampath AI
                </p>
                <p className="text-slate-300 text-xs md:text-sm leading-relaxed font-medium">
                  Dreampath AI was created as a dedicated educational and career-guidance initiative for students across Pakistan. Recognizing the challenges students face when transitioning from school to university, Muhammad Khan Khuharo built Dreampath AI to democratize access to high-quality degree roadmaps, intelligent self-assessments, and transparent university counseling.
                </p>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 md:px-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <button
          onClick={() => onNavigate('landing')}
          className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-indigo-600 transition-colors cursor-pointer bg-white px-4 py-2 rounded-xl border border-slate-200 shadow-xs"
        >
          <ArrowLeft size={16} /> Back to Home
        </button>

        <div className="bg-white border border-slate-200/80 rounded-3xl p-6 md:p-12 shadow-sm">
          {renderContent()}
        </div>
      </div>
    </div>
  );
}
