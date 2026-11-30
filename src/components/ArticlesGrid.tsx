import React, { useMemo, useEffect, useState } from "react";
import { ArrowRight, Clock, ChevronLeft, ChevronRight } from "lucide-react";
import {
  ARTICLES,
  ARTICLE_CATEGORIES,
  ArticleCategorySlug,
  ArticleGuide
} from "../data/articles";

interface ArticlesGridProps {
  activeCategory: ArticleCategorySlug | "all";
  searchQuery?: string;
  onSelectCategory: (cat: ArticleCategorySlug | "all") => void;
  onSelectArticle: (article: ArticleGuide) => void;
}

const ARTICLES_PER_PAGE = 6;

export default function ArticlesGrid({
  activeCategory,
  searchQuery = "",
  onSelectCategory,
  onSelectArticle
}: ArticlesGridProps) {
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    setCurrentPage(1);
  }, [activeCategory, searchQuery]);

  const categoryMap = useMemo(() => {
    const map = new Map<ArticleCategorySlug, string>();
    for (const c of ARTICLE_CATEGORIES) {
      map.set(c.slug, c.name);
    }
    return map;
  }, []);

  const filteredArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ARTICLES.filter((art) => {
      const catMatch = activeCategory === "all" || art.category === activeCategory;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        art.title.toLowerCase().includes(q) ||
        art.primaryKw.toLowerCase().includes(q) ||
        art.intro.toLowerCase().includes(q) ||
        art.tags.some((t) => t.toLowerCase().includes(q)) ||
        art.table.some((row) => row.channel.toLowerCase().includes(q))
      );
    });
  }, [activeCategory, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredArticles.length / ARTICLES_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages);
  const visibleArticles = filteredArticles.slice(
    (safePage - 1) * ARTICLES_PER_PAGE,
    safePage * ARTICLES_PER_PAGE
  );

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    const gridEl = document.getElementById("articles-grid");
    if (gridEl) {
      gridEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <section
      id="articles-grid"
      className="bg-white dark:bg-neutral-900 border border-slate-200 dark:border-neutral-800 rounded-lg p-3.5 sm:p-6 flex flex-col gap-4 sm:gap-5 shadow-sm dark:shadow-xl transition-colors"
    >
      {/* Header + Category Filter Tabs */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-3 sm:gap-4 border-b border-slate-200 dark:border-neutral-800 pb-3.5 sm:pb-4">
        <div className="flex flex-col gap-1">
          <span className="inline-block w-fit bg-red-50 dark:bg-red-600/15 border border-red-200 dark:border-red-600/35 text-red-700 dark:text-red-400 font-mono font-bold text-[10px] uppercase tracking-widest px-2.5 py-0.5 rounded">
            CYCLING BROADCAST GUIDES
          </span>
          <h2 className="font-display font-bold text-base sm:text-xl text-slate-900 dark:text-white uppercase tracking-tight leading-snug">
            Watch Cycling Today Live, Grand Tours &amp; Classics 2026
          </h2>
          <p className="text-slate-600 dark:text-neutral-400 text-[11px] sm:text-xs leading-relaxed max-w-2xl">
            Follow UCI WorldTour stages, Tour de France, Giro d&apos;Italia, Vuelta a España, and Monument Classics with full TV &amp; free streaming guides.
          </p>
        </div>

        <div
          className="flex items-center gap-1.5 overflow-x-auto scrollbar-none flex-nowrap sm:flex-wrap pb-0.5 sm:pb-0"
          role="navigation"
          aria-label="Filter articles by category"
        >
          <button
            type="button"
            onClick={() => onSelectCategory("all")}
            className={`px-2.5 sm:px-3 py-1.5 rounded text-[11px] font-mono font-semibold border transition-colors cursor-pointer shrink-0 whitespace-nowrap ${
              activeCategory === "all"
                ? "bg-red-600 border-red-600 text-white"
                : "bg-slate-50 dark:bg-neutral-950 border-slate-200 dark:border-neutral-800 text-slate-700 dark:text-neutral-300 hover:border-red-600 hover:text-red-600 dark:hover:text-white"
            }`}
          >
            All Guides
          </button>

          {ARTICLE_CATEGORIES.map((cat) => {
            const isActive = activeCategory === cat.slug;
            return (
              <button
                key={cat.slug}
                type="button"
                onClick={() => onSelectCategory(cat.slug)}
                className={`px-2.5 sm:px-3 py-1.5 rounded text-[11px] font-mono font-semibold border transition-colors cursor-pointer shrink-0 whitespace-nowrap ${
                  isActive
                    ? "bg-red-600 border-red-600 text-white"
                    : "bg-slate-50 dark:bg-neutral-950 border-slate-200 dark:border-neutral-800 text-slate-700 dark:text-neutral-300 hover:border-red-600 hover:text-red-600 dark:hover:text-white"
                }`}
              >
                {cat.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Article Cards Grid — 2 columns on mobile phones, 3 on desktop */}
      {visibleArticles.length === 0 ? (
        <div className="bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 rounded-lg p-8 text-center text-xs text-slate-500 dark:text-neutral-400">
          No cycling broadcast guides match &quot;{searchQuery}&quot;.
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-4">
          {visibleArticles.map((art) => {
            const catLabel = categoryMap.get(art.category) || "Broadcast Guide";
            const excerpt = `${art.leadKw} ${art.intro}`;
            return (
              <article
                key={art.slug}
                className="group bg-white dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 hover:border-red-500 dark:hover:border-red-600/70 rounded-lg overflow-hidden flex flex-col transition-all duration-200 shadow-xs hover:shadow-md"
              >
                <a
                  href={`/?page=${art.slug}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onSelectArticle(art);
                  }}
                  className="relative aspect-[16/10] sm:aspect-video w-full overflow-hidden bg-slate-100 dark:bg-neutral-900 block"
                >
                  <img
                    src={art.image}
                    alt={art.imageAlt}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <span className="absolute top-1.5 left-1.5 sm:top-2.5 sm:left-2.5 bg-white/95 dark:bg-neutral-950/90 border border-slate-200 dark:border-neutral-700/80 text-red-600 dark:text-red-400 font-mono font-bold text-[8px] sm:text-[10px] uppercase tracking-wider px-1.5 sm:px-2 py-0.5 rounded shadow-xs max-w-[90%] truncate">
                    {catLabel}
                  </span>
                </a>

                <div className="p-2.5 sm:p-4 flex flex-col flex-1 gap-1.5 sm:gap-2">
                  <div className="flex items-center gap-1.5 text-[9px] sm:text-[11px] font-mono text-slate-500 dark:text-neutral-500">
                    <time dateTime={art.publishedDate} className="truncate">
                      {new Date(`${art.publishedDate}T12:00:00Z`).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        timeZone: "UTC"
                      })}
                    </time>
                    <span aria-hidden="true">&bull;</span>
                    <span className="inline-flex items-center gap-1 shrink-0">
                      <Clock className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
                      {art.readMinutes}m
                    </span>
                  </div>

                  <h3 className="font-display font-bold text-xs sm:text-sm text-slate-900 dark:text-white leading-snug group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors line-clamp-2">
                    <a
                      href={`/?page=${art.slug}`}
                      onClick={(e) => {
                        e.preventDefault();
                        onSelectArticle(art);
                      }}
                    >
                      {art.title}
                    </a>
                  </h3>

                  <p className="hidden sm:line-clamp-2 text-slate-600 dark:text-neutral-400 text-xs leading-relaxed">
                    {excerpt}
                  </p>

                  <div className="pt-1.5 sm:pt-2 mt-auto border-t border-slate-100 dark:border-neutral-900">
                    <a
                      href={`/?page=${art.slug}`}
                      onClick={(e) => {
                        e.preventDefault();
                        onSelectArticle(art);
                      }}
                      className="inline-flex items-center gap-1 text-[10px] sm:text-xs font-mono font-bold text-red-600 dark:text-red-500 hover:text-red-700 dark:hover:text-red-400 transition-colors"
                    >
                      <span>Read Guide</span>
                      <ArrowRight className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <nav
          aria-label="Articles Pagination"
          className="flex flex-wrap items-center justify-center gap-1.5 pt-2 border-t border-slate-200 dark:border-neutral-800/80"
        >
          <button
            type="button"
            onClick={() => handlePageChange(Math.max(1, safePage - 1))}
            disabled={safePage <= 1}
            className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded text-xs font-mono bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 text-slate-700 dark:text-neutral-300 hover:border-red-600 hover:text-red-600 dark:hover:text-white disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            <span>Prev</span>
          </button>

          {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pageNum) => (
            <button
              key={pageNum}
              type="button"
              onClick={() => handlePageChange(pageNum)}
              className={`px-2.5 sm:px-3 py-1.5 rounded text-xs font-mono font-bold border transition-colors cursor-pointer ${
                pageNum === safePage
                  ? "bg-red-600 border-red-600 text-white"
                  : "bg-slate-50 dark:bg-neutral-950 border-slate-200 dark:border-neutral-800 text-slate-700 dark:text-neutral-400 hover:border-red-600 hover:text-red-600 dark:hover:text-white"
              }`}
            >
              {pageNum}
            </button>
          ))}

          <button
            type="button"
            onClick={() => handlePageChange(Math.min(totalPages, safePage + 1))}
            disabled={safePage >= totalPages}
            className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded text-xs font-mono bg-slate-50 dark:bg-neutral-950 border border-slate-200 dark:border-neutral-800 text-slate-700 dark:text-neutral-300 hover:border-red-600 hover:text-red-600 dark:hover:text-white disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
          >
            <span>Next</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </nav>
      )}
    </section>
  );
}
