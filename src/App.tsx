import React, { useState, useEffect } from "react";
import {
  Search,
  Info,
  Award,
  ExternalLink,
  ChevronUp,
  ChevronDown,
  ArrowLeft,
  X,
  Radio,
  Globe,
  Play
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

// Datasets
import { SEO_PAGES, SEOPage } from "./data/seoKeywords";
import { ARTICLES, ARTICLE_CATEGORIES, ArticleCategorySlug, ArticleGuide } from "./data/articles";
import { DEFAULT_STREAM_EMBED_URL } from "./data/streamSources";

// Components
import LivePlayer, { SELECTED_STREAM_STORAGE_KEY } from "./components/LivePlayer";
import PSEODirectory from "./components/pSEODirectory";
import AboutPage from "./components/AboutPage";
import ContactPage from "./components/ContactPage";
import MentionsLegales from "./components/MentionsLegales";
import PrivacyPage from "./components/PrivacyPage";
import DmcaPage from "./components/DmcaPage";
import CyclingTodayLive, { TIZ_CYCLING_FAQS } from "./components/CyclingTodayLive";
import RaceSchedule, { SelectedRaceStream } from "./components/RaceSchedule";
import ArticlesGrid from "./components/ArticlesGrid";
import SingleArticle from "./components/SingleArticle";

type PageType =
  | "home"
  | "about"
  | "contact"
  | "legal-notice"
  | "privacy"
  | "dmca"
  | "tiz-cycling-live"
  | "article"
  | "seo-page";

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageType>("home");
  const [selectedSEOPage, setSelectedSEOPage] = useState<SEOPage | null>(null);
  const [selectedArticle, setSelectedArticle] = useState<ArticleGuide | null>(null);
  const [activeCategory, setActiveCategory] = useState<ArticleCategorySlug | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [openFAQIndex, setOpenFAQIndex] = useState<number | null>(0);
  const [showHomePlayer, setShowHomePlayer] = useState(false);
  const [selectedStream, setSelectedStream] = useState<SelectedRaceStream>(() => {
    if (typeof window !== "undefined") {
      try {
        const raw = localStorage.getItem(SELECTED_STREAM_STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<SelectedRaceStream>;
          if (parsed && parsed.streamUrl) {
            return {
              raceTitle: parsed.raceTitle || "CYCLING LIVE STREAM",
              streamUrl: parsed.streamUrl
            };
          }
        }
      } catch {
        // Ignore parse errors
      }
    }
    return {
      raceTitle: "CYCLING LIVE STREAM",
      streamUrl: DEFAULT_STREAM_EMBED_URL
    };
  });
  const [showEmbeddedSeoPlayer, setShowEmbeddedSeoPlayer] = useState(false);

  // Parse URL search params on load and on popstate
  useEffect(() => {
    const handleUrlChange = () => {
      const params = new URLSearchParams(window.location.search);
      const pageParam = params.get("page");
      const unlockedParam = params.get("unlocked");

      if (pageParam === "about" || pageParam === "a-propos") {
        setCurrentPage("about");
        setSelectedSEOPage(null);
        setSelectedArticle(null);
      } else if (pageParam === "contact") {
        setCurrentPage("contact");
        setSelectedSEOPage(null);
        setSelectedArticle(null);
      } else if (pageParam === "legal-notice" || pageParam === "mentions-legales") {
        setCurrentPage("legal-notice");
        setSelectedSEOPage(null);
        setSelectedArticle(null);
      } else if (pageParam === "privacy" || pageParam === "confidentialite") {
        setCurrentPage("privacy");
        setSelectedSEOPage(null);
        setSelectedArticle(null);
      } else if (pageParam === "dmca") {
        setCurrentPage("dmca");
        setSelectedSEOPage(null);
        setSelectedArticle(null);
      } else if (pageParam === "cycling-today-live") {
        setCurrentPage("tiz-cycling-live");
        setSelectedSEOPage(null);
        setSelectedArticle(null);
      } else if (pageParam) {
        const legacySlugMap: Record<string, string> = {
          "cyclisme-en-direct-streaming-gratuit": "watch-cycling-live-stream-free"
        };
        const resolvedSlug = legacySlugMap[pageParam] || pageParam;
        const matchingArticle = ARTICLES.find((a) => a.slug === resolvedSlug);
        const matchingSeo = SEO_PAGES.find((p) => p.slug === resolvedSlug);
        if (matchingArticle) {
          setSelectedArticle(matchingArticle);
          setSelectedSEOPage(null);
          setCurrentPage("article");
        } else if (matchingSeo) {
          setSelectedSEOPage(matchingSeo);
          setSelectedArticle(null);
          setCurrentPage("seo-page");
        } else {
          setCurrentPage("home");
          setSelectedSEOPage(null);
          setSelectedArticle(null);
        }
      } else {
        setCurrentPage("home");
        setSelectedSEOPage(null);
        setSelectedArticle(null);
        if (unlockedParam === "1") {
          setShowHomePlayer(true);
        }
      }
    };

    handleUrlChange();
    window.addEventListener("popstate", handleUrlChange);
    return () => window.removeEventListener("popstate", handleUrlChange);
  }, []);

  // Update dynamic document title, description, keywords, OG/Twitter tags, canonical link, and FAQPage JSON-LD
  useEffect(() => {
    let title = "Cycling Live Stream – Watch Free Live Pro Cycling HD";
    let description = "Watch free live cycling streams, Eurosport race coverage, Grand Tours, and UCI WorldTour broadcasts in HD on cyclinglivestream.com.";
    let keywords = "cycling live stream, cyclinglivestream, watch cycling live free, pro cycling streaming, tour de france live stream, cycling tv online, cycling today live, tiz cycling live";
    let canonicalUrl = "https://www.cyclinglivestream.com/";

    if (currentPage === "about") {
      title = "About Us - Cycling Live Stream | cyclinglivestream.com";
      description = "Learn about Cycling Live Stream (cyclinglivestream.com), the independent live broadcast portal for professional road cycling.";
      canonicalUrl = "https://www.cyclinglivestream.com/?page=about";
    } else if (currentPage === "contact") {
      title = "Contact - Cycling Live Stream | Support & Stream Reports";
      description = "Contact the Cycling Live Stream team at cyclinglivestream.com for inquiries, broken stream reports, or media partnerships.";
      canonicalUrl = "https://www.cyclinglivestream.com/?page=contact";
    } else if (currentPage === "legal-notice") {
      title = "Legal Notice - Cycling Live Stream | cyclinglivestream.com";
      description = "View the legal notice and terms of use for Cycling Live Stream (cyclinglivestream.com).";
      canonicalUrl = "https://www.cyclinglivestream.com/?page=legal-notice";
    } else if (currentPage === "privacy") {
      title = "Privacy Policy - Cycling Live Stream | cyclinglivestream.com";
      description = "Privacy policy and GDPR personal data protection disclosures for Cycling Live Stream (cyclinglivestream.com).";
      canonicalUrl = "https://www.cyclinglivestream.com/?page=privacy";
    } else if (currentPage === "dmca") {
      title = "DMCA & Copyright Policy - Cycling Live Stream | cyclinglivestream.com";
      description = "Submit copyright or DMCA takedown requests and external stream review notices for Cycling Live Stream.";
      canonicalUrl = "https://www.cyclinglivestream.com/?page=dmca";
    } else if (currentPage === "tiz-cycling-live") {
      title = "Tiz Cycling Live Stream 2026 – TV, YouTube, Tour de France & World Championship";
      description = "Watch Tiz Cycling live stream 2026 in HD. Find Tiz Cycling live today, Tiz Cycling TV, YouTube streams, Tour de France, World Championship & Tiz Cycling down backups.";
      keywords = "tiz cycling live, tiz cycling live stream, tiz cycling tv, tiz cycling youtube, tiz cycling live stream youtube, tiz cycling live stream 2026, tiz cycling live today, tiz cycling down, tiz cycling tour de france, tiz cycling world championship";
      canonicalUrl = "https://www.cyclinglivestream.com/?page=tiz-cycling-live";
    } else if (currentPage === "article" && selectedArticle) {
      title = selectedArticle.seoTitle;
      description = selectedArticle.metaDescription;
      keywords = selectedArticle.focusKeywords;
      canonicalUrl = `https://www.cyclinglivestream.com/?page=${selectedArticle.slug}`;
    } else if (currentPage === "seo-page" && selectedSEOPage) {
      title = selectedSEOPage.title;
      description = selectedSEOPage.metaDescription;
      if (selectedSEOPage.metaKeywords) {
        keywords = selectedSEOPage.metaKeywords;
      } else if (selectedSEOPage.tags.length > 0) {
        keywords = selectedSEOPage.tags.join(", ");
      }
      canonicalUrl = `https://www.cyclinglivestream.com/?page=${selectedSEOPage.slug}`;
    }

    document.title = title;

    let canonicalTag = document.getElementById("canonical-link") as HTMLLinkElement | null;
    if (!canonicalTag) {
      canonicalTag = document.createElement("link");
      canonicalTag.id = "canonical-link";
      canonicalTag.rel = "canonical";
      document.head.appendChild(canonicalTag);
    }
    canonicalTag.href = canonicalUrl;

    const setMeta = (selector: string, content: string) => {
      const el = document.querySelector(selector);
      if (el) el.setAttribute("content", content);
    };

    setMeta('meta[name="description"]', description);
    setMeta('meta[name="keywords"]', keywords);
    setMeta(
      'meta[name="robots"]',
      "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"
    );
    setMeta('meta[property="og:title"]', title);
    setMeta('meta[property="og:description"]', description);
    setMeta('meta[property="og:url"]', canonicalUrl);
    setMeta('meta[name="twitter:title"]', title);
    setMeta('meta[name="twitter:description"]', description);
    setMeta('meta[name="twitter:url"]', canonicalUrl);

    const existingFaqScript = document.getElementById("dynamic-faq-jsonld");
    if (existingFaqScript) {
      existingFaqScript.remove();
    }

    const activeFaqs =
      currentPage === "tiz-cycling-live"
        ? TIZ_CYCLING_FAQS
        : currentPage === "article" && selectedArticle
        ? selectedArticle.faqs.map((f) => ({ question: f.q, answer: f.a }))
        : currentPage === "seo-page" && selectedSEOPage
        ? selectedSEOPage.faqs
        : [];

    if (activeFaqs.length > 0) {
      const faqSchema = {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: activeFaqs.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: faq.answer
          }
        }))
      };
      const script = document.createElement("script");
      script.id = "dynamic-faq-jsonld";
      script.type = "application/ld+json";
      script.textContent = JSON.stringify(faqSchema);
      document.head.appendChild(script);
    }
  }, [currentPage, selectedSEOPage, selectedArticle]);

  const openArticle = (article: ArticleGuide) => {
    window.history.pushState({}, "", `/?page=${article.slug}`);
    setSelectedArticle(article);
    setSelectedSEOPage(null);
    setCurrentPage("article");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const openCategoryArchive = (cat: ArticleCategorySlug | "all") => {
    window.history.pushState({}, "", "/");
    setCurrentPage("home");
    setSelectedSEOPage(null);
    setSelectedArticle(null);
    setActiveCategory(cat);
    window.setTimeout(() => {
      const gridEl = document.getElementById("articles-grid");
      if (gridEl) {
        gridEl.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }, 80);
  };

  const openHomeWithPlayer = () => {
    window.history.pushState({}, "", "/");
    setCurrentPage("home");
    setSelectedSEOPage(null);
    setSelectedArticle(null);
    setShowHomePlayer(true);
    window.setTimeout(() => {
      const playerEl = document.getElementById("video-stream-player");
      if (playerEl) {
        playerEl.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    }, 80);
  };

  // Client-side Navigation helper
  const navigateTo = (pageParam: string | null, seoPage: SEOPage | null = null) => {
    const targetUrl = pageParam ? `/?page=${pageParam}` : "/";
    window.history.pushState({}, "", targetUrl);

    if (!pageParam) {
      setCurrentPage("home");
      setSelectedSEOPage(null);
      setSelectedArticle(null);
      setActiveCategory("all");
      setShowHomePlayer(false);
    } else if (pageParam === "about") {
      setCurrentPage("about");
      setSelectedSEOPage(null);
      setSelectedArticle(null);
    } else if (pageParam === "contact") {
      setCurrentPage("contact");
      setSelectedSEOPage(null);
      setSelectedArticle(null);
    } else if (pageParam === "legal-notice") {
      setCurrentPage("legal-notice");
      setSelectedSEOPage(null);
      setSelectedArticle(null);
    } else if (pageParam === "privacy") {
      setCurrentPage("privacy");
      setSelectedSEOPage(null);
      setSelectedArticle(null);
    } else if (pageParam === "dmca") {
      setCurrentPage("dmca");
      setSelectedSEOPage(null);
      setSelectedArticle(null);
    } else if (pageParam === "cycling-today-live") {
      setCurrentPage("tiz-cycling-live");
      setSelectedSEOPage(null);
      setSelectedArticle(null);
    } else if (seoPage) {
      setSelectedSEOPage(seoPage);
      setSelectedArticle(null);
      setCurrentPage("seo-page");
    } else {
      const articleMatch = ARTICLES.find((a) => a.slug === pageParam);
      const match = SEO_PAGES.find((p) => p.slug === pageParam);
      if (articleMatch) {
        setSelectedArticle(articleMatch);
        setSelectedSEOPage(null);
        setCurrentPage("article");
      } else if (match) {
        setSelectedSEOPage(match);
        setSelectedArticle(null);
        setCurrentPage("seo-page");
      } else {
        setCurrentPage("home");
        setSelectedSEOPage(null);
        setSelectedArticle(null);
        setShowHomePlayer(false);
      }
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-[#070b13] text-neutral-100 flex flex-col font-sans selection:bg-red-600 selection:text-white relative">

      {/* Header */}
      <header className="bg-neutral-950 border-b border-neutral-800">
        <div className="max-w-5xl mx-auto px-4 py-5 flex flex-col md:flex-row items-center justify-between gap-4">
          
          {/* Logo */}
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              navigateTo(null);
            }}
            className="flex items-center gap-4 group cursor-pointer"
          >
            <div className="bg-red-600 text-white font-display font-extrabold text-2xl px-4 py-2 rounded transform -skew-x-6 shadow-md border-r-4 border-neutral-900 select-none flex flex-col justify-center leading-none group-hover:bg-red-700 transition-all">
              <span className="text-white text-xs tracking-widest block text-left">CYCLING</span>
              <span className="text-neutral-950 text-2xl font-black italic">LIVE STREAM</span>
            </div>
          </a>

          {/* Search Box */}
          <div className="relative w-full md:w-80">
            <input
              type="text"
              placeholder="Search broadcasts, channels..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-neutral-900 border border-neutral-800 rounded-md py-2 pl-9 pr-8 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600 transition-all font-sans"
            />
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-neutral-500" />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                aria-label="Clear search"
                className="absolute right-3 top-2.5 text-neutral-500 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Navigation Bar */}
        <nav className="bg-neutral-900 border-t border-b border-neutral-800">
          <div className="max-w-5xl mx-auto px-4 flex overflow-x-auto select-none scrollbar-none">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                navigateTo(null);
              }}
              className={`px-4 py-3.5 text-xs font-display font-bold uppercase tracking-wider border-b-2 transition-all duration-200 shrink-0 flex items-center gap-1.5 ${
                currentPage === "home" && activeCategory === "all"
                  ? "border-red-600 text-white bg-neutral-800/50"
                  : "border-transparent text-neutral-400 hover:text-white hover:bg-neutral-800/30"
              }`}
            >
              HOME
            </a>

            <a
              href="/#video-stream-player"
              onClick={(e) => {
                e.preventDefault();
                openHomeWithPlayer();
              }}
              className={`px-4 py-3.5 text-xs font-display font-bold uppercase tracking-wider border-b-2 transition-all duration-200 shrink-0 flex items-center gap-1.5 ${
                currentPage === "home" && showHomePlayer
                  ? "border-red-600 text-white bg-neutral-800/50"
                  : "border-transparent text-neutral-400 hover:text-white hover:bg-neutral-800/30"
              }`}
            >
              <span>LIVE STREAM</span>
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-500 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
              </span>
            </a>

            {ARTICLE_CATEGORIES.map((cat) => {
              const isActive =
                (currentPage === "home" && activeCategory === cat.slug) ||
                (currentPage === "article" && selectedArticle?.category === cat.slug);
              return (
                <a
                  key={cat.slug}
                  href={`/?cat=${cat.slug}#articles-grid`}
                  onClick={(e) => {
                    e.preventDefault();
                    openCategoryArchive(cat.slug);
                  }}
                  className={`px-4 py-3.5 text-xs font-display font-bold uppercase tracking-wider border-b-2 transition-all duration-200 shrink-0 ${
                    isActive
                      ? "border-red-600 text-white bg-neutral-800/50"
                      : "border-transparent text-neutral-400 hover:text-white hover:bg-neutral-800/30"
                  }`}
                >
                  {cat.name}
                </a>
              );
            })}

            <a
              href="/?page=about"
              onClick={(e) => {
                e.preventDefault();
                navigateTo("about");
              }}
              className={`px-4 py-3.5 text-xs font-display font-bold uppercase tracking-wider border-b-2 transition-all duration-200 shrink-0 ${
                currentPage === "about"
                  ? "border-red-600 text-white bg-neutral-800/50"
                  : "border-transparent text-neutral-400 hover:text-white hover:bg-neutral-800/30"
              }`}
            >
              ABOUT
            </a>

            <a
              href="/?page=contact"
              onClick={(e) => {
                e.preventDefault();
                navigateTo("contact");
              }}
              className={`px-4 py-3.5 text-xs font-display font-bold uppercase tracking-wider border-b-2 transition-all duration-200 shrink-0 ${
                currentPage === "contact"
                  ? "border-red-600 text-white bg-neutral-800/50"
                  : "border-transparent text-neutral-400 hover:text-white hover:bg-neutral-800/30"
              }`}
            >
              CONTACT
            </a>
          </div>
        </nav>
      </header>

      {/* Main Content View */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-6 flex flex-col gap-6 relative z-10">
        <AnimatePresence mode="wait">
          {currentPage === "about" && (
            <motion.div key="about" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <AboutPage onBack={() => navigateTo(null)} onNavigateContact={() => navigateTo("contact")} />
            </motion.div>
          )}

          {currentPage === "contact" && (
            <motion.div key="contact" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <ContactPage onBack={() => navigateTo(null)} />
            </motion.div>
          )}

          {currentPage === "legal-notice" && (
            <motion.div key="legal-notice" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <MentionsLegales onBack={() => navigateTo(null)} />
            </motion.div>
          )}

          {currentPage === "privacy" && (
            <motion.div key="privacy" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <PrivacyPage onBack={() => navigateTo(null)} />
            </motion.div>
          )}

          {currentPage === "dmca" && (
            <motion.div key="dmca" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <DmcaPage
                onBack={() => navigateTo(null)}
                onNavigateContact={() => navigateTo("contact")}
              />
            </motion.div>
          )}

          {currentPage === "article" && selectedArticle && (
            <motion.div
              key={selectedArticle.slug}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
            >
              <SingleArticle
                article={selectedArticle}
                onBack={() => navigateTo(null)}
                onSelectCategory={(cat) => openCategoryArchive(cat)}
                onSelectArticle={(art) => openArticle(art)}
                onNavigateContact={() => navigateTo("contact")}
                onOpenHomePlayer={openHomeWithPlayer}
              />
            </motion.div>
          )}

          {currentPage === "tiz-cycling-live" && (
            <motion.div key="tiz-cycling-live" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <CyclingTodayLive
                onBack={() => navigateTo(null)}
                onNavigateGuide={(slug) => navigateTo(slug)}
              />
            </motion.div>
          )}

          {currentPage === "seo-page" && selectedSEOPage && (
            <motion.div
              key={selectedSEOPage.slug}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="bg-neutral-900 border border-neutral-800 rounded-lg p-6 flex flex-col gap-6 shadow-xl relative overflow-hidden"
            >
              {/* Back button */}
              <button
                onClick={() => navigateTo(null)}
                className="self-start flex items-center gap-1.5 text-xs text-red-500 hover:text-red-400 font-bold font-mono uppercase mb-2 group transition-all"
              >
                <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
                Back to live player
              </button>

              {/* Tag */}
              <div className="flex items-center gap-2">
                <span className="bg-red-600/10 border border-red-600/40 text-red-400 text-[10px] font-bold font-mono uppercase px-2.5 py-1 rounded-full">
                  BROADCAST GUIDE
                </span>
                <span className="text-neutral-500 text-xs">•</span>
                <span className="text-neutral-400 text-xs font-mono">{selectedSEOPage.keyword}</span>
              </div>

              {/* Title */}
              <h1 className="font-display font-extrabold text-2xl md:text-3xl text-white uppercase tracking-tight leading-none border-b border-neutral-800 pb-4">
                {selectedSEOPage.h1}
              </h1>

              {/* Intro */}
              <div className="text-neutral-300 text-sm leading-relaxed border-l-4 border-red-600 pl-4 bg-neutral-950/40 p-4 rounded-r flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <p>{selectedSEOPage.introduction}</p>
                <button
                  onClick={() => setShowEmbeddedSeoPlayer((prev) => !prev)}
                  className="shrink-0 inline-flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white font-display font-bold uppercase text-xs tracking-wider px-4 py-2.5 rounded transition-all cursor-pointer"
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  {showEmbeddedSeoPlayer ? "Hide Live Player" : "Watch Live Here"}
                </button>
              </div>

              {showEmbeddedSeoPlayer && (
                <LivePlayer />
              )}

              {/* Editorial SEO Sections */}
              {selectedSEOPage.sections && selectedSEOPage.sections.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {selectedSEOPage.sections.map((section, idx) => (
                    <section key={idx} className="bg-neutral-950/60 border border-neutral-800 rounded-lg p-4 flex flex-col gap-2">
                      <h2 className="font-display font-bold text-sm text-white uppercase tracking-wide">
                        {section.heading}
                      </h2>
                      <p className="text-neutral-400 text-xs leading-relaxed">
                        {section.body}
                      </p>
                    </section>
                  ))}
                </div>
              )}

              {/* Broadcasters Table */}
              <div className="bg-neutral-950/80 rounded-lg border border-neutral-800 p-5">
                <h3 className="font-display font-bold text-base text-white uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <Award className="h-4 w-4 text-red-500" />
                  {selectedSEOPage.keySubheading}
                </h3>
                <p className="text-neutral-400 text-xs mb-4 leading-relaxed">
                  {selectedSEOPage.keyDetails}
                </p>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-neutral-800 text-neutral-400 uppercase font-mono text-[10px]">
                        <th className="py-2.5 px-2">Channel / Platform</th>
                        <th className="py-2.5 px-2">Region</th>
                        <th className="py-2.5 px-2">Access</th>
                        <th className="py-2.5 px-2 text-right">Link</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-900">
                      {selectedSEOPage.broadcasters.map((b, idx) => (
                        <tr key={idx} className="hover:bg-neutral-900/40 text-neutral-300 font-medium">
                          <td className="py-3 px-2 font-semibold text-white">{b.name}</td>
                          <td className="py-3 px-2">{b.region}</td>
                          <td className="py-3 px-2">
                            <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold font-mono ${
                              b.fee.toLowerCase().includes("free")
                                ? "bg-green-950 text-green-400"
                                : "bg-amber-950 text-amber-400"
                            }`}>
                              {b.fee}
                            </span>
                          </td>
                          <td className="py-3 px-2 text-right">
                            <a
                              href={b.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs text-red-500 hover:text-red-400 font-bold uppercase transition-all"
                            >
                              Open
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* FAQs */}
              <div className="mt-2">
                <h3 className="font-display font-bold text-base text-white uppercase tracking-tight mb-4 flex items-center gap-1.5">
                  <Info className="h-5 w-5 text-red-500" />
                  Frequently Asked Questions (FAQs)
                </h3>

                <div className="space-y-2.5">
                  {selectedSEOPage.faqs.map((faq, idx) => {
                    const isOpen = openFAQIndex === idx;
                    return (
                      <div key={idx} className="border border-neutral-800 rounded bg-neutral-950/40 overflow-hidden">
                        <button
                          onClick={() => setOpenFAQIndex(isOpen ? null : idx)}
                          className="w-full flex items-center justify-between p-4 text-left font-display font-bold uppercase tracking-wide text-white text-xs hover:bg-neutral-800/30 transition-all"
                        >
                          <span>{faq.question}</span>
                          {isOpen ? <ChevronUp className="h-4 w-4 text-red-500" /> : <ChevronDown className="h-4 w-4 text-red-500" />}
                        </button>
                        <AnimatePresence initial={false}>
                          {isOpen && (
                            <motion.div
                              initial={{ height: 0 }}
                              animate={{ height: "auto" }}
                              exit={{ height: 0 }}
                              className="overflow-hidden bg-neutral-900/60"
                            >
                              <p className="p-4 text-neutral-300 text-xs leading-relaxed font-sans border-t border-neutral-900">
                                {faq.answer}
                              </p>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Tags */}
              <div className="flex flex-wrap gap-1.5 mt-2 border-t border-neutral-800 pt-4">
                {selectedSEOPage.tags.map((tag, idx) => (
                  <span key={idx} className="bg-neutral-950 text-neutral-500 text-[10px] font-mono px-2.5 py-1 rounded border border-neutral-800">
                    #{tag.toLowerCase().replace(/\s+/g, "")}
                  </span>
                ))}
              </div>
            </motion.div>
          )}

          {currentPage === "home" && (
            <motion.div
              key="main-stream-view"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col gap-6"
            >
              {/* Header Title Banner */}
              <div className="bg-neutral-900 border border-neutral-800 rounded-lg p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-red-600/10 border border-red-600/30 rounded-lg text-red-500">
                    <Radio className="h-5 w-5 animate-pulse" />
                  </div>
                  <div>
                    <h2 className="font-display font-bold text-base text-white uppercase tracking-tight">
                      Cycling Live Stream
                    </h2>
                    <p className="text-neutral-400 text-xs">
                      Watch live road cycling broadcasts in high definition on cyclinglivestream.com
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-xs font-mono text-emerald-400 bg-emerald-950/40 border border-emerald-900/40 px-3 py-1.5 rounded">
                  <Play className="h-3.5 w-3.5 fill-current" />
                  <span>LIVE ACTIVE</span>
                </div>
              </div>

              {/* Main Live Player (hidden until user clicks Open Player) */}
              {showHomePlayer && (
                <LivePlayer
                  raceTitle={selectedStream.raceTitle}
                  streamUrl={selectedStream.streamUrl}
                />
              )}

              {/* Today's Broadcast Schedule & Race Alerts */}
              <RaceSchedule
                onWatchLive={(selected) => {
                  setSelectedStream(selected);
                  setShowHomePlayer(true);
                  window.setTimeout(() => {
                    const playerEl = document.getElementById("video-stream-player");
                    if (playerEl) {
                      playerEl.scrollIntoView({ behavior: "smooth", block: "center" });
                    }
                  }, 60);
                }}
                onNavigateAlerts={() => navigateTo("contact")}
              />

              {/* Information Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-neutral-900 border border-neutral-800 rounded-lg p-5">
                  <h3 className="font-display font-bold text-sm text-white uppercase tracking-wide mb-2 flex items-center gap-2">
                    <Globe className="h-4 w-4 text-red-500" />
                    About the Broadcast
                  </h3>
                  <p className="text-neutral-400 text-xs leading-relaxed">
                    Access professional road cycling live streams in HD at cyclinglivestream.com. Our platform brings together direct access to international official channels and continuous live video feeds.
                  </p>
                </div>

                <div className="bg-neutral-900 border border-neutral-800 rounded-lg p-5">
                  <h3 className="font-display font-bold text-sm text-white uppercase tracking-wide mb-2 flex items-center gap-2">
                    <Award className="h-4 w-4 text-red-500" />
                    Quality &amp; Accessibility
                  </h3>
                  <p className="text-neutral-400 text-xs leading-relaxed">
                    Smooth playback adapted to every screen (mobile, tablet, desktop). Use fullscreen controls and adjust stream resolution for the best viewing experience.
                  </p>
                </div>
              </div>

              {/* Homepage Illustrated Articles Grid (4 Categories + Pagination) */}
              <ArticlesGrid
                activeCategory={activeCategory}
                searchQuery={searchQuery}
                onSelectCategory={(cat) => setActiveCategory(cat)}
                onSelectArticle={(art) => openArticle(art)}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="bg-neutral-950 border-t border-neutral-800 mt-12 py-8">
        <div className="max-w-5xl mx-auto px-4 flex flex-col gap-6">
          <PSEODirectory
            activeSlug={selectedSEOPage?.slug || null}
            searchQuery={searchQuery}
            onSelectSEOPage={(page) => {
              if (page) {
                navigateTo(page.slug, page);
              } else {
                navigateTo(null);
              }
            }}
          />

          <div className="border-t border-neutral-900 pt-6 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-neutral-500">
            <div className="flex flex-col gap-1 text-center md:text-left">
              <span className="font-display font-bold uppercase tracking-wider text-neutral-400 text-xs">
                CYCLING LIVE STREAM — CYCLINGLIVESTREAM.COM
              </span>
              <span>
                Live broadcast and streaming portal for professional road cycling.
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-4 font-mono text-[10px]">
              <a
                href="/?page=cycling-today-live-stream"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo("cycling-today-live-stream");
                }}
                className="hover:text-white cursor-pointer"
              >
                Cycling Today Live
              </a>
              <a
                href="/?page=tiz-cycling-live"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo("tiz-cycling-live");
                }}
                className="hover:text-white cursor-pointer"
              >
                Tiz Cycling Live
              </a>
              <a
                href="/?page=about"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo("about");
                }}
                className="hover:text-white cursor-pointer"
              >
                About
              </a>
              <a
                href="/?page=contact"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo("contact");
                }}
                className="hover:text-white cursor-pointer"
              >
                Contact
              </a>
              <a
                href="/?page=legal-notice"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo("legal-notice");
                }}
                className="hover:text-white cursor-pointer"
              >
                Legal Notice
              </a>
              <a
                href="/?page=privacy"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo("privacy");
                }}
                className="hover:text-white cursor-pointer"
              >
                Privacy Policy
              </a>
              <a
                href="/?page=dmca"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo("dmca");
                }}
                className="hover:text-white cursor-pointer"
              >
                DMCA
              </a>
              <a
                href="/sitemap.xml"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white cursor-pointer text-red-500 font-bold"
              >
                XML Sitemap
              </a>
            </div>
          </div>
        </div>
      </footer>

    </div>
  );
}
