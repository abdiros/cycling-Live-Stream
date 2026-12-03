import React, { useState, useMemo } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  ExternalLink,
  ChevronDown,
  Play,
  Tv,
  HelpCircle
} from "lucide-react";
import {
  ARTICLES,
  ARTICLE_CATEGORIES,
  ArticleCategorySlug,
  ArticleGuide
} from "../data/articles";
import { resolveStreamSourceForRace } from "../data/streamSources";
import LivePlayer from "./LivePlayer";

interface SingleArticleProps {
  article: ArticleGuide;
  onBack: () => void;
  onSelectCategory: (cat: ArticleCategorySlug) => void;
  onSelectArticle: (article: ArticleGuide) => void;
  onNavigateContact: () => void;
  onOpenHomePlayer: () => void;
}

export default function SingleArticle({
  article,
  onBack,
  onSelectCategory,
  onSelectArticle,
  onNavigateContact,
  onOpenHomePlayer
}: SingleArticleProps) {
  const [showInlinePlayer, setShowInlinePlayer] = useState(false);
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);

  const categoryObj = useMemo(
    () => ARTICLE_CATEGORIES.find((c) => c.slug === article.category),
    [article.category]
  );

  const articleIdx = ARTICLES.findIndex((a) => a.slug === article.slug);
  const prevArticle = articleIdx > 0 ? ARTICLES[articleIdx - 1] : null;
  const nextArticle = articleIdx >= 0 && articleIdx < ARTICLES.length - 1 ? ARTICLES[articleIdx + 1] : null;

  const relatedArticles = useMemo(() => {
    const sameCat = ARTICLES.filter(
      (a) => a.category === article.category && a.slug !== article.slug
    );
    return sameCat.slice(0, 3);
  }, [article.category, article.slug]);

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      <article className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg p-4 sm:p-7 flex flex-col gap-5 sm:gap-6 shadow-sm dark:shadow-xl transition-colors">
        {/* Top Bar: Back + Breadcrumbs */}
        <div className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-3 border-b border-neutral-200 dark:border-neutral-800 pb-3.5 sm:pb-4">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-xs font-mono text-red-600 dark:text-neutral-400 hover:text-red-700 dark:hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to live player</span>
          </button>

          <nav aria-label="Breadcrumb" className="text-[11px] font-mono text-neutral-500 flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={onBack}
              className="hover:text-neutral-900 dark:hover:text-white cursor-pointer"
            >
              Home
            </button>
            <span>/</span>
            {categoryObj && (
              <>
                <button
                  type="button"
                  onClick={() => onSelectCategory(categoryObj.slug)}
                  className="hover:text-neutral-900 dark:hover:text-white cursor-pointer"
                >
                  {categoryObj.name}
                </button>
                <span>/</span>
              </>
            )}
            <span className="text-neutral-700 dark:text-neutral-300 truncate max-w-[160px] sm:max-w-xs">
              {article.title}
            </span>
          </nav>
        </div>

        {/* Article Header */}
        <header className="flex flex-col gap-3">
          {categoryObj && (
            <button
              type="button"
              onClick={() => onSelectCategory(categoryObj.slug)}
              className="w-fit bg-red-50 dark:bg-red-600/15 border border-red-200 dark:border-red-600/35 hover:bg-red-100 dark:hover:bg-red-600/25 text-red-600 dark:text-red-400 font-mono font-bold text-[10px] uppercase tracking-widest px-2.5 py-0.5 rounded cursor-pointer transition-colors"
            >
              {categoryObj.name}
            </button>
          )}

          <h1 className="font-display font-bold text-xl sm:text-2xl md:text-3xl text-neutral-900 dark:text-white uppercase tracking-tight leading-snug">
            {article.title}
          </h1>

          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-neutral-500 dark:text-neutral-400">
            <time dateTime={article.publishedDate}>
              {new Date(`${article.publishedDate}T12:00:00Z`).toLocaleDateString("en-US", {
                month: "long",
                day: "numeric",
                year: "numeric",
                timeZone: "UTC"
              })}
            </time>
            <span aria-hidden="true">&bull;</span>
            <span>By Cycling Live Stream Editorial</span>
            <span aria-hidden="true">&bull;</span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {article.readMinutes} min read
            </span>
          </div>
        </header>

        {/* Featured Hero Image */}
        <figure className="overflow-hidden rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-100 dark:bg-neutral-950 aspect-video">
          <img
            src={article.image}
            alt={article.imageAlt}
            className="w-full h-full object-cover"
          />
        </figure>

        {/* Intro + Embedded Player Trigger */}
        <div className="space-y-4 text-xs sm:text-sm text-neutral-700 dark:text-neutral-300 leading-relaxed">
          <p>
            <strong className="text-neutral-900 dark:text-white">{article.leadKw}</strong> {article.intro}
          </p>

          <section className="pt-2 space-y-3">
            <h2 className="font-display font-bold text-base sm:text-lg text-neutral-900 dark:text-white uppercase tracking-wide">
              {article.s1Heading}
            </h2>
            <p>{article.s1Paragraphs[0]}</p>
            <p>{article.s1Paragraphs[1]}</p>
          </section>

          <div className="bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-display font-bold text-sm text-neutral-900 dark:text-white uppercase tracking-wide">
                Live Cycling Broadcast Feed
              </h3>
              <p className="text-xs text-neutral-600 dark:text-neutral-400">
                Click Open Player to launch the live HD video stream right here.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowInlinePlayer((prev) => !prev)}
              className="shrink-0 inline-flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white font-display font-bold uppercase text-xs tracking-wider px-4 py-2.5 rounded shadow transition-all cursor-pointer"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              <span>{showInlinePlayer ? "Hide Player" : "Open Player"}</span>
            </button>
          </div>

          {showInlinePlayer && (
            <div className="pt-1">
              <LivePlayer
                raceTitle={article.primaryKw.toUpperCase()}
                streamUrl={resolveStreamSourceForRace(article.primaryKw)}
              />
            </div>
          )}

          {/* How to Stream List */}
          <section className="bg-neutral-50 dark:bg-neutral-950/70 border border-neutral-200 dark:border-neutral-800 rounded-lg p-4 sm:p-5 space-y-2.5">
            <h3 className="font-display font-bold text-sm text-neutral-900 dark:text-white uppercase tracking-wide">
              How to Stream {article.primaryKw} Smoothly on Any Device
            </h3>
            <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm text-neutral-700 dark:text-neutral-300">
              <li>
                <strong className="text-neutral-900 dark:text-white">Adaptive HD Playback:</strong> Clean 16:9 broadcast frame scales cleanly on iOS, Android, macOS, Windows, and Smart TV browsers.
              </li>
              <li>
                <strong className="text-neutral-900 dark:text-white">Zero Software Downloads:</strong> Stream directly in your browser with instant fullscreen controls.
              </li>
              <li>
                <strong className="text-neutral-900 dark:text-white">Live UCI Schedule Sync:</strong> Check{" "}
                <button
                  type="button"
                  onClick={onBack}
                  className="text-red-600 dark:text-red-400 hover:underline font-semibold cursor-pointer"
                >
                  today&apos;s cycling broadcast schedule
                </button>{" "}
                for live and upcoming UCI competition dates.
              </li>
            </ul>
          </section>

          {/* Broadcasters Section & Table */}
          <section className="pt-2 space-y-3">
            <h2 className="font-display font-bold text-base sm:text-lg text-neutral-900 dark:text-white uppercase tracking-wide">
              {article.s2Heading}
            </h2>
            <p>{article.s2Paragraphs[0]}</p>
            <p>{article.s2Paragraphs[1]}</p>

            <div className="overflow-x-auto bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-neutral-200 dark:border-neutral-800 text-neutral-500 dark:text-neutral-400 font-mono uppercase text-[10px]">
                    <th className="py-2.5 px-3.5">Channel / Platform</th>
                    <th className="py-2.5 px-3.5">Broadcast Region</th>
                    <th className="py-2.5 px-3.5">Access Type</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-200 dark:divide-neutral-800/80">
                  {article.table.map((row) => (
                    <tr key={row.channel} className="hover:bg-neutral-100/70 dark:hover:bg-neutral-900/50">
                      <td className="py-2.5 px-3.5 font-semibold text-neutral-900 dark:text-white">
                        <span className="inline-flex items-center gap-2">
                          <Tv className="h-3.5 w-3.5 text-red-500 shrink-0" />
                          <span>{row.channel}</span>
                        </span>
                      </td>
                      <td className="py-2.5 px-3.5 text-neutral-600 dark:text-neutral-300">{row.region}</td>
                      <td className="py-2.5 px-3.5 font-mono text-emerald-700 dark:text-emerald-400">{row.access}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Official Updates */}
          <section className="pt-2 space-y-3">
            <h2 className="font-display font-bold text-base sm:text-lg text-neutral-900 dark:text-white uppercase tracking-wide">
              Broadcast Quality, Coverage Tips &amp; Official Race Updates
            </h2>
            <p>
              {article.s3Paragraphs[0]} For official race regulations, stage profiles, and live timing updates, visit{" "}
              <a
                href={article.extUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-red-600 dark:text-red-400 hover:underline inline-flex items-center gap-1 font-semibold"
              >
                <span>{article.extLabel}</span>
                <ExternalLink className="h-3 w-3" />
              </a>
              .
            </p>
            <p>
              {article.s3Paragraphs[1]} If a stream buffers or needs a link check, contact our editorial team via the{" "}
              <button
                type="button"
                onClick={onNavigateContact}
                className="text-red-600 dark:text-red-400 hover:underline font-semibold cursor-pointer"
              >
                Stream Support &amp; Contact page
              </button>
              .
            </p>
          </section>

          {/* FAQs Accordion */}
          <section className="pt-2 space-y-3">
            <h2 className="font-display font-bold text-base sm:text-lg text-neutral-900 dark:text-white uppercase tracking-wide flex items-center gap-2">
              <HelpCircle className="h-4 w-4 text-red-500" />
              <span>Frequently Asked Questions About {article.primaryKw}</span>
            </h2>
            <div className="space-y-2">
              {article.faqs.map((faq, idx) => {
                const isOpen = openFaqIdx === idx;
                return (
                  <div
                    key={faq.q}
                    className="bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 rounded-lg overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                      className="w-full px-4 py-3 text-left flex items-center justify-between gap-3 text-xs sm:text-sm font-semibold text-neutral-900 dark:text-white hover:text-red-600 dark:hover:text-red-400 cursor-pointer"
                    >
                      <span>{faq.q}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-neutral-500 dark:text-neutral-400 transition-transform ${
                          isOpen ? "rotate-180 text-red-500" : ""
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-4 pb-3 pt-1 text-xs text-neutral-600 dark:text-neutral-400 leading-relaxed border-t border-neutral-200 dark:border-neutral-900 bg-white dark:bg-transparent">
                        {faq.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* Tags */}
        <div className="flex flex-wrap gap-1.5 pt-2 border-t border-neutral-200 dark:border-neutral-800">
          {article.tags.map((tag) => (
            <span
              key={tag}
              className="bg-neutral-100 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 text-[11px] font-mono text-neutral-600 dark:text-neutral-400 px-2.5 py-1 rounded"
            >
              #{tag}
            </span>
          ))}
        </div>

        {/* Prev / Next Navigation */}
        {(prevArticle || nextArticle) && (
          <nav
            aria-label="Article Navigation"
            className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2"
          >
            {prevArticle ? (
              <button
                type="button"
                onClick={() => onSelectArticle(prevArticle)}
                className="bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 hover:border-red-600 rounded-lg p-3.5 text-left flex flex-col gap-1 transition-colors cursor-pointer"
              >
                <span className="text-[10px] font-mono uppercase text-neutral-500 inline-flex items-center gap-1">
                  <ArrowLeft className="h-3 w-3" />
                  Previous Guide
                </span>
                <span className="text-xs font-bold text-neutral-900 dark:text-white line-clamp-1">
                  {prevArticle.title}
                </span>
              </button>
            ) : (
              <div />
            )}

            {nextArticle && (
              <button
                type="button"
                onClick={() => onSelectArticle(nextArticle)}
                className="bg-neutral-50 dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 hover:border-red-600 rounded-lg p-3.5 text-right flex flex-col items-end gap-1 transition-colors cursor-pointer"
              >
                <span className="text-[10px] font-mono uppercase text-neutral-500 inline-flex items-center gap-1">
                  Next Guide
                  <ArrowRight className="h-3 w-3" />
                </span>
                <span className="text-xs font-bold text-neutral-900 dark:text-white line-clamp-1">
                  {nextArticle.title}
                </span>
              </button>
            )}
          </nav>
        )}
      </article>

      {/* Related Articles (2 per row on phone) */}
      {relatedArticles.length > 0 && (
        <section className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg p-4 sm:p-6 flex flex-col gap-4 shadow-sm dark:shadow-xl transition-colors">
          <div className="flex items-center justify-between gap-3">
            <div>
              <span className="inline-block bg-red-50 dark:bg-red-600/15 border border-red-200 dark:border-red-600/35 text-red-600 dark:text-red-400 font-mono font-bold text-[10px] uppercase tracking-widest px-2.5 py-0.5 rounded">
                MORE FROM THIS CATEGORY
              </span>
              <h2 className="font-display font-bold text-base sm:text-lg text-neutral-900 dark:text-white uppercase tracking-tight mt-1.5">
                Related Cycling Broadcast Guides
              </h2>
            </div>
            {categoryObj && (
              <button
                type="button"
                onClick={() => onSelectCategory(categoryObj.slug)}
                className="text-xs font-mono text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 cursor-pointer shrink-0"
              >
                View All &rarr;
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-4">
            {relatedArticles.map((rel) => (
              <article
                key={rel.slug}
                className="bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 hover:border-red-600/70 rounded-lg overflow-hidden flex flex-col transition-colors"
              >
                <button
                  type="button"
                  onClick={() => onSelectArticle(rel)}
                  className="aspect-video w-full overflow-hidden bg-neutral-100 dark:bg-neutral-900 cursor-pointer"
                >
                  <img
                    src={rel.image}
                    alt={rel.imageAlt}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                </button>
                <div className="p-2.5 sm:p-3.5 flex flex-col gap-1.5 flex-1">
                  <h3 className="font-display font-bold text-xs sm:text-sm text-neutral-900 dark:text-white leading-snug line-clamp-2">
                    <button
                      type="button"
                      onClick={() => onSelectArticle(rel)}
                      className="text-left hover:text-red-600 dark:hover:text-red-400 cursor-pointer"
                    >
                      {rel.title}
                    </button>
                  </h3>
                  <button
                    type="button"
                    onClick={() => onSelectArticle(rel)}
                    className="mt-auto pt-1 text-left text-[10px] sm:text-[11px] font-mono font-bold text-red-600 dark:text-red-500 hover:text-red-700 dark:hover:text-red-400 cursor-pointer"
                  >
                    Read Guide &rarr;
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Watch Live Bottom CTA */}
      <section className="bg-white dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 rounded-lg p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm dark:shadow-none transition-colors">
        <div>
          <h2 className="font-display font-bold text-base text-neutral-900 dark:text-white uppercase tracking-tight">
            Watch Live Cycling Stream HD
          </h2>
          <p className="text-neutral-600 dark:text-neutral-400 text-xs mt-1">
            Open our primary live broadcast player on the homepage to watch live road racing.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenHomePlayer}
          className="shrink-0 inline-flex items-center justify-center gap-2 bg-red-600 hover:bg-red-700 text-white font-display font-bold uppercase text-xs tracking-wider px-5 py-2.5 rounded shadow transition-all cursor-pointer"
        >
          <Play className="h-3.5 w-3.5 fill-current" />
          <span>Open Player</span>
        </button>
      </section>
    </div>
  );
}
