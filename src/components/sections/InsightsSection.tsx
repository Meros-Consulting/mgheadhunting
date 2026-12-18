'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { SectionDivider } from '../ui/SectionDivider';
import { InsightCard } from '../ui/InsightCard';
import { ArrowRight } from 'lucide-react';
import { InsightArticleFields, InsightsSectionData } from '../../lib/contentful/types';
import { getArticleCoverAlt, getArticleCoverUrl } from '../../lib/contentful/api';
import { fallbackInsightArticles } from '../../lib/contentful/fallbacks';
import { trackInsightView, trackEvent } from '../../lib/analytics';

export interface InsightsSectionProps {
  data?: InsightsSectionData;
  articles?: (InsightArticleFields | any)[];
  onReadArticle?: (article: InsightArticleFields) => void;
  onRequestReport?: () => void;
  maxItems?: number;
  curateForHomepage?: boolean;
}

const isCaseStudyArticle = (a: InsightArticleFields) => {
  const cat = (a.category || '').toUpperCase();
  const title = (a.title || '').toUpperCase();
  const slug = (a.slug || '').toUpperCase();
  return (
    cat.includes('CASE') ||
    cat.includes('STUDY') ||
    title.includes('CASE STUDY') ||
    slug.includes('CASE-STUDY')
  );
};

const isPriorityHomepageInsight = (a: InsightArticleFields) => {
  const haystack = `${a.title || ''} ${a.slug || ''}`.toLowerCase();
  return (
    haystack.includes('alistair') ||
    haystack.includes('higgins') ||
    haystack.includes('michelle') ||
    haystack.includes('wright') ||
    haystack.includes('hiring a senior leader') ||
    haystack.includes('hiring-a-senior-leader')
  );
};

export const InsightsSection: React.FC<InsightsSectionProps> = ({
  data,
  articles,
  onReadArticle,
  maxItems = 8,
  curateForHomepage = true,
}) => {
  const [selectedTag, setSelectedTag] = useState<'ALL' | 'CASE STUDIES' | 'INSIGHTS'>('ALL');

  const rawArticles = articles || data?.articles || fallbackInsightArticles;

  // Normalize articles so that both flat fallback objects and raw Contentful Entry items
  // ({ sys: ..., fields: { ... } }) are seamlessly supported with complete type safety.
  const normalizedArticles: (InsightArticleFields & { sys?: any })[] = useMemo(() => {
    if (!Array.isArray(rawArticles)) return [];
    return rawArticles.map((item: any) => {
      if (item?.fields) {
        return {
          ...item.fields,
          sys: item.sys,
        };
      }
      return item;
    });
  }, [rawArticles]);

  // Curate a balanced homepage selection (default max 8: key interviews/guide + 4-5 case studies)
  // while keeping the full catalogue on the dedicated /insights page.
  const curatedArticles = useMemo(() => {
    if (!curateForHomepage || normalizedArticles.length <= maxItems) {
      return normalizedArticles;
    }

    const picked: (InsightArticleFields & { sys?: any })[] = [];
    const seen = new Set<string>();
    const addIfNew = (item: InsightArticleFields & { sys?: any }) => {
      const key = item.sys?.id || item.slug || item.title;
      if (!key || seen.has(key) || picked.length >= maxItems) return;
      seen.add(key);
      picked.push(item);
    };

    // 1. Always respect Contentful's "Featured" toggle (isFeatured === true) first
    //    so Mark has full control over which articles & case studies appear on the homepage.
    normalizedArticles.filter((a) => a.isFeatured === true).forEach(addIfNew);

    // 2. If fewer than maxItems are flagged Featured in Contentful, fill remaining slots
    //    with the key interviews/guide first, then case studies, then latest articles.
    if (picked.length < maxItems) {
      normalizedArticles.filter(isPriorityHomepageInsight).forEach(addIfNew);

      const caseStudyTarget = Math.min(5, Math.max(0, maxItems - picked.length));
      let caseStudiesAdded = 0;
      const addCaseStudy = (item: InsightArticleFields & { sys?: any }) => {
        if (caseStudiesAdded >= caseStudyTarget) return;
        const before = picked.length;
        addIfNew(item);
        if (picked.length > before) caseStudiesAdded++;
      };

      normalizedArticles
        .filter((a) => isCaseStudyArticle(a))
        .forEach(addCaseStudy);

      normalizedArticles.forEach(addIfNew);
    }

    return picked;
  }, [curateForHomepage, maxItems, normalizedArticles]);

  const sectionLabel = data?.sectionLabel || 'Market Intelligence';
  const sectionTitle = data?.title || 'Case Studies & Market Insights';
  const sectionDesc =
    data?.description ||
    'Proprietary intelligence on executive talent flows, board compensation dynamics, and placement case studies across the Building Products landscape.';

  const filteredArticles = useMemo(() => {
    if (selectedTag === 'ALL') {
      return curatedArticles;
    }
    return curatedArticles.filter((a) => {
      const isCaseStudy = isCaseStudyArticle(a);

      if (selectedTag === 'CASE STUDIES') {
        return isCaseStudy;
      }
      if (selectedTag === 'INSIGHTS') {
        return !isCaseStudy;
      }
      return true;
    });
  }, [selectedTag, curatedArticles]);

  return (
    <section id="insights" className="py-20 lg:py-28 bg-canvas-light border-b border-steel-300 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <SectionDivider label={sectionLabel} tealAccent align="left" />

        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-6">
          <div>
            <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-navy-900 tracking-tight">
              {sectionTitle}
            </h2>
            <p className="text-sm sm:text-base text-steel-700 mt-2 max-w-2xl">
              {sectionDesc}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex flex-wrap items-center gap-1.5 p-1 bg-steel-100 border border-steel-300">
              {(['ALL', 'CASE STUDIES', 'INSIGHTS'] as const).map((tag) => (
                <button
                  key={tag}
                  onClick={() => {
                    trackEvent('filter_change', 'Insights Filter', tag);
                    setSelectedTag(tag);
                  }}
                  className={`px-3 py-1.5 text-xs font-sans tracking-wider transition-all select-none uppercase font-medium ${
                    selectedTag === tag
                      ? 'bg-navy-900 text-white shadow-sm'
                      : 'text-steel-700 hover:text-navy-900 hover:bg-steel-200/60'
                  }`}
                >
                  {tag === 'ALL' ? 'All' : tag === 'CASE STUDIES' ? 'Case Studies' : 'Insights'}
                </button>
              ))}
            </div>

            <Link
              href="/insights"
              onClick={() => trackEvent('cta_click', 'Navigation', 'View All Intelligence')}
              className="inline-flex items-center gap-1.5 text-xs font-sans font-semibold text-teal-800 hover:text-navy-900 transition-colors px-3 py-2 bg-white border border-steel-300 hover:border-steel-400"
            >
              <span>View All Intelligence</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Insights Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredArticles.map((article, index) => {
            const coverUrl = getArticleCoverUrl(article);
            const coverAlt = getArticleCoverAlt(article);
            const articleKey =
              article.sys?.id ||
              article.slug ||
              (article.title ? `${article.title}-${index}` : `insight-${index}`);

            return (
              <InsightCard
                key={articleKey}
                category={article.category || 'MARKET INTELLIGENCE'}
                readTime={article.readTime || '5 min read'}
                date={article.publishedDate || 'Recent'}
                title={article.title || 'Executive Briefing'}
                excerpt={article.excerpt || ''}
                keyTakeaways={article.keyTakeaways}
                coverImage={coverUrl}
                coverImageAlt={coverAlt}
                href={article.slug ? `/insights/${article.slug}` : '/insights'}
                author={
                  article.author
                    ? {
                        name: (article.author as any).fields?.name || (article.author as any).name || 'Mark Goldsmith',
                        title: (article.author as any).fields?.roleTitle || (article.author as any).title || 'Managing Director, MGH',
                      }
                    : undefined
                }
                onClick={() => {
                  trackInsightView(article.slug || '', article.title || '', article.category || '');
                  if (onReadArticle) onReadArticle(article);
                }}
              />
            );
          })}
        </div>

        {/* Bottom CTA to full Insights archive when curated */}
        {curateForHomepage && normalizedArticles.length > curatedArticles.length && (
          <div className="mt-10 flex justify-center">
            <Link
              href="/insights"
              onClick={() => trackEvent('cta_click', 'Navigation', 'View All Insights Archive')}
              className="inline-flex items-center gap-2 px-6 py-3 text-xs sm:text-sm font-sans font-semibold uppercase tracking-wider bg-navy-900 text-white hover:bg-teal-700 transition-colors border border-navy-900 hover:border-teal-700"
            >
              <span>View All {normalizedArticles.length} Insights &amp; Case Studies</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}

      </div>
    </section>
  );
};
