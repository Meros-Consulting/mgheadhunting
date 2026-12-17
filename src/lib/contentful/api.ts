import { getContentfulClient } from './client';
import {
  AuthorFields,
  SectorSpecialismFields,
  DifferencePillarFields,
  ProcessStepFields,
  InsightArticleFields,
  SiteSettingsFields,
  HeroSectionData,
  SectorMatrixSectionData,
  DifferenceSectionData,
  SearchProcessSectionData,
  InsightsSectionData,
  AboutPartnerSectionData,
  ContactFooterSectionData,
  HomepageEntryFields,
  HomepageContentfulData,
  ModularPageData,
  PageSectionBlock,
  FaqAccordionBlockData,
} from './types';


export * from './fallbacks';
import {
  fallbackSiteSettings,
  fallbackHeroData,
  fallbackSpecialisms,
  fallbackSubDisciplines,
  fallbackDifferencePillars,
  fallbackProcessSteps,
  fallbackInsightArticles,
  fallbackAboutPartnerData,
  fallbackContactFooterData,
  fallbackModularPages,
} from './fallbacks';

// Helper utilities for Insight Articles
export function getArticleCoverAlt(article: InsightArticleFields | any): string {
  const fields = article?.fields || article;
  if (!fields) return 'Insight cover';
  if (fields.coverImageAlt) return fields.coverImageAlt;
  const cover = fields.coverImage as any;
  if (cover?.fields?.altText) return cover.fields.altText;
  if (cover?.fields?.description) return cover.fields.description;
  return fields.title || 'Insight cover';
}

export function getArticleCoverUrl(
  article: InsightArticleFields | any,
  fallback = 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=1600&auto=format&fit=crop'
): string {
  const fields = article?.fields || article;
  if (!fields) return fallback;
  const cover = fields.coverImage as any;
  return cover?.fields?.file?.url || cover?.fields?.image?.fields?.file?.url || fallback;
}

// Helper utilities for Media Assets & Logos
export function getMediaAssetUrl(assetField: any, fallback = ''): string {
  if (!assetField) return fallback;
  const f = assetField.fields || assetField;
  // If it's a mediaAsset wrapper linking to an image asset
  if (f.image?.fields?.file?.url) {
    return f.image.fields.file.url;
  }
  // If it's a direct Contentful asset
  if (f.file?.url) {
    return f.file.url;
  }
  // If string url
  if (typeof assetField === 'string') {
    return assetField;
  }
  return fallback;
}

export function getMediaAssetAlt(assetField: any, fallback = 'Brand Logo'): string {
  if (!assetField) return fallback;
  const f = assetField.fields || assetField;
  if (f.altText) return f.altText;
  if (f.description) return f.description;
  if (f.title) return f.title;
  return fallback;
}

// API Fetchers

export async function fetchSiteSettings(preview = false): Promise<SiteSettingsFields> {
  try {
    const client = getContentfulClient(preview);
    const response = await client.getEntries<any>({
      content_type: 'siteSettings',
      include: 2,
      limit: 1,
    });
    if (response.items && response.items.length > 0) {
      const fields = response.items[0].fields as any;
      const rawNavLinks = Array.isArray(fields.navLinks) ? fields.navLinks : fallbackSiteSettings.navLinks;
      const filteredNavLinks = rawNavLinks.filter(
        (link: any) =>
          !link?.label?.toLowerCase().includes('about') &&
          link?.href !== '/about' &&
          link?.href !== '#about'
      );
      return {
        ...fallbackSiteSettings,
        ...(fields as unknown as Partial<SiteSettingsFields>),
        navLinks: filteredNavLinks,
        mainLogoAlt: getMediaAssetAlt(fields.mainLogo, 'MG Headhunting Logo'),
        mainLogoDarkAlt: getMediaAssetAlt(fields.mainLogoDark, 'MG Headhunting Logo'),
        miniLogoAlt: getMediaAssetAlt(fields.miniLogo, 'MG Headhunting Monogram'),
      };
    }
  } catch (err) {
    console.warn('[Contentful API] Using fallback site settings:', err);
  }
  return fallbackSiteSettings;
}

export async function fetchSectorSpecialisms(preview = false): Promise<SectorSpecialismFields[]> {
  try {
    const client = getContentfulClient(preview);
    const response = await client.getEntries<any>({
      content_type: 'sectorSpecialism',
      order: ['fields.order', 'fields.title'] as any,
    });
    if (response.items && response.items.length > 0) {
      return response.items.map((item) => item.fields as unknown as SectorSpecialismFields);
    }
  } catch (err) {
    console.warn('[Contentful API] Using fallback sector specialisms:', err);
  }
  return fallbackSpecialisms;
}

export async function fetchDifferencePillars(preview = false): Promise<DifferencePillarFields[]> {
  try {
    const client = getContentfulClient(preview);
    const response = await client.getEntries<any>({
      content_type: 'differencePillar',
      order: ['fields.order', 'fields.title'] as any,
    });
    if (response.items && response.items.length > 0) {
      return response.items.map((item) => item.fields as unknown as DifferencePillarFields);
    }
  } catch (err) {
    console.warn('[Contentful API] Using fallback difference pillars:', err);
  }
  return fallbackDifferencePillars;
}

export async function fetchProcessSteps(preview = false): Promise<ProcessStepFields[]> {
  try {
    const client = getContentfulClient(preview);
    const response = await client.getEntries<any>({
      content_type: 'processStep',
      order: ['fields.order', 'fields.stepNumber'] as any,
    });
    if (response.items && response.items.length > 0) {
      return response.items.map((item) => item.fields as unknown as ProcessStepFields);
    }
  } catch (err) {
    console.warn('[Contentful API] Using fallback process steps:', err);
  }
  return fallbackProcessSteps;
}

export async function fetchInsightArticles(preview = false): Promise<any[]> {
  try {
    const client = getContentfulClient(preview);
    const response = await client.getEntries<any>({
      content_type: 'insightArticle',
      include: 2,
    });
    if (response.items && response.items.length > 0) {
      return response.items;
    }
  } catch (err) {
    console.warn('[Contentful API] Using fallback insight articles:', err);
  }
  return fallbackInsightArticles.map((fallback) => ({
    sys: (fallback as any).sys || { id: (fallback as any).sys?.id || `fallback-${fallback.slug}`, type: 'Entry' },
    fields: fallback,
    ...fallback,
  }));
}

export async function fetchInsightBySlug(slug: string, preview = false): Promise<any | null> {
  try {
    const client = getContentfulClient(preview);
    const response = await client.getEntries<any>({
      content_type: 'insightArticle',
      'fields.slug': slug,
      include: 2,
      limit: 1,
    });
    if (response.items && response.items.length > 0) {
      return response.items[0];
    }
  } catch (err) {
    console.warn(`[Contentful API] fetchInsightBySlug(${slug}) error:`, err);
  }
  const fallback = fallbackInsightArticles.find((a) => a.slug === slug);
  if (fallback) {
    return {
      sys: (fallback as any).sys || { id: (fallback as any).sys?.id || `fallback-${fallback.slug}`, type: 'Entry' },
      fields: fallback,
      ...fallback,
    };
  }
  return null;
}

export async function fetchFaqAccordionData(preview = false): Promise<FaqAccordionBlockData | null> {
  try {
    const client = getContentfulClient(preview);

    // 1. Prefer the FAQ accordion block embedded in the modularPage with slug 'faq'
    const pageResponse = await client.getEntries<any>({
      content_type: 'modularPage',
      'fields.slug': 'faq',
      include: 4,
      limit: 1,
    });

    if (pageResponse.items && pageResponse.items.length > 0) {
      const rawSections = Array.isArray((pageResponse.items[0].fields as any)?.sections)
        ? (pageResponse.items[0].fields as any).sections
        : [];
      for (const rawSection of rawSections) {
        const normalized = normalizeSectionBlock(rawSection);
        if (normalized && normalized.type === 'faqAccordion' && normalized.items.length > 0) {
          return normalized;
        }
      }
    }

    // 2. Otherwise check standalone blockFaqAccordion entries
    const blockResponse = await client.getEntries<any>({
      content_type: 'blockFaqAccordion',
      include: 2,
      limit: 1,
    });

    if (blockResponse.items && blockResponse.items.length > 0) {
      const normalized = normalizeSectionBlock(blockResponse.items[0]);
      if (normalized && normalized.type === 'faqAccordion' && normalized.items.length > 0) {
        return normalized;
      }
    }
  } catch (err) {
    console.warn('[Contentful API] fetchFaqAccordionData error, falling back:', err);
  }

  // 3. Fallback to local FAQ modular page definition
  const fallbackFaqPage = fallbackModularPages['faq'];
  if (fallbackFaqPage) {
    const faqSection = fallbackFaqPage.sections.find(
      (sec): sec is FaqAccordionBlockData => sec.type === 'faqAccordion'
    );
    if (faqSection && faqSection.items.length > 0) {
      return faqSection;
    }
  }

  return null;
}

export async function fetchHomepageData(preview = false): Promise<HomepageContentfulData> {
  const [siteSettings, specialisms, pillars, steps, articles, faq] = await Promise.all([
    fetchSiteSettings(preview),
    fetchSectorSpecialisms(preview),
    fetchDifferencePillars(preview),
    fetchProcessSteps(preview),
    fetchInsightArticles(preview),
    fetchFaqAccordionData(preview),
  ]);

  let cmsData: Partial<HomepageEntryFields> = {};
  try {
    const client = getContentfulClient(preview);
    const response = await client.getEntries<any>({
      content_type: 'homepage',
      limit: 1,
      include: 2,
    });
    if (response.items && response.items.length > 0) {
      cmsData = response.items[0].fields as unknown as HomepageEntryFields;
    }
  } catch (err) {
    console.warn('[Contentful API] fetchHomepageData error, falling back to local strings:', err);
  }

  const aboutPartnerBlockFields = cmsData.aboutPartnerBlock?.fields || {};
  const contactFooterBlockFields = cmsData.contactFooterBlock?.fields || {};

  return {
    siteSettings,
    hero: {
      badgeOverline: cmsData.heroBadgeOverline || fallbackHeroData.badgeOverline,
      badgeCategory: cmsData.heroBadgeCategory || fallbackHeroData.badgeCategory,
      headline: cmsData.heroHeadline || fallbackHeroData.headline,
      highlightedPhrase: cmsData.heroHighlightedPhrase || fallbackHeroData.highlightedPhrase,
      subtitle: cmsData.heroSubtitle || fallbackHeroData.subtitle,
      keyValues: cmsData.heroKeyValues || fallbackHeroData.keyValues,
      ctaPrimaryText: cmsData.heroCtaPrimaryText || fallbackHeroData.ctaPrimaryText,
      ctaSecondaryText: cmsData.heroCtaSecondaryText || fallbackHeroData.ctaSecondaryText,
      complianceNotice: cmsData.heroComplianceNotice || fallbackHeroData.complianceNotice,
      partnerName: cmsData.heroPartnerName || fallbackHeroData.partnerName,
      partnerTitle: cmsData.heroPartnerTitle || fallbackHeroData.partnerTitle,
      partnerBio: cmsData.heroPartnerBio || fallbackHeroData.partnerBio,
      metricPlacements: cmsData.heroMetricPlacements || fallbackHeroData.metricPlacements,
      metricTenure: cmsData.heroMetricTenure || fallbackHeroData.metricTenure,
      metricRetention: cmsData.heroMetricRetention || fallbackHeroData.metricRetention,
      metricCoverage: cmsData.heroMetricCoverage || fallbackHeroData.metricCoverage,
    },
    sectorMatrix: {
      sectionLabel: cmsData.sectorMatrixSectionLabel || 'Sector Specialism Matrix',
      title: cmsData.sectorMatrixTitle || 'Core Practice Matrix',
      description: cmsData.sectorMatrixDescription || 'Specialized search focused exclusively on executive roles across manufacturing, distribution, and contracting in the Building Products & Construction materials ecosystem.',
      subDisciplines: cmsData.sectorMatrixSubDisciplines || fallbackSubDisciplines,
      specialisms,
    },
    difference: {
      sectionLabel: cmsData.differenceSectionLabel || 'The MGH Difference',
      title: cmsData.differenceTitle || 'Engineered Executive Search vs Recruitment Clichés',
      description: cmsData.differenceDescription || 'Why CEOs, Private Equity investors, and Board Chairs choose MG Headhunting over generic recruitment agencies.',
      assuranceTitle: cmsData.differenceAssuranceTitle || '100% Commitment to Mandate Completion',
      assuranceDescription: cmsData.differenceAssuranceDescription || 'Unlike transactional agents who drop searches when difficult, MGH guarantees persistence until the exact candidate profile is secured.',
      candidateQualityTitle: cmsData.differenceCandidateQualityTitle || 'Candidate quality',
      candidateQualityText: cmsData.differenceCandidateQualityText || 'Targeted approach to top 5% performers who are not on job boards.',
      replacementGuaranteeTitle: cmsData.differenceReplacementGuaranteeTitle || 'Replacement guarantee',
      replacementGuaranteeText: cmsData.differenceReplacementGuaranteeText || 'Full 12-month candidate replacement warranty on executive placements.',
      pillars,
    },
    process: {
      sectionLabel: cmsData.processSectionLabel || 'Search Methodology',
      title: cmsData.processTitle || 'The 5-Stage Search Blueprint',
      description: cmsData.processDescription || 'A disciplined, milestone-driven framework designed to identify, attract, and secure top-tier executive leadership without disruption.',
      steps: (() => {
        // Prefer the homepage-linked processSteps references (max 5, editable inline)
        if (Array.isArray(cmsData.processSteps) && cmsData.processSteps.length > 0) {
          const inline = cmsData.processSteps
            .slice(0, 5)
            .map((entry: any) => {
              const f = entry?.fields || entry;
              if (!f?.title) return null;
              return {
                stepNumber: f.stepNumber || '',
                phaseName: f.phaseName || '',
                title: f.title || '',
                timeline: f.timeline || '',
                description: f.description || '',
                deliverable: f.deliverable || '',
                order: f.order,
              } as ProcessStepFields;
            })
            .filter((s): s is ProcessStepFields => s !== null);
          if (inline.length > 0) return inline;
        }
        // Fallback: globally fetched processStep entries
        return steps;
      })(),
    },
    insights: {
      sectionLabel: cmsData.insightsSectionLabel || 'Market Intelligence',
      title: cmsData.insightsTitle || 'Executive Briefings & Market Insights',
      description: cmsData.insightsDescription || 'Proprietary intelligence on executive talent flows, board compensation dynamics, and regulatory shifts across the Building Products landscape.',
      reportBannerCategory: cmsData.insightsReportBannerCategory || 'Special Research Publication',
      reportBannerTitle: cmsData.insightsReportBannerTitle || '2026/2027 Building Products Executive Salary & Retention Benchmark',
      reportBannerDescription: cmsData.insightsReportBannerDescription || 'Comprehensive compensation analysis covering 400+ board appointments across UK & European manufacturing, merchants, and fabricators.',
      reportBannerCtaText: cmsData.insightsReportBannerCtaText || 'Request Confidential Report',
      articles,
    },
    faq: faq || undefined,
    aboutPartner: {
      sectionLabel: aboutPartnerBlockFields.sectionLabel || fallbackAboutPartnerData.sectionLabel,
      badge: aboutPartnerBlockFields.badge || fallbackAboutPartnerData.badge,
      badgeSecondary: aboutPartnerBlockFields.badgeSecondary || fallbackAboutPartnerData.badgeSecondary,
      headline: aboutPartnerBlockFields.headline || fallbackAboutPartnerData.headline,
      partnerName: aboutPartnerBlockFields.partnerName || fallbackAboutPartnerData.partnerName,
      partnerRole: aboutPartnerBlockFields.partnerRole || fallbackAboutPartnerData.partnerRole,
      partnerPracticeTenure: aboutPartnerBlockFields.partnerPracticeTenure || fallbackAboutPartnerData.partnerPracticeTenure,
      partnerSpecialization: aboutPartnerBlockFields.partnerSpecialization || fallbackAboutPartnerData.partnerSpecialization,
      partnerPlacementLevel: aboutPartnerBlockFields.partnerPlacementLevel || fallbackAboutPartnerData.partnerPlacementLevel,
      partnerEmail: aboutPartnerBlockFields.partnerEmail || fallbackAboutPartnerData.partnerEmail,
      partnerLinkedinUrl: aboutPartnerBlockFields.partnerLinkedinUrl || fallbackAboutPartnerData.partnerLinkedinUrl,
      paragraphs: aboutPartnerBlockFields.paragraphs || fallbackAboutPartnerData.paragraphs,
      credentialsChecklist: aboutPartnerBlockFields.credentialsChecklist || fallbackAboutPartnerData.credentialsChecklist,
    },
    contactFooter: {
      bannerOverline: contactFooterBlockFields.overline || fallbackContactFooterData.bannerOverline,
      bannerTitle: contactFooterBlockFields.title || fallbackContactFooterData.bannerTitle,
      bannerSubtitle: contactFooterBlockFields.description || fallbackContactFooterData.bannerSubtitle,
      bannerCtaText: contactFooterBlockFields.primaryCtaText || fallbackContactFooterData.bannerCtaText,
      ndaTitle:
        contactFooterBlockFields.ndaTitle === 'Modular Placement Disclosure Protocol'
          ? 'Assignment Disclosure Protocol'
          : contactFooterBlockFields.ndaTitle || fallbackContactFooterData.ndaTitle,
      ndaStatement: contactFooterBlockFields.ndaNotice || fallbackContactFooterData.ndaStatement,
      siteDescription: contactFooterBlockFields.siteDescription || fallbackContactFooterData.siteDescription,
      directDeskEmail: contactFooterBlockFields.email || siteSettings.primaryEmail,
      responseGuarantee: contactFooterBlockFields.responseGuarantee || fallbackContactFooterData.responseGuarantee,
      navLinks: siteSettings.navLinks,
      footerSpecialisms: siteSettings.footerSpecialisms,
      footerSubSectors: siteSettings.footerSubSectors,
      headquarters: contactFooterBlockFields.headquarters || siteSettings.headquarters || fallbackContactFooterData.headquarters,
      complianceNotice: siteSettings.icoRegistrationNumber || fallbackContactFooterData.complianceNotice,
      copyright: siteSettings.copyrightText || fallbackContactFooterData.copyright,
      linkedinUrl:
        siteSettings.linkedinUrl &&
        !/^https?:\/\/(www\.)?linkedin\.com\/?$/i.test(siteSettings.linkedinUrl.trim())
          ? siteSettings.linkedinUrl
          : fallbackContactFooterData.linkedinUrl,
      logoDarkUrl: getMediaAssetUrl(siteSettings.mainLogoDark || siteSettings.mainLogo),
      logoDarkAlt: siteSettings.mainLogoDarkAlt || siteSettings.mainLogoAlt,
      logoUrl: getMediaAssetUrl(siteSettings.mainLogo),
      logoAlt: siteSettings.mainLogoAlt,
    },
  };
}

// -------------------------------------------------------------
// MODULAR PAGE BUILDER FETCHERS & NORMALIZERS
// -------------------------------------------------------------

export function normalizeSectionBlock(rawBlock: any): PageSectionBlock | null {
  if (!rawBlock) return null;

  // 1. If it's already a plain object with a valid type (legacy JSON or fallback)
  if (rawBlock.type && typeof rawBlock.type === 'string' && !rawBlock.sys?.contentType) {
    return rawBlock as PageSectionBlock;
  }

  // 2. If it's a Contentful Entry with sys.contentType
  const contentTypeId = rawBlock.sys?.contentType?.sys?.id;
  const f = rawBlock.fields || rawBlock;

  switch (contentTypeId) {
    case 'blockPageHeader': {
      let breadcrumbs: Array<{ label: string; href?: string }> | undefined;
      if (Array.isArray(f.breadcrumbs)) {
        breadcrumbs = f.breadcrumbs.map((b: any) => {
          if (typeof b === 'string') {
            if (b.includes(':')) {
              const [label, href] = b.split(':');
              return { label: label.trim(), href: href.trim() };
            }
            return { label: b, href: '#' };
          }
          if (typeof b === 'object' && b.label) return b;
          return { label: String(b) };
        });
      }
      return {
        type: 'pageHeader',
        badge: f.badge,
        overline: f.overline,
        title: f.title || '',
        highlightedPhrase: f.highlightedPhrase,
        subtitle: f.subtitle,
        coordinate: f.coordinate,
        breadcrumbs,
      };
    }

    case 'blockMetricsStats': {
      const stats = Array.isArray(f.stats)
        ? f.stats.map((s: any) => {
            const sf = s.fields || s;
            return {
              label: sf.label || '',
              value: sf.value || '',
              description: sf.description || '',
              tag: sf.tag,
            };
          })
        : undefined;
      return {
        type: 'metricsStats',
        sectionLabel: f.sectionLabel,
        title: f.title || '',
        subtitle: f.subtitle,
        stats,
      };
    }

    case 'blockFaqAccordion': {
      const items = Array.isArray(f.items)
        ? f.items.map((i: any) => {
            const itemF = i.fields || i;
            return {
              category: itemF.category,
              question: itemF.question || '',
              answer: itemF.answer || '',
            };
          })
        : [];
      return {
        type: 'faqAccordion',
        sectionLabel: f.sectionLabel,
        title: f.title || '',
        description: f.description,
        items,
      };
    }

    case 'blockCtaBanner': {
      return {
        type: 'ctaBanner',
        variant: f.variant || 'navy',
        overline: f.overline,
        title: f.title || '',
        description: f.description,
        primaryCtaText: f.primaryCtaText,
        primaryCtaAction: f.primaryCtaAction,
        primaryCtaHref: f.primaryCtaHref,
        secondaryCtaText: f.secondaryCtaText,
        secondaryCtaHref: f.secondaryCtaHref,
        guaranteeNotice: f.guaranteeNotice,
      };
    }

    case 'blockEditorialRichText': {
      return {
        type: 'editorialRichText',
        sectionLabel: f.sectionLabel,
        title: f.title,
        subtitle: f.subtitle,
        layout: f.layout || 'sidebar',
        leadParagraph: f.leadParagraph,
        quoteCallout: f.quoteText
          ? {
              quote: f.quoteText,
              attribution: f.quoteAuthor || 'Mark Goldsmith',
              role: f.quoteRole || 'Managing Partner',
            }
          : undefined,
        keyTakeaways: f.keyTakeaways,
      };
    }

    case 'blockContactDesk': {
      return {
        type: 'contactDesk',
        sectionLabel: f.sectionLabel,
        title: f.title || '',
        description: f.description,
        email: f.email,
        phone: f.phone,
        headquarters: f.headquarters,
        ndaNotice: f.ndaNotice,
      };
    }

    case 'blockSectorGrid': {
      return {
        type: 'sectorGrid',
        sectionLabel: f.sectionLabel,
        title: f.title,
        description: f.description,
      };
    }

    case 'blockDifferencePillars': {
      return {
        type: 'differencePillars',
        sectionLabel: f.sectionLabel,
        title: f.title,
        description: f.description,
      };
    }

    case 'blockProcessTimeline': {
      return {
        type: 'processTimeline',
        sectionLabel: f.sectionLabel,
        title: f.title,
        description: f.description,
      };
    }

    case 'blockTeamProfile': {
      return {
        type: 'teamProfile',
        sectionLabel: f.sectionLabel,
        badge: f.badge,
        badgeSecondary: f.badgeSecondary,
        headline: f.headline || '',
        partnerName: f.partnerName || 'Mark Goldsmith',
        partnerRole: f.partnerRole || 'Founder & Managing Partner',
        partnerPracticeTenure: f.partnerPracticeTenure,
        partnerSpecialization: f.partnerSpecialization,
        partnerPlacementLevel: f.partnerPlacementLevel,
        partnerEmail: f.partnerEmail,
        partnerLinkedinUrl: f.partnerLinkedinUrl,
        paragraphs: f.paragraphs,
        credentialsChecklist: f.credentialsChecklist,
      };
    }

    case 'blockInsightsTeaser': {
      return {
        type: 'insightsTeaser',
        sectionLabel: f.sectionLabel,
        title: f.title,
        description: f.description,
      };
    }

    case 'blockHero': {
      return {
        type: 'hero',
        badgeCategory: f.badge,
        headline: f.title || '',
        subtitle: f.description,
      };
    }

    case 'blockExecutiveSummary': {
      return {
        type: 'executiveSummary',
        overline: f.overline,
        title: f.title,
        directAnswer: f.directAnswer || f.summary || '',
        keyPoints: f.keyPoints,
        citationSource: f.citationSource,
      };
    }

    default:
      if (f.type) {
        return f as PageSectionBlock;
      }
      return null;
  }
}

export async function fetchModularPageBySlug(slug: string, preview = false): Promise<ModularPageData | null> {
  const [siteSettings, specialisms, pillars, steps, articles] = await Promise.all([
    fetchSiteSettings(preview),
    fetchSectorSpecialisms(preview),
    fetchDifferencePillars(preview),
    fetchProcessSteps(preview),
    fetchInsightArticles(preview),
  ]);

  try {
    const client = getContentfulClient(preview);
    const response = await client.getEntries<any>({
      content_type: 'modularPage',
      'fields.slug': slug,
      include: 4,
      limit: 1,
    });

    if (response.items && response.items.length > 0) {
      const entry = response.items[0];
      const fields = entry.fields as any;
      const rawSections = Array.isArray(fields.sections) ? fields.sections : [];
      const parsedSections: PageSectionBlock[] = rawSections
        .map(normalizeSectionBlock)
        .filter((sec: PageSectionBlock | null): sec is PageSectionBlock => sec !== null);

      // Hydrate dynamically if any section relies on global data
      const hydratedSections = parsedSections.map((sec: PageSectionBlock): PageSectionBlock => {
        if (sec.type === 'sectorGrid') {
          return { ...sec, specialisms: sec.specialisms || specialisms };
        }
        if (sec.type === 'differencePillars') {
          return { ...sec, pillars: sec.pillars || pillars };
        }
        if (sec.type === 'processTimeline') {
          return { ...sec, steps: sec.steps || steps };
        }
        if (sec.type === 'insightsTeaser') {
          return { ...sec, articles: sec.articles || articles };
        }
        return sec;
      });

      return {
        title: (fields.title as string) || slug,
        slug: (fields.slug as string) || slug,
        metaTitle: fields.metaTitle ? (fields.metaTitle as string) : undefined,
        metaDescription: fields.metaDescription ? (fields.metaDescription as string) : undefined,
        showHeader: fields.showHeader !== false,
        showFooter: fields.showFooter !== false,
        sections: hydratedSections,
        siteSettings,
      };
    }
  } catch (err) {
    console.warn(`[Contentful API] fetchModularPageBySlug(${slug}) error:`, err);
  }



  // Fallback data lookup
  const fallback = fallbackModularPages[slug];
  if (fallback) {
    // Populate dynamic items into sections if needed
    const hydratedSections = fallback.sections.map((sec) => {
      if (sec.type === 'sectorGrid') {
        return { ...sec, specialisms: sec.specialisms || specialisms };
      }
      if (sec.type === 'differencePillars') {
        return { ...sec, pillars: sec.pillars || pillars };
      }
      if (sec.type === 'processTimeline') {
        return { ...sec, steps: sec.steps || steps };
      }
      if (sec.type === 'insightsTeaser') {
        return { ...sec, articles: sec.articles || articles };
      }
      return sec;
    });

    return {
      ...fallback,
      sections: hydratedSections,
      siteSettings,
    };
  }

  return null;
}

export async function fetchAllModularPageSlugs(preview = false): Promise<string[]> {
  const staticSlugs = Object.keys(fallbackModularPages);

  try {
    const client = getContentfulClient(preview);
    const response = await client.getEntries<any>({
      content_type: 'modularPage',
      select: ['fields.slug'],
      limit: 100,
    });

    if (response.items && response.items.length > 0) {
      const remoteSlugs = response.items
        .map((item) => item.fields?.slug)
        .filter((s): s is string => typeof s === 'string' && s.length > 0);
      return Array.from(new Set([...staticSlugs, ...remoteSlugs]));
    }
  } catch (err) {
    console.warn('[Contentful API] fetchAllModularPageSlugs error:', err);
  }

  return staticSlugs;
}

