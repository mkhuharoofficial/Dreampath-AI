import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  Search, BookOpen, Clock, ArrowRight, X, Sparkles, Share2,
  CheckCircle, GraduationCap, Compass, MessageSquare, Calendar, User,
  Copy, Check, Link2, AlertCircle
} from 'lucide-react';
import { LogoImage } from './LogoImage';
import {
  BLOG_POSTS,
  BLOG_CATEGORIES,
  BlogPost,
  BlogComment,
  PRODUCTION_SITE_URL,
  getPublishedBlogPosts,
  isPublishedBlogPost,
  getBlogPostSlug,
  resolveBlogPostBySlug,
  getArticleRelativePath,
  getArticleCanonicalUrl,
  getArticleShareUrl,
  getArticleShareMessage
} from '../blogData';

export { BLOG_POSTS, BLOG_CATEGORIES };
export type { BlogPost, BlogComment };

interface BlogProps {
  onOpenAssessment: () => void;
  onBookAppointment: () => void;
  onNavigate?: (screen: any) => void;
  activeSlug?: string | null;
  onSelectSlug?: (slug: string | null) => void;
}

function upsertMetaTag(attrName: 'name' | 'property', attrValue: string, content: string) {
  if (typeof document === 'undefined') return;
  let meta = document.head.querySelector(`meta[${attrName}="${attrValue}"]`) as HTMLMetaElement | null;
  if (!meta) {
    meta = document.createElement('meta');
    meta.setAttribute(attrName, attrValue);
    document.head.appendChild(meta);
  }
  meta.setAttribute('content', content);
}

function upsertCanonicalLink(href: string) {
  if (typeof document === 'undefined') return;
  let link = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

function upsertArticleJsonLd(post: BlogPost | null) {
  if (typeof document === 'undefined') return;
  const existing = document.getElementById('dreampath-article-jsonld');
  if (!post) {
    if (existing) existing.remove();
    return;
  }

  const canonicalUrl = getArticleCanonicalUrl(post, BLOG_POSTS);
  const imageUrl = post.image?.startsWith('http')
    ? post.image
    : `${PRODUCTION_SITE_URL}${post.image?.startsWith('/') ? post.image : `/${post.image || 'logo.png'}`}`;

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.excerpt || post.title,
    image: [imageUrl],
    author: {
      '@type': 'Organization',
      name: post.author || 'Dreampath AI'
    },
    publisher: {
      '@type': 'Organization',
      name: 'Dreampath AI',
      logo: {
        '@type': 'ImageObject',
        url: `${PRODUCTION_SITE_URL}/logo.png`
      }
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': canonicalUrl
    }
  };

  let script = existing as HTMLScriptElement | null;
  if (!script) {
    script = document.createElement('script');
    script.id = 'dreampath-article-jsonld';
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(schema);
}

export default function Blog({
  onOpenAssessment,
  onBookAppointment,
  onNavigate,
  activeSlug,
  onSelectSlug
}: BlogProps) {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [internalPostSlug, setInternalPostSlug] = useState<string | null>(null);
  const [isShareMenuOpen, setIsShareMenuOpen] = useState(false);
  const [copiedArticleLink, setCopiedArticleLink] = useState(false);
  const [dismissedNotFound, setDismissedNotFound] = useState(false);
  const shareMenuRef = useRef<HTMLDivElement>(null);

  const publishedPosts = useMemo(() => getPublishedBlogPosts(BLOG_POSTS), []);

  const currentSlug = activeSlug !== undefined ? activeSlug : internalPostSlug;
  const resolvedResult = useMemo(
    () => (currentSlug ? resolveBlogPostBySlug(currentSlug, BLOG_POSTS) : null),
    [currentSlug]
  );
  const activePost = resolvedResult?.post ?? null;
  const isUnknownSlug = Boolean(currentSlug && !resolvedResult && !dismissedNotFound);

  const [commentsMap, setCommentsMap] = useState<Record<string, BlogComment[]>>(() => {
    const initial: Record<string, BlogComment[]> = {};
    BLOG_POSTS.forEach((p) => {
      if (p.comments) {
        initial[p.id] = [...p.comments];
      }
    });
    return initial;
  });

  const [commentName, setCommentName] = useState('');
  const [commentText, setCommentText] = useState('');
  const [commentSubmitted, setCommentSubmitted] = useState(false);

  useEffect(() => {
    setDismissedNotFound(false);
    setIsShareMenuOpen(false);
    setCopiedArticleLink(false);
  }, [currentSlug]);

  // Scroll to top when activePost changes
  useEffect(() => {
    if (activePost) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [activePost]);

  // Close share menu on outside click or Escape key
  useEffect(() => {
    if (!isShareMenuOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      if (shareMenuRef.current && !shareMenuRef.current.contains(event.target as Node)) {
        setIsShareMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsShareMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isShareMenuOpen]);

  // Dynamic Document Title, Open Graph, Twitter Card & Canonical SEO metadata
  useEffect(() => {
    if (activePost && isPublishedBlogPost(activePost)) {
      const canonicalUrl = getArticleCanonicalUrl(activePost, BLOG_POSTS);
      const description = activePost.excerpt || activePost.title;
      const imageUrl = activePost.image?.startsWith('http')
        ? activePost.image
        : `${PRODUCTION_SITE_URL}${activePost.image?.startsWith('/') ? activePost.image : `/${activePost.image || 'logo.png'}`}`;

      document.title = `${activePost.title} | Dreampath AI`;
      upsertMetaTag('name', 'description', description);
      upsertCanonicalLink(canonicalUrl);
      upsertMetaTag('property', 'og:type', 'article');
      upsertMetaTag('property', 'og:site_name', 'Dreampath AI');
      upsertMetaTag('property', 'og:title', activePost.title);
      upsertMetaTag('property', 'og:description', description);
      upsertMetaTag('property', 'og:image', imageUrl);
      upsertMetaTag('property', 'og:url', canonicalUrl);
      upsertMetaTag('name', 'twitter:card', 'summary_large_image');
      upsertMetaTag('name', 'twitter:title', activePost.title);
      upsertMetaTag('name', 'twitter:description', description);
      upsertMetaTag('name', 'twitter:image', imageUrl);
      upsertArticleJsonLd(activePost);
    } else {
      const blogListingUrl = `${PRODUCTION_SITE_URL}/blog`;
      const blogTitle = 'Dreampath AI Career & Education Blog | Dreampath AI';
      const blogDesc =
        'Practical guidance about degrees, universities, scholarships, entry tests, careers, technology, and studying in Pakistan and abroad.';
      document.title = blogTitle;
      upsertMetaTag('name', 'description', blogDesc);
      upsertCanonicalLink(blogListingUrl);
      upsertMetaTag('property', 'og:type', 'website');
      upsertMetaTag('property', 'og:site_name', 'Dreampath AI');
      upsertMetaTag('property', 'og:title', blogTitle);
      upsertMetaTag('property', 'og:description', blogDesc);
      upsertMetaTag('property', 'og:image', `${PRODUCTION_SITE_URL}/logo.png`);
      upsertMetaTag('property', 'og:url', blogListingUrl);
      upsertMetaTag('name', 'twitter:card', 'summary_large_image');
      upsertMetaTag('name', 'twitter:title', blogTitle);
      upsertMetaTag('name', 'twitter:description', blogDesc);
      upsertMetaTag('name', 'twitter:image', `${PRODUCTION_SITE_URL}/logo.png`);
      upsertArticleJsonLd(null);
    }

    return () => {
      document.title = 'Dreampath AI | AI-Powered Career Guidance System';
      upsertArticleJsonLd(null);
    };
  }, [activePost]);

  const openArticle = (post: BlogPost) => {
    if (!isPublishedBlogPost(post)) return;
    const slug = getBlogPostSlug(post, BLOG_POSTS);
    if (onSelectSlug) {
      onSelectSlug(slug);
    } else {
      setInternalPostSlug(slug);
      window.history.pushState(null, '', `/blog/${slug}`);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const closeArticle = () => {
    if (onSelectSlug) {
      onSelectSlug(null);
    } else {
      setInternalPostSlug(null);
      window.history.pushState(null, '', '/blog');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleArticleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, post: BlogPost) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    openArticle(post);
  };

  const handleCopyArticleLink = async (url: string) => {
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(url);
      } else {
        const textarea = document.createElement('textarea');
        textarea.value = url;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
      }
      setCopiedArticleLink(true);
      setTimeout(() => setCopiedArticleLink(false), 3000);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = url;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        setCopiedArticleLink(true);
        setTimeout(() => setCopiedArticleLink(false), 3000);
      } catch {}
      document.body.removeChild(textarea);
    }
  };

  const handleNativeShare = async (post: BlogPost, shareUrl: string) => {
    if (!isPublishedBlogPost(post)) return;
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: post.title,
          text: `Read this article on Dreampath AI: ${post.title}`,
          url: shareUrl
        });
        setIsShareMenuOpen(false);
        return;
      } catch (err: any) {
        if (err?.name === 'AbortError') {
          return;
        }
      }
    }
    setIsShareMenuOpen(true);
  };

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

    setCommentsMap((prev) => ({
      ...prev,
      [activePost.id]: [...(prev[activePost.id] || []), newComment]
    }));

    setCommentName('');
    setCommentText('');
    setCommentSubmitted(true);
    setTimeout(() => setCommentSubmitted(false), 4000);
  };

  const filteredPosts = publishedPosts.filter((post) => {
    const matchesCategory = selectedCategory === 'All' || post.category === selectedCategory;
    const matchesSearch =
      searchQuery === '' ||
      post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.excerpt.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  // If an article is active, render the professional 2-column Desktop & 1-column Mobile Layout
  if (activePost && isPublishedBlogPost(activePost)) {
    const relatedPosts = publishedPosts.filter((p) => p.id !== activePost.id).slice(0, 3);
    const commentsList = commentsMap[activePost.id] || [];
    const directShareUrl = getArticleShareUrl(activePost, BLOG_POSTS);
    const shareMessage = getArticleShareMessage(activePost, directShareUrl);
    const whatsappShareHref = `https://wa.me/?text=${encodeURIComponent(shareMessage)}`;
    const facebookShareHref = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(directShareUrl)}&quote=${encodeURIComponent(`Read this article on Dreampath AI: ${activePost.title}`)}`;
    const canUseNativeShare = typeof navigator !== 'undefined' && typeof navigator.share === 'function';

    return (
      <div className="min-h-screen bg-slate-50 font-sans pb-32"> {/* ~120px bottom padding so floating buttons don't cover content */}
        {/* Article Hero Banner with Dark Gradient Overlay for White Text Readability */}
        <div className="relative bg-slate-900 text-white py-20 px-6 overflow-visible border-b border-slate-800">
          <div className="absolute inset-0 z-0 overflow-hidden">
            <img
              src={activePost.image}
              alt={activePost.title}
              className="w-full h-full object-cover opacity-35"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/80 to-slate-950/40" />
          </div>

          <div className="max-w-7xl mx-auto relative z-10 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href="/blog"
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                    e.preventDefault();
                    closeArticle();
                  }}
                  className="px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
                >
                  ← Back to All Articles
                </a>
                <span className="px-3 py-1 rounded-full bg-teal-400/20 text-teal-300 text-xs font-black uppercase tracking-wider">
                  {activePost.category}
                </span>
              </div>

              {/* Hero Share Article Control */}
              <div className="relative" ref={shareMenuRef}>
                <button
                  type="button"
                  onClick={() => setIsShareMenuOpen((prev) => !prev)}
                  aria-expanded={isShareMenuOpen}
                  aria-haspopup="menu"
                  aria-label={`Share article: ${activePost.title}`}
                  className="px-4 py-2 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 text-xs font-black uppercase tracking-wider transition-all cursor-pointer flex items-center gap-2 shadow-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <Share2 size={14} />
                  <span>Share Article</span>
                </button>

                {isShareMenuOpen && (
                  <div
                    role="menu"
                    aria-label="Share options"
                    className="absolute right-0 mt-2 w-72 bg-white text-slate-900 rounded-2xl shadow-2xl border border-slate-200 p-3 space-y-2 z-50"
                  >
                    <div className="px-2 py-1 border-b border-slate-100">
                      <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">
                        Share Direct Article Link
                      </p>
                      <p className="text-[11px] font-mono text-slate-600 truncate mt-0.5" title={directShareUrl}>
                        {directShareUrl}
                      </p>
                    </div>

                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => handleCopyArticleLink(directShareUrl)}
                      className="w-full px-3 py-2.5 rounded-xl bg-slate-50 hover:bg-indigo-50 text-slate-800 hover:text-indigo-700 font-bold text-xs flex items-center justify-between transition-colors cursor-pointer"
                    >
                      <span className="flex items-center gap-2">
                        {copiedArticleLink ? (
                          <Check size={15} className="text-emerald-600" />
                        ) : (
                          <Copy size={15} className="text-indigo-600" />
                        )}
                        <span>{copiedArticleLink ? 'Article Link Copied!' : 'Copy Article Link'}</span>
                      </span>
                      {copiedArticleLink && (
                        <span className="text-[10px] font-black text-emerald-600 uppercase">Copied</span>
                      )}
                    </button>

                    <a
                      role="menuitem"
                      href={whatsappShareHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full px-3 py-2.5 rounded-xl bg-emerald-50/70 hover:bg-emerald-100 text-emerald-900 font-bold text-xs flex items-center gap-2 transition-colors"
                    >
                      <MessageSquare size={15} className="text-emerald-600" />
                      <span>Share on WhatsApp</span>
                    </a>

                    <a
                      role="menuitem"
                      href={facebookShareHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full px-3 py-2.5 rounded-xl bg-blue-50/70 hover:bg-blue-100 text-blue-900 font-bold text-xs flex items-center gap-2 transition-colors"
                    >
                      <Share2 size={15} className="text-blue-600" />
                      <span>Share on Facebook</span>
                    </a>

                    {canUseNativeShare && (
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => handleNativeShare(activePost, directShareUrl)}
                        className="w-full px-3 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center gap-2 transition-colors cursor-pointer"
                      >
                        <Share2 size={15} className="text-teal-400" />
                        <span>More Device Share Options</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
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

              {/* Direct Article Share Bar */}
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-black text-slate-900 font-display flex items-center gap-2">
                      <Share2 size={16} className="text-indigo-600" />
                      <span>Share This Article</span>
                    </h3>
                    <p className="text-xs text-slate-500 font-medium mt-0.5">
                      Help friends and classmates discover this guide on Dreampath AI.
                    </p>
                  </div>
                  {copiedArticleLink && (
                    <span
                      role="status"
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-extrabold self-start sm:self-auto"
                    >
                      <Check size={14} />
                      <span>Direct link copied!</span>
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-600">
                  <Link2 size={14} className="text-indigo-500 shrink-0" />
                  <span className="font-mono truncate select-all flex-1">{directShareUrl}</span>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleCopyArticleLink(directShareUrl)}
                    className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-extrabold flex items-center gap-2 transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                  >
                    {copiedArticleLink ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                    <span>{copiedArticleLink ? 'Link Copied!' : 'Copy Article Link'}</span>
                  </button>

                  <a
                    href={whatsappShareHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold flex items-center gap-2 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
                  >
                    <MessageSquare size={14} />
                    <span>WhatsApp</span>
                  </a>

                  <a
                    href={facebookShareHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-extrabold flex items-center gap-2 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
                  >
                    <Share2 size={14} />
                    <span>Facebook</span>
                  </a>

                  {canUseNativeShare && (
                    <button
                      type="button"
                      onClick={() => handleNativeShare(activePost, directShareUrl)}
                      className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold flex items-center gap-2 transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                    >
                      <Share2 size={14} />
                      <span>Share via Device</span>
                    </button>
                  )}
                </div>
              </div>

              {/* You May Also Like Section */}
              <div className="pt-10 border-t border-slate-200 space-y-4">
                <h3 className="text-lg font-black text-slate-900 font-display">You May Also Like</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {relatedPosts.map((rel) => {
                    const relPath = getArticleRelativePath(rel, BLOG_POSTS);
                    return (
                      <a
                        key={rel.id}
                        href={relPath}
                        onClick={(e) => handleArticleLinkClick(e, rel)}
                        className="bg-slate-50 hover:bg-indigo-50/60 hover:border-indigo-300 active:scale-[0.99] p-4 rounded-2xl border border-slate-200 transition-all cursor-pointer group flex flex-col justify-between focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                      >
                        <div className="space-y-2">
                          <span className="text-[10px] font-extrabold uppercase text-indigo-600 block">{rel.category}</span>
                          <h4 className="font-extrabold text-xs text-slate-900 group-hover:text-indigo-600 line-clamp-2 leading-snug">
                            {rel.title}
                          </h4>
                        </div>
                        <span className="text-[11px] text-slate-400 font-semibold mt-3 block">{rel.readTime}</span>
                      </a>
                    );
                  })}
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
                  {publishedPosts.filter((p) => p.id !== activePost.id).slice(0, 3).map((post) => {
                    const postPath = getArticleRelativePath(post, BLOG_POSTS);
                    return (
                      <a
                        key={post.id}
                        href={postPath}
                        onClick={(e) => handleArticleLinkClick(e, post)}
                        className="p-3 rounded-2xl bg-slate-50 hover:bg-indigo-50/60 hover:border-indigo-300 active:scale-[0.99] border border-slate-200 transition-all cursor-pointer group flex items-center gap-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                      >
                        <img src={post.image} alt={post.title} className="w-12 h-12 rounded-xl object-cover shrink-0" />
                        <div className="min-w-0">
                          <h4 className="font-bold text-xs text-slate-900 group-hover:text-indigo-600 line-clamp-2 leading-snug">
                            {post.title}
                          </h4>
                          <span className="text-[10px] text-slate-400 mt-0.5 block">{post.readTime}</span>
                        </div>
                      </a>
                    );
                  })}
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
      {/* Unknown / Unavailable Article Notice */}
      {isUnknownSlug && (
        <div className="mb-8 p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-xs font-bold">
            <AlertCircle size={18} className="text-amber-600 shrink-0" />
            <span>The requested article could not be found or is currently unavailable. Browse all published articles below.</span>
          </div>
          <button
            type="button"
            onClick={() => {
              setDismissedNotFound(true);
              closeArticle();
            }}
            className="px-3 py-1.5 rounded-xl bg-white border border-amber-200 text-xs font-extrabold text-amber-800 hover:bg-amber-100 cursor-pointer shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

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
          {filteredPosts.map((post) => {
            const articlePath = getArticleRelativePath(post, BLOG_POSTS);
            return (
              <motion.article
                key={post.id}
                whileHover={{ y: -4 }}
                whileTap={{ scale: 0.99 }}
                className="h-full"
              >
                <a
                  href={articlePath}
                  onClick={(e) => handleArticleLinkClick(e, post)}
                  aria-label={`Read article: ${post.title}`}
                  className="h-full bg-white rounded-3xl border border-slate-200/80 overflow-hidden shadow-sm hover:shadow-xl hover:border-indigo-300/80 active:bg-slate-50/70 transition-all flex flex-col group cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 focus-visible:ring-offset-2 touch-manipulation"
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

                    <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-slate-500">{post.author}</span>
                      <span className="px-4 py-2 rounded-xl bg-indigo-50 group-hover:bg-indigo-600 text-indigo-700 group-hover:text-white font-extrabold text-xs transition-all flex items-center gap-1 shrink-0">
                        <span>Read Article</span>
                        <ArrowRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
                      </span>
                    </div>
                  </div>
                </a>
              </motion.article>
            );
          })}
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
