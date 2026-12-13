export interface BlogComment {
  id: string;
  author: string;
  role: string;
  text: string;
  date: string;
}

export interface BlogPost {
  id: string;
  slug?: string;
  previousSlugs?: string[];
  status?: 'published' | 'draft' | 'private';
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

export const PRODUCTION_SITE_URL = 'https://dreampathai.vercel.app';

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

export const BLOG_POSTS: BlogPost[] = [
  {
    id: '5-simple-steps-to-choose-the-right-career',
    slug: '5-simple-steps-to-choose-the-right-career',
    status: 'published',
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
    slug: 'how-to-choose-right-career-in-pakistan',
    status: 'published',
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
    slug: 'nust-fast-mdcat-prep-2026',
    status: 'published',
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
    slug: 'top-10-high-paying-cs-ai-degrees',
    status: 'published',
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
    slug: 'hec-ehsaas-scholarships-guide',
    status: 'published',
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

export function slugifyBlogTitle(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export function isPublishedBlogPost(post: BlogPost): boolean {
  return post.status !== 'draft' && post.status !== 'private';
}

export function getPublishedBlogPosts(posts: BlogPost[] = BLOG_POSTS): BlogPost[] {
  return posts.filter(isPublishedBlogPost);
}

function getBaseSlugForPost(post: BlogPost): string {
  if (post.slug && slugifyBlogTitle(post.slug)) {
    return slugifyBlogTitle(post.slug);
  }
  if (post.id && post.id.includes('-') && /^[a-z0-9-]+$/i.test(post.id)) {
    return slugifyBlogTitle(post.id);
  }
  return slugifyBlogTitle(post.title) || slugifyBlogTitle(post.id) || 'article';
}

export function getBlogPostSlug(post: BlogPost, allPosts: BlogPost[] = BLOG_POSTS): string {
  const baseSlug = getBaseSlugForPost(post);
  const usedSlugs = new Set<string>();

  for (const item of allPosts) {
    const itemBase = getBaseSlugForPost(item);
    let candidate = itemBase;
    let counter = 2;
    while (usedSlugs.has(candidate)) {
      candidate = `${itemBase}-${counter}`;
      counter++;
    }
    usedSlugs.add(candidate);
    if (item === post || item.id === post.id) {
      return candidate;
    }
  }

  return baseSlug;
}

export function resolveBlogPostBySlug(
  rawSlug: string,
  posts: BlogPost[] = BLOG_POSTS
): { post: BlogPost; canonicalSlug: string; redirectedFromOldSlug: boolean } | null {
  if (!rawSlug) return null;
  let decoded = rawSlug;
  try {
    decoded = decodeURIComponent(rawSlug);
  } catch {
    decoded = rawSlug;
  }
  const normalized = slugifyBlogTitle(decoded) || decoded.trim().toLowerCase();
  const published = getPublishedBlogPosts(posts);

  for (const post of published) {
    const canonicalSlug = getBlogPostSlug(post, posts);
    if (
      canonicalSlug === normalized ||
      post.id.toLowerCase() === decoded.trim().toLowerCase()
    ) {
      return { post, canonicalSlug, redirectedFromOldSlug: false };
    }
  }

  for (const post of published) {
    if (post.previousSlugs && post.previousSlugs.length > 0) {
      const matchedOld = post.previousSlugs.some(
        (oldSlug) =>
          slugifyBlogTitle(oldSlug) === normalized ||
          oldSlug.trim().toLowerCase() === decoded.trim().toLowerCase()
      );
      if (matchedOld) {
        const canonicalSlug = getBlogPostSlug(post, posts);
        return { post, canonicalSlug, redirectedFromOldSlug: true };
      }
    }
  }

  return null;
}

export function getArticleRelativePath(post: BlogPost, allPosts: BlogPost[] = BLOG_POSTS): string {
  return `/blog/${getBlogPostSlug(post, allPosts)}`;
}

export function getArticleCanonicalUrl(post: BlogPost, allPosts: BlogPost[] = BLOG_POSTS): string {
  return `${PRODUCTION_SITE_URL}${getArticleRelativePath(post, allPosts)}`;
}

export function getArticleShareUrl(post: BlogPost, allPosts: BlogPost[] = BLOG_POSTS): string {
  const path = getArticleRelativePath(post, allPosts);
  if (typeof window !== 'undefined' && window.location?.origin) {
    return `${window.location.origin}${path}`;
  }
  return `${PRODUCTION_SITE_URL}${path}`;
}

export function getArticleShareMessage(post: BlogPost, shareUrl: string): string {
  return `Read this article on Dreampath AI: ${post.title} ${shareUrl}`;
}
