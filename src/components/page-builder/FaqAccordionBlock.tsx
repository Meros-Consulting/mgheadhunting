import React from 'react';
import Link from 'next/link';
import { FaqAccordionBlockData } from '../../lib/contentful/types';
import { Badge } from '../ui/Badge';
import { SectionDivider } from '../ui/SectionDivider';
import { Plus, Minus, ArrowRight } from 'lucide-react';
import { FaqSchema } from '../seo/JsonLd';

export interface FaqAccordionBlockProps {
  data: FaqAccordionBlockData;
  id?: string;
  maxItems?: number;
  viewAllHref?: string;
  viewAllLabel?: string;
}

export const FaqAccordionBlock: React.FC<FaqAccordionBlockProps> = ({
  data,
  id,
  maxItems,
  viewAllHref,
  viewAllLabel = 'View All FAQs',
}) => {
  const allItems = data.items || [];
  const displayedItems = maxItems && maxItems > 0 ? allItems.slice(0, maxItems) : allItems;
  const hasMore = maxItems ? allItems.length > displayedItems.length : false;

  return (
    <section id={id} className="py-20 bg-canvas-light border-b border-steel-300">
      {/* Structured FAQPage JSON-LD for search engines & AI engines */}
      <FaqSchema items={allItems} />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="mb-12">
          <div className="flex items-center gap-2 mb-3">
            <Badge variant="navy" size="sm">
              {data.sectionLabel || 'PRACTICE PROTOCOL'}
            </Badge>
            <Badge variant="teal" size="sm" dot>
              FAQ &amp; ADVISORY
            </Badge>
          </div>
          
          <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold text-navy-900 uppercase">
            {data.title || 'Frequently Asked Questions'}
          </h2>
          
          {data.description && (
            <p className="text-sm sm:text-base text-steel-600 max-w-3xl mt-3 font-light leading-relaxed">
              {data.description}
            </p>
          )}

          <div className="mt-6">
            <SectionDivider align="left" tealAccent />
          </div>
        </div>

        {/* Native HTML <details>/<summary> Accordion — every answer stays in SSR HTML for AI & search crawlers */}
        <div className="space-y-4">
          {displayedItems.map((item, idx) => (
            <details
              key={idx}
              open={idx === 0}
              className="group border border-steel-300 hover:border-steel-400 open:border-teal-600 open:shadow-sm transition-all duration-200 bg-white"
            >
              <summary className="list-none [&::-webkit-details-marker]:hidden cursor-pointer w-full text-left p-5 sm:p-6 flex items-start justify-between gap-4 focus:outline-none">
                <div className="space-y-1">
                  {item.category && (
                    <span className="text-[10px] font-mono uppercase tracking-wider text-teal-700 block">
                      {item.category}
                    </span>
                  )}
                  <h3 className="font-display text-base sm:text-lg font-bold text-navy-900 block uppercase">
                    {item.question}
                  </h3>
                </div>

                <div
                  className="mt-1 w-6 h-6 flex items-center justify-center border border-steel-300 text-steel-500 group-open:border-teal-600 group-open:bg-teal-50 group-open:text-teal-700 shrink-0 transition-colors"
                  aria-hidden="true"
                >
                  <Plus className="w-3.5 h-3.5 block group-open:hidden" />
                  <Minus className="w-3.5 h-3.5 hidden group-open:block" />
                </div>
              </summary>

              <div className="px-5 pb-6 sm:px-6 sm:pb-6 text-sm text-steel-700 leading-relaxed border-t border-steel-100 pt-4 font-light">
                {item.answer}
              </div>
            </details>
          ))}
        </div>

        {/* Optional CTA to full FAQ page when rendered as a homepage preview */}
        {viewAllHref && (hasMore || allItems.length > 0) && (
          <div className="mt-10 flex justify-center">
            <Link
              href={viewAllHref}
              className="inline-flex items-center gap-2 px-6 py-3 text-xs sm:text-sm font-sans font-semibold uppercase tracking-wider bg-white text-navy-900 hover:bg-navy-900 hover:text-white transition-colors border border-steel-300 hover:border-navy-900"
            >
              <span>
                {hasMore ? `${viewAllLabel} (${allItems.length})` : viewAllLabel}
              </span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}

      </div>
    </section>
  );
};
