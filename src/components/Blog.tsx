import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, BookOpen, Clock, ArrowRight, X, Sparkles, Tag, Share2, Bookmark, 
  CheckCircle, GraduationCap, Compass, MessageSquare, Calendar, User, ExternalLink 
} from 'lucide-react';
import { LogoImage } from './LogoImage';

export interface BlogComment {
  id: string;
  author: string;
  role: string;
  text: string;
  date: string;
}

export interface BlogPost {
  id: string;
  title: string;
  category: string;
  readTime: string;
  date: string;
  author: string;
  excerpt: string;
  image: string;
  content: string[];
  keyTakeaways: string[];
  comments?: BlogComment[];
}

export const BLOG_POSTS: BlogPost[] = [
  {
    id: '5-simple-steps-to-choose-the-right-career',
    title: '5 Simple Steps to Choose the Right Career',
    category: 'Career Guidance',
    readTime: '6 min read',
    date: 'August 2026',
    author: 'Dreampath Career Advisory',
    excerpt: 'A simple guide for students after Matric, Intermediate, FSc, O-Level or A-Level to choose the right career step-by-step.',
    image: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=80',
    keyTakeaways: [
      'Know your interests and explore fields like Medical, Technology, Business, Law, and Sciences',
      'Check your budget, family support, and when you can realistically start earning',
      'Think about the daily lifestyle, work environment, and routine you want',
      'Understand study time: Technology & Business take ~4 years, MBBS is a long pathway',
      'Research future opportunities, universities, market demand, and remote work'
    ],
    comments: [
      {
        id: 'c3',
        author: 'Bilal Ahmed',
        role: 'Intermediate Student',
        text: 'Step 4 about study time and roadmap is super helpful. It really puts things into perspective!',
        date: 'August 19, 2026 at 4:20 PM'
      }
    ],
    content: [
      'A simple guide for students after Matric, Intermediate, FSc, O-Level or A-Level in Pakistan.',
      'STEP 1: Know Your Interests\nBefore choosing a degree, ask yourself what subjects you enjoy and what type of daily work excites you most. Dreampath AI helps you explore key areas including Medical & Health, Technology & Engineering, Business & Finance, and Law & Public Policy.',
      'STEP 2: Check Your Budget & Timeline\nBefore committing to a multi-year degree, evaluate tuition fees, family financial support, and when you can realistically enter the job market. Technical and computing degrees offer faster pathways to remote USD earnings.',
      'STEP 3: Think About the Life You Want\nConsider your preferred daily work environment. Do you prefer clinical hospital care, desk-based software development, corporate management, or scientific laboratory research?',
      'STEP 4: Understand Degree Duration\nDifferent career pathways require varying commitments. Technology and business undergraduate degrees typically take 4 years, whereas professional healthcare programs involve extended training pathways.',
      'STEP 5: Research Future Market Scope\nInvestigate HEC-recognized universities, required technical skills, and employment demand in Pakistan and international remote job markets.'
    ]
  },
  {
    id: 'how-to-choose-right-career-in-pakistan',
    title: 'How to Choose the Right Career in Pakistan: A Simple Guide',
    category: 'Career Guidance',
    readTime: '5 min read',
    date: 'August 2026',
    author: 'Dreampath Career Advisory',
    excerpt: 'Choosing a career after intermediate or school is a huge decision. Here is a simple step-by-step guide to help Pakistani students pick the right path without getting confused.',
    image: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80',
    keyTakeaways: [
      'Pick one main domain first before comparing individual degrees',
      'Align your degree path with your personality strengths',
      'Be realistic about your timeline and financial situation',
      'Focus on learning practical, in-demand skills'
    ],
    comments: [
      {
        id: 'c1',
        author: 'Ayesha Malik',
        role: 'FSc Pre-Medical Student',
        text: 'This step-by-step guide is so helpful! Step 1 cleared up my confusion between Pharmacy and AI.',
        date: 'August 11, 2026 at 10:15 AM'
      }
    ],
    content: [
      'Choosing a career after intermediate or school is a very big decision. In Pakistan, students often get confused because they receive conflicting advice from multiple sources.',
      'Step 1: Pick Your Domain First\nThe biggest mistake students make is comparing unrelated fields. Pick one main domain (e.g., IT, Health, Business, or Law) before comparing individual degrees.',
      'Step 2: Understand Your Personality\nMatch your degree path with your natural strengths. Extroverts thrive in business and law, while introverts often excel in software engineering and data analytics.',
      'Step 3: Be Real About Time and Money\nEvaluate whether you can commit to long clinical training pathways or if you need a faster route to financial independence through IT skills.'
    ]
  },
  {
    id: 'nust-fast-mdcat-prep-2026',
    title: 'How to Prepare for NUST NET, FAST, MDCAT & ECAT Entry Tests in 2026',
    category: 'Entry Tests',
    readTime: '6 min read',
    date: 'August 2026',
    author: 'Dreampath Education Team',
    excerpt: 'A comprehensive, step-by-step strategy for Pakistani students preparing for top engineering, medical, and computing entrance exams.',
    image: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?auto=format&fit=crop&w=1200&q=80',
    keyTakeaways: [
      'Focus 70% of study time on provincial textbook MCQs',
      'Practice past papers under strict exam timer conditions',
      'Understand negative marking rules for FAST and NUST tests'
    ],
    content: [
      'Entry tests in Pakistan decide university admissions for over 300,000 students every year. Whether targeting NUST, FAST-NUCES, GIKI, or MDCAT, a structured timeline is essential.',
      '1. Master Textbook Fundamentals: Board textbook lines are the source of over 80% of entry test MCQs.',
      '2. Time Management & Speed Drills: NUST NET gives 180 minutes for 200 MCQs. Train your mental math calculations.',
      '3. Negative Marking Awareness: FAST deducts marks for incorrect answers. Avoid blind guessing.'
    ]
  },
  {
    id: 'top-10-high-paying-cs-ai-degrees',
    title: 'Top 10 High-Paying Computer Science & AI Degrees in Pakistan for 2026',
    category: 'Computer Science',
    readTime: '8 min read',
    date: 'July 2026',
    author: 'Tech Career Desk',
    excerpt: 'Detailed comparison of BS Computer Science, Software Engineering, Artificial Intelligence, Cybersecurity, and Data Science scope and salary expectations.',
    image: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=1200&q=80',
    keyTakeaways: [
      'BS CS offers the broadest versatility across global tech markets',
      'AI & Data Science graduates are seeing 35% higher starting salaries',
      'Hands-on portfolio projects matter more than GPA'
    ],
    content: [
      'The Pakistani IT sector exported over $3 Billion in services. Selecting the right computing degree sets the trajectory for your software engineering career.',
      '1. BS Computer Science: The gold standard for theoretical foundations and algorithms.',
      '2. BS Software Engineering: Focuses on software development lifecycles and architecture.',
      '3. BS Artificial Intelligence & Data Science: Specializes in Machine Learning and MLOps.'
    ]
  },
  {
    id: 'hec-ehsaas-scholarships-guide',
    title: 'Complete Guide to HEC, Ehsaas & PEEF Scholarships in Pakistan',
    category: 'Scholarships',
    readTime: '7 min read',
    date: 'August 2026',
    author: 'Financial Aid Advisory',
    excerpt: 'Learn how to secure fully-funded undergraduate scholarships, tuition fee waivers, and monthly stipends at public and private Pakistani universities.',
    image: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1200&q=80',
    keyTakeaways: [
      'Ehsaas Scholarship covers 100% tuition + monthly stipend',
      'PEEF offers need-plus-merit aid across provinces',
      'Apply early before admission deadlines close'
    ],
    content: [
      'Financial constraints should never stop a talented student from pursuing higher education in Pakistan.',
      '1. HEC Need-Based Scholarships: Available at 60+ public universities, covering full tuition.',
      '2. PEEF Programs: Special quotas for deserving students across all regions.'
    ]
  }
];

export const BLOG_CATEGORIES = [
  'All',
  'Career Guidance',
  'Computer Science',
  'Engineering',
  'Medical',
  'Business',
  'Scholarships',
  'Universities',
  'Entry Tests',
  'Study Abroad',
  'Skills & Freelancing'
];

interface BlogProps {
  onOpenAssessment: () => void;
  onBookAppointment: () => void;
  onNavigate?: (screen: any) => void;
}

export default function Blog({ onOpenAssessment, onBookAppointment, onNavigate }: BlogProps) {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [activePost, setActivePost] = useState<BlogPost | null>(null);
  
  const [commentsMap, setCommentsMap] = useState<Record<string, BlogComment[]>>(() => {
    const initial: Record<string, BlogComment[]> = {};
    BLOG_POSTS.forEach(p => {
      if (p.comments) {
        initial[p.id] = [...p.comments];
      }
    });
    return initial;
  });

  const [commentName, setCommentName] = useState('');
  const [commentText, setCommentText] = useState('');
  const [commentSubmitted, setCommentSubmitted] = useState(false);

  // Scroll to top when activePost changes
  useEffect(() => {
    if (activePost) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [activePost]);

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePost || !commentText.trim()) return;

    const newComment: BlogComment = {
      id: Date.now().toString(),
      author: commentName.trim() || 'Guest Student',
      role: 'Community Reader',
      text: commentText.trim(),
      date: 'Just now'
    };

    setCommentsMap(prev => ({
      ...prev,
      [activePost.id]: [...(prev[activePost.id] || []), newComment]
    }));

    setCommentName('');
    setCommentText('');
    setCommentSubmitted(true);
    setTimeout(() => setCommentSubmitted(false), 4000);
  };

  const filteredPosts = BLOG_POSTS.filter(post => {
    const matchesCategory = selectedCategory === 'All' || post.category === selectedCategory;
    const matchesSearch = searchQuery === '' || 
      post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.excerpt.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // If an article is active, render the professional 2-column Desktop & 1-column Mobile Layout
  if (activePost) {
    const relatedPosts = BLOG_POSTS.filter(p => p.id !== activePost.id).slice(0, 3);
    const commentsList = commentsMap[activePost.id] || [];

    return (
      <div className="min-h-screen bg-slate-50 font-sans pb-32"> {/* ~120px bottom padding so floating buttons don't cover content */}
        {/* Article Hero Banner with Dark Gradient Overlay for White Text Readability */}
        <div className="relative bg-slate-900 text-white py-20 px-6 overflow-hidden border-b border-slate-800">
          <div className="absolute inset-0 z-0">
            <img 
              src={activePost.image} 
              alt={activePost.title} 
              className="w-full h-full object-cover opacity-35"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/80 to-slate-950/40" />
          </div>

          <div className="max-w-7xl mx-auto relative z-10 space-y-4">
            <div className="flex items-center gap-3">
              <button 
                onClick={() => setActivePost(null)}
                className="px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
              >
                ← Back to All Articles
              </button>
              <span className="px-3 py-1 rounded-full bg-teal-400/20 text-teal-300 text-xs font-black uppercase tracking-wider">
                {activePost.category}
              </span>
            </div>

            <h1 className="text-2xl sm:text-4xl md:text-5xl font-black font-display tracking-tight text-white max-w-4xl leading-tight">
              {activePost.title}
            </h1>

            <div className="flex flex-wrap items-center gap-4 text-slate-300 text-xs sm:text-sm font-semibold pt-2">
              <span className="flex items-center gap-1.5"><User size={15} className="text-teal-400" /> {activePost.author}</span>
              <span>•</span>
              <span className="flex items-center gap-1.5"><Calendar size={15} className="text-indigo-400" /> {activePost.date}</span>
              <span>•</span>
              <span className="flex items-center gap-1.5"><Clock size={15} className="text-purple-400" /> {activePost.readTime}</span>
            </div>
          </div>
        </div>

        {/* Main Content & Sidebar Grid Container */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* LEFT COLUMN: Main Article (Max-width ~760-800px, font 16px+ mobile, line-height 1.7) */}
            <article className="lg:col-span-8 bg-white rounded-3xl border border-slate-200 shadow-xl p-6 sm:p-10 space-y-8">
              
              {/* Key Takeaways Box */}
              <div className="bg-indigo-50/90 border border-indigo-200 rounded-2xl p-6 space-y-3">
                <h3 className="text-xs sm:text-sm font-black uppercase tracking-wider text-indigo-950 flex items-center gap-2">
                  <Sparkles size={18} className="text-indigo-600" />
                  <span>Key Takeaways for Students</span>
                </h3>
                <ul className="space-y-2.5">
                  {activePost.keyTakeaways.map((takeaway, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-indigo-900 font-medium leading-relaxed">
                      <CheckCircle size={16} className="text-indigo-600 shrink-0 mt-0.5" />
                      <span>{takeaway}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Visual Roadmap for 5 Simple Steps */}
              {activePost.id === '5-simple-steps-to-choose-the-right-career' && (
                <div className="bg-slate-900 text-white p-6 sm:p-8 rounded-3xl shadow-lg border border-slate-800">
                  <h4 className="text-xs font-black uppercase tracking-widest text-teal-400 mb-6 text-center font-display">
                    🧭 Clean Visual Career Decision Roadmap
                  </h4>
                  <div className="flex flex-col items-center max-w-sm mx-auto space-y-2.5">
                    {[
                      { title: 'Interests', desc: 'Know what you enjoy' },
                      { title: 'Budget', desc: 'Check family support & costs' },
                      { title: 'Lifestyle', desc: 'Think about daily life' },
                      { title: 'Study Time', desc: 'Check degree duration' },
                      { title: 'Future Opportunities', desc: 'Research market demand' },
                      { title: 'Make Your Decision', desc: 'Choose with confidence' }
                    ].map((step, idx, arr) => (
                      <React.Fragment key={step.title}>
                        <div className="w-full bg-slate-800/90 border border-slate-700 px-4 py-3.5 rounded-2xl text-center shadow-sm">
                          <span className="text-[10px] font-extrabold uppercase tracking-widest text-teal-300 block mb-0.5">Step {idx + 1}</span>
                          <h5 className="font-bold text-sm text-white">{step.title}</h5>
                          <p className="text-[11px] text-slate-400 font-medium">{step.desc}</p>
                        </div>
                        {idx < arr.length - 1 && (
                          <div className="text-teal-400 font-bold text-sm my-0.5">↓</div>
                        )}
                      </React.Fragment>
                    ))}
                  </div>
                </div>
              )}

              {/* Article Body Content (16px+ body text, line-height 1.7) */}
              <div className="space-y-6 text-slate-700 text-base leading-[1.7] font-normal">
                {activePost.content.map((paragraph, idx) => (
                  <p key={idx} className="whitespace-pre-line">
                    {paragraph}
                  </p>
                ))}
              </div>

              {/* You May Also Like Section */}
              <div className="pt-10 border-t border-slate-200 space-y-4">
                <h3 className="text-lg font-black text-slate-900 font-display">You May Also Like</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {relatedPosts.map((rel) => (
                    <div 
                      key={rel.id}
                      onClick={() => setActivePost(rel)}
                      className="bg-slate-50 hover:bg-indigo-50/50 p-4 rounded-2xl border border-slate-200 transition-all cursor-pointer group flex flex-col justify-between"
                    >
                      <div className="space-y-2">
                        <span className="text-[10px] font-extrabold uppercase text-indigo-600 block">{rel.category}</span>
                        <h4 className="font-extrabold text-xs text-slate-900 group-hover:text-indigo-600 line-clamp-2 leading-snug">
                          {rel.title}
                        </h4>
                      </div>
                      <span className="text-[11px] text-slate-400 font-semibold mt-3 block">{rel.readTime}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Reader Comments Section */}
              <div className="pt-10 border-t border-slate-200 space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-black text-slate-900 font-display">
                    Community Discussion ({commentsList.length})
                  </h3>
                </div>

                <div className="space-y-3">
                  {commentsList.length === 0 ? (
                    <p className="text-xs text-slate-400 italic bg-slate-50 p-4 rounded-xl">
                      No comments yet. Be the first to share your thoughts on this article!
                    </p>
                  ) : (
                    commentsList.map((comm) => (
                      <div key={comm.id} className="bg-slate-50 border border-slate-200 p-4 rounded-2xl space-y-1">
                        <div className="flex justify-between items-center text-xs">
                          <span className="font-bold text-slate-900">{comm.author} <span className="text-slate-400 font-normal">({comm.role})</span></span>
                          <span className="text-slate-400 font-mono text-[10px]">{comm.date}</span>
                        </div>
                        <p className="text-xs text-slate-700 leading-relaxed">{comm.text}</p>
                      </div>
                    ))
                  )}
                </div>

                <form onSubmit={handleAddComment} className="bg-indigo-50/60 border border-indigo-100 rounded-2xl p-5 space-y-3">
                  <h4 className="font-black text-xs text-indigo-950 uppercase tracking-wider">Leave a Comment</h4>
                  {commentSubmitted && (
                    <div className="p-2.5 bg-emerald-100 text-emerald-800 rounded-xl text-xs font-bold">
                      ✓ Comment posted successfully!
                    </div>
                  )}
                  <input
                    type="text"
                    required
                    placeholder="Your Name (e.g. Zainab Fatima)"
                    value={commentName}
                    onChange={(e) => setCommentName(e.target.value)}
                    className="w-full p-3 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-800"
                  />
                  <textarea
                    rows={3}
                    required
                    placeholder="Share your thoughts or questions about this article..."
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    className="w-full p-3 bg-white border border-slate-200 rounded-xl text-xs font-medium text-slate-800"
                  />
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs uppercase tracking-wider rounded-xl transition-all cursor-pointer shadow-sm"
                  >
                    Post Comment
                  </button>
                </form>
              </div>

            </article>

            {/* RIGHT COLUMN: Dreampath AI Sticky Sidebar (5 Required Services) */}
            <aside className="lg:col-span-4 space-y-6 lg:sticky lg:top-24">
              
              {/* Service 1: Free Career Self-Assessment */}
              <div className="bg-white rounded-3xl border border-slate-200 shadow-lg p-6 space-y-3 relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/10 rounded-full blur-xl group-hover:scale-125 transition-transform" />
                <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
                  <GraduationCap size={20} />
                </div>
                <h3 className="font-black text-base text-slate-900 font-display">Free Career Self-Assessment</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Discover your interests, strengths, suitable degrees, and career pathways.
                </p>
                <button
                  onClick={onOpenAssessment}
                  className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Take Free Assessment</span>
                  <ArrowRight size={14} />
                </button>
              </div>

              {/* Service 2: Career Roadmaps */}
              <div className="bg-white rounded-3xl border border-slate-200 shadow-lg p-6 space-y-3 relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-24 h-24 bg-teal-500/10 rounded-full blur-xl group-hover:scale-125 transition-transform" />
                <div className="w-10 h-10 rounded-2xl bg-teal-50 text-teal-600 flex items-center justify-center font-bold">
                  <Compass size={20} />
                </div>
                <h3 className="font-black text-base text-slate-900 font-display">Career Roadmaps</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Explore degree roadmaps, required skills, and career opportunities.
                </p>
                <button
                  onClick={() => onNavigate && onNavigate('bridge')}
                  className="w-full py-3 bg-teal-600 hover:bg-teal-700 text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Explore Career Roadmaps</span>
                  <ArrowRight size={14} />
                </button>
              </div>

              {/* Service 3: 1-to-1 Career Counseling */}
              <div className="bg-white rounded-3xl border border-slate-200 shadow-lg p-6 space-y-3 relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/10 rounded-full blur-xl group-hover:scale-125 transition-transform" />
                <div className="w-10 h-10 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
                  <Calendar size={20} />
                </div>
                <h3 className="font-black text-base text-slate-900 font-display">1-to-1 Career Counseling</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Get personalized guidance about degrees, admissions, universities, and career planning.
                </p>
                <button
                  onClick={onBookAppointment}
                  className="w-full py-3 bg-purple-600 hover:bg-purple-700 text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Explore Counseling</span>
                  <ArrowRight size={14} />
                </button>
              </div>

              {/* Service 4: AI Career Assistant */}
              <div className="bg-white rounded-3xl border border-slate-200 shadow-lg p-6 space-y-3 relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/10 rounded-full blur-xl group-hover:scale-125 transition-transform" />
                <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                  <MessageSquare size={20} />
                </div>
                <h3 className="font-black text-base text-slate-900 font-display">AI Career Assistant</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Ask questions and receive AI-powered career guidance.
                </p>
                <button
                  onClick={() => onNavigate && onNavigate('chatbot')}
                  className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Talk to AI Assistant</span>
                  <ArrowRight size={14} />
                </button>
              </div>

              {/* Service 5: Related Blog Articles */}
              <div className="bg-white rounded-3xl border border-slate-200 shadow-lg p-6 space-y-4">
                <h3 className="font-black text-sm uppercase tracking-wider text-slate-900 font-display">Related Blog Articles</h3>
                <div className="space-y-3">
                  {BLOG_POSTS.filter(p => p.id !== activePost.id).slice(0, 3).map((post) => (
                    <div
                      key={post.id}
                      onClick={() => setActivePost(post)}
                      className="p-3 rounded-2xl bg-slate-50 hover:bg-indigo-50/50 border border-slate-200 transition-all cursor-pointer group flex items-center gap-3"
                    >
                      <img src={post.image} alt={post.title} className="w-12 h-12 rounded-xl object-cover shrink-0" />
                      <div className="min-w-0">
                        <h4 className="font-bold text-xs text-slate-900 group-hover:text-indigo-600 line-clamp-2 leading-snug">
                          {post.title}
                        </h4>
                        <span className="text-[10px] text-slate-400 mt-0.5 block">{post.readTime}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </aside>

          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen py-10 px-4 md:px-8 max-w-7xl mx-auto font-sans">
      {/* Hero Section */}
      <div className="text-center max-w-3xl mx-auto mb-12">
        <div className="flex justify-center mb-4">
          <LogoImage className="h-16 md:h-20 w-auto object-contain" />
        </div>
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-50 border border-indigo-200/60 text-indigo-700 font-extrabold text-xs uppercase tracking-widest mb-4 shadow-xs"
        >
          <BookOpen size={14} className="text-indigo-600" />
          <span>Dreampath AI Knowledge Hub</span>
        </motion.div>
        
        <h1 className="text-3xl md:text-5xl font-black text-slate-900 tracking-tight font-display mb-4">
          Dreampath AI <span className="bg-gradient-to-r from-indigo-600 via-blue-600 to-teal-600 bg-clip-text text-transparent">Career & Education Blog</span>
        </h1>
        
        <p className="text-slate-600 text-sm md:text-base font-medium leading-relaxed">
          Practical guidance about degrees, universities, scholarships, entry tests, careers, technology, and studying in Pakistan and abroad.
        </p>
      </div>

      {/* Search & Filter Controls */}
      <div className="bg-white p-4 md:p-6 rounded-3xl border border-slate-200/80 shadow-md mb-10">
        <div className="flex flex-col md:flex-row items-center gap-4 mb-6">
          <div className="relative w-full">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="text"
              placeholder="Search articles, entry tests, scholarships, CS degrees..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X size={16} />
              </button>
            )}
          </div>
        </div>

        {/* Categories Horizontal Scroll */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {BLOG_CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-slate-900 text-white shadow-md'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Articles Grid */}
      {filteredPosts.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-3xl border border-dashed border-slate-300 p-8">
          <BookOpen className="mx-auto text-slate-300 mb-3" size={48} />
          <h3 className="text-lg font-bold text-slate-700">No articles found</h3>
          <p className="text-xs text-slate-500 mt-1">Try resetting your search query or choosing another category filter.</p>
          <button
            onClick={() => { setSelectedCategory('All'); setSearchQuery(''); }}
            className="mt-4 px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition-all cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
          {filteredPosts.map((post) => (
            <motion.div
              key={post.id}
              whileHover={{ y: -4 }}
              className="bg-white rounded-3xl border border-slate-200/80 overflow-hidden shadow-sm hover:shadow-xl transition-all flex flex-col group"
            >
              <div className="relative h-48 overflow-hidden bg-slate-100">
                <img
                  src={post.image}
                  alt={post.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <span className="absolute top-3 left-3 px-3 py-1 bg-slate-950/80 backdrop-blur-md text-white text-[10px] uppercase tracking-wider font-extrabold rounded-lg">
                  {post.category}
                </span>
              </div>

              <div className="p-6 flex flex-col flex-grow">
                <div className="flex items-center gap-3 text-slate-400 text-xs font-semibold mb-2">
                  <span className="flex items-center gap-1">
                    <Clock size={12} />
                    {post.readTime}
                  </span>
                  <span>•</span>
                  <span>{post.date}</span>
                </div>

                <h3 className="text-lg font-extrabold text-slate-900 leading-snug mb-2 group-hover:text-indigo-600 transition-colors">
                  {post.title}
                </h3>

                <p className="text-slate-600 text-xs line-clamp-3 leading-relaxed mb-6">
                  {post.excerpt}
                </p>

                <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[11px] font-bold text-slate-500">{post.author}</span>
                  <button
                    onClick={() => setActivePost(post)}
                    className="px-4 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-600 text-indigo-700 hover:text-white font-extrabold text-xs transition-all flex items-center gap-1 cursor-pointer"
                  >
                    <span>Read Article</span>
                    <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* CTA Box inside Blog */}
      <div className="mt-16 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-8 md:p-12 text-white text-center md:text-left flex flex-col md:flex-row justify-between items-center gap-6 shadow-2xl relative overflow-hidden border border-indigo-500/20">
        <div className="relative z-10 max-w-2xl">
          <span className="px-3 py-1 rounded-full bg-teal-400/20 text-teal-300 text-xs font-black uppercase tracking-widest inline-block mb-3">
            Free Career Guidance
          </span>
          <h2 className="text-2xl md:text-3xl font-black font-display tracking-tight text-white mb-2">
            Ready to find your ideal career degree?
          </h2>
          <p className="text-slate-300 text-xs md:text-sm leading-relaxed">
            Take our free 12-question self-assessment test to receive a personalized report matching your academic marks and career goals in Pakistan.
          </p>
        </div>

        <div className="relative z-10 flex flex-col sm:flex-row items-center gap-3 shrink-0">
          <button
            onClick={onOpenAssessment}
            className="w-full sm:w-auto px-6 py-3.5 bg-gradient-to-r from-teal-400 to-emerald-400 hover:from-teal-300 hover:to-emerald-300 text-slate-950 font-black text-xs uppercase tracking-wider rounded-2xl shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>🎯 Start Free Assessment</span>
            <ArrowRight size={16} />
          </button>
          <button
            onClick={onBookAppointment}
            className="w-full sm:w-auto px-6 py-3.5 bg-white/10 hover:bg-white/20 text-white border border-white/20 font-extrabold text-xs uppercase tracking-wider rounded-2xl transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>📅 1-to-1 Career Counseling</span>
          </button>
        </div>
      </div>
    </div>
  );
}
