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
      className="bg-neutral-900 border border-neutral-800 rounded-lg p-5 sm:p-6 flex flex-col gap-5 shadow-xl"
    >
      {/* Header + Category Filter Tabs */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-neutral-800 pb-4">
        <div className="flex flex-col gap-1.5">
          <span className="inline-block w-fit bg-red-600/15 border border-red-600/35 text-red-400 font-mono font-bold text-[10px] uppercase tracking-widest px-2.5 py-0.5 rounded">
            CYCLING BROADCAST GUIDES
          </span>
          <h2 className="font-display font-bold text-lg sm:text-xl text-white uppercase tracking-tight leading-snug">
            Watch Cycling Today Live, Grand Tours &amp; Classics 2026
          </h2>
          <p className="text-neutral-400 text-xs leading-relaxed max-w-2xl">
            Follow UCI WorldTour stages, Tour de France, Giro d&apos;Italia, Vuelta a España, and Monument Classics with full TV &amp; free streaming guides.
          </p>
        </div>

        <div
          className="flex flex-wrap items-center gap-1.5"
          role="navigation"
          aria-label="Filter articles by category"
        >
          <button
            type="button"
            onClick={() => onSelectCategory("all")}
            className={`px-3 py-1.5 rounded text-[11px] font-mono font-semibold border transition-colors cursor-pointer ${
              activeCategory === "all"
                ? "bg-red-600 border-red-600 text-white"
                : "bg-neutral-950 border-neutral-800 text-neutral-300 hover:border-red-600 hover:text-white"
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
                className={`px-3 py-1.5 rounded text-[11px] font-mono font-semibold border transition-colors cursor-pointer ${
                  isActive
                    ? "bg-red-600 border-red-600 text-white"
                    : "bg-neutral-950 border-neutral-800 text-neutral-300 hover:border-red-600 hover:text-white"
                }`}
              >
                {cat.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Article Cards Grid */}
      {visibleArticles.length === 0 ? (
        <div className="bg-neutral-950 border border-neutral-800 rounded-lg p-8 text-center text-xs text-neutral-400">
          No cycling broadcast guides match &quot;{searchQuery}&quot;.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {visibleArticles.map((art) => {
            const catLabel = categoryMap.get(art.category) || "Broadcast Guide";
            const excerpt = `${art.leadKw} ${art.intro}`;
            return (
              <article
                key={art.slug}
                className="group bg-neutral-950 border border-neutral-800 hover:border-red-600/70 rounded-lg overflow-hidden flex flex-col transition-all duration-200 shadow-md"
              >
                <a
                  href={`/?page=${art.slug}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onSelectArticle(art);
                  }}
                  className="relative aspect-video w-full overflow-hidden bg-neutral-900 block"
                >
                  <img
                    src={art.image}
                    alt={art.imageAlt}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <span className="absolute top-2.5 left-2.5 bg-neutral-950/90 border border-neutral-700/80 text-red-400 font-mono font-bold text-[10px] uppercase tracking-wider px-2 py-0.5 rounded">
                    {catLabel}
                  </span>
                </a>

                <div className="p-4 flex flex-col flex-1 gap-2">
                  <div className="flex items-center gap-2 text-[11px] font-mono text-neutral-500">
                    <time dateTime={art.publishedDate}>
                      {new Date(`${art.publishedDate}T12:00:00Z`).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                        timeZone: "UTC"
                      })}
                    </time>
                    <span aria-hidden="true">&bull;</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {art.readMinutes} min read
                    </span>
                  </div>

                  <h3 className="font-display font-bold text-sm text-white leading-snug group-hover:text-red-400 transition-colors">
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

                  <p className="text-neutral-400 text-xs leading-relaxed line-clamp-2">
                    {excerpt}
                  </p>

                  <div className="pt-2 mt-auto border-t border-neutral-900">
                    <a
                      href={`/?page=${art.slug}`}
                      onClick={(e) => {
                        e.preventDefault();
                        onSelectArticle(art);
                      }}
                      className="inline-flex items-center gap-1.5 text-xs font-mono font-bold text-red-500 hover:text-red-400 transition-colors"
                    >
                      <span>Read Guide</span>
                      <ArrowRight className="h-3.5 w-3.5" />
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
          className="flex flex-wrap items-center justify-center gap-1.5 pt-2 border-t border-neutral-800/80"
        >
          <button
            type="button"
            onClick={() => handlePageChange(Math.max(1, safePage - 1))}
            disabled={safePage <= 1}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded text-xs font-mono bg-neutral-950 border border-neutral-800 text-neutral-300 hover:border-red-600 hover:text-white disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            <span>Prev</span>
          </button>

          {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pageNum) => (
            <button
              key={pageNum}
              type="button"
              onClick={() => handlePageChange(pageNum)}
              className={`px-3 py-1.5 rounded text-xs font-mono font-bold border transition-colors cursor-pointer ${
                pageNum === safePage
                  ? "bg-red-600 border-red-600 text-white"
                  : "bg-neutral-950 border-neutral-800 text-neutral-400 hover:border-red-600 hover:text-white"
              }`}
            >
              {pageNum}
            </button>
          ))}

          <button
            type="button"
            onClick={() => handlePageChange(Math.min(totalPages, safePage + 1))}
            disabled={safePage >= totalPages}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded text-xs font-mono bg-neutral-950 border border-neutral-800 text-neutral-300 hover:border-red-600 hover:text-white disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
          >
            <span>Next</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </nav>
      )}
    </section>
  );
}
