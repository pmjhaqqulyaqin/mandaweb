import { Helmet } from 'react-helmet-async';
import { useSiteSettings } from '../hooks/api/useSettings';
import { resolveAssetUrl } from '../lib/api';

interface SEOProps {
  title?: string;
  description?: string;
  keywords?: string;
  url?: string;
  imageUrl?: string;
  isArticle?: boolean;
  authorName?: string;
  publishedTime?: string;
  noIndex?: boolean;
}

export const SEO = ({
  title,
  description,
  keywords,
  url,
  imageUrl,
  isArticle = false,
  authorName,
  publishedTime,
  noIndex = false,
}: SEOProps) => {
  const { get } = useSiteSettings();

  const siteName = get('school_name') || 'MAN 2 Lombok Timur';
  const defaultTitle = `${siteName} - Madrasah Berprestasi`;
  const finalTitle = title ? `${title} - ${siteName}` : defaultTitle;

  const defaultDesc =
    get('site_description') ||
    `Website resmi ${siteName}, madrasah berprestasi di bawah naungan Kementerian Agama Kabupaten Lombok Timur. Berlokasi strategis di Kecamatan Wanasaba.`;
  const finalDesc = description || defaultDesc;

  const defaultKeywords =
    get('meta_keywords') ||
    'MAN 2 Lombok Timur, Lombok Timur, Madrasah di Lombok Timur, Madrasah berprestasi, Kementerian Agama Kabupaten Lombok Timur, Wanasaba, man 2 lotim, manda';
  const finalKeywords = keywords ? `${keywords}, ${defaultKeywords}` : defaultKeywords;

  const finalUrl = url || (typeof window !== 'undefined' ? window.location.href : 'https://mandualotim.sch.id');
  const canonicalUrl =
    url ||
    (typeof window !== 'undefined'
      ? `https://mandualotim.sch.id${window.location.pathname === '/' ? '' : window.location.pathname}`
      : 'https://mandualotim.sch.id');

  const logoUrlRaw = get('logo_url');
  const resolvedLogo = logoUrlRaw ? resolveAssetUrl(logoUrlRaw) : '';
  const finalImage = imageUrl ? resolveAssetUrl(imageUrl) : resolvedLogo || 'https://mandualotim.sch.id/hero-building.webp';
  const address = get('address') || 'Jl. Desa Beririjarak Kec. Wanasaba';
  const district = get('district_city') || 'Lombok Timur';
  const province = get('province') || 'Nusa Tenggara Barat';
  const postalCode = get('postal_code') || '83651';
  const phone = get('phone') || undefined;
  const email = get('email') || undefined;

  const schemaOrgJSONLD = isArticle
    ? {
        '@context': 'https://schema.org',
        '@type': 'NewsArticle',
        headline: title || finalTitle,
        description: finalDesc,
        image: [finalImage],
        ...(publishedTime ? { datePublished: publishedTime } : {}),
        author: [{ '@type': 'Person', name: authorName || `Tim Humas ${siteName}` }],
        publisher: {
          '@type': 'EducationalOrganization',
          name: siteName,
          logo: resolvedLogo ? { '@type': 'ImageObject', url: resolvedLogo } : undefined,
        },
        mainEntityOfPage: { '@type': 'WebPage', '@id': finalUrl },
      }
    : {
        '@context': 'https://schema.org',
        '@type': 'EducationalOrganization',
        name: siteName,
        url: 'https://mandualotim.sch.id',
        logo: resolvedLogo || undefined,
        description: finalDesc,
        ...(phone ? { telephone: phone } : {}),
        ...(email ? { email } : {}),
        address: {
          '@type': 'PostalAddress',
          streetAddress: address,
          addressLocality: district,
          addressRegion: province,
          postalCode,
          addressCountry: 'ID',
        },
        sameAs: [
          get('facebook_url') || '',
          get('instagram_url') || '',
          get('twitter_url') || '',
          get('youtube_url') || '',
          get('tiktok_url') || '',
        ].filter(Boolean),
      };

  return (
    <Helmet>
      <title>{finalTitle}</title>
      <link rel="canonical" href={canonicalUrl} />
      {noIndex && <meta name="robots" content="noindex, nofollow" />}
      <meta name="description" content={finalDesc} />
      <meta name="keywords" content={finalKeywords} />
      <meta property="og:type" content={isArticle ? 'article' : 'website'} />
      <meta property="og:url" content={finalUrl} />
      <meta property="og:title" content={finalTitle} />
      <meta property="og:description" content={finalDesc} />
      <meta property="og:image" content={finalImage} />
      <meta property="og:site_name" content={siteName} />
      <meta property="twitter:card" content="summary_large_image" />
      <meta property="twitter:url" content={finalUrl} />
      <meta property="twitter:title" content={finalTitle} />
      <meta property="twitter:description" content={finalDesc} />
      <meta property="twitter:image" content={finalImage} />
      <script type="application/ld+json">{JSON.stringify(schemaOrgJSONLD)}</script>
    </Helmet>
  );
};
