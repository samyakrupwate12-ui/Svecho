import type { Metadata } from 'next';

export const SITE_URL = 'https://www.svecho.in';
export const SITE_DESCRIPTION = 'Help customers share honest Google reviews with Svecho QR codes and AI-assisted drafts in English, Hindi and Marathi. Built for local businesses.';

export function publicPageMetadata(title: string, description: string, path: string): Metadata {
  const url = new URL(path, SITE_URL).toString();
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: 'website', siteName: 'Svecho', locale: 'en_IN',
      title, description, url,
      images: [{ url: `${SITE_URL}/opengraph-image`, width: 1200, height: 630, alt: 'Svecho by Svest — honest customer reviews' }],
    },
    twitter: {
      card: 'summary_large_image', title, description,
      images: [`${SITE_URL}/opengraph-image`],
    },
  };
}
