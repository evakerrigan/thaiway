import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { TOP_PLACES } from '@/shared/data';
import { ROUTES } from '@/shared/config';
import { SITE } from '@/shared/config/site';
import { PlaceRedirect } from '@/shared/ui/place-redirect';

interface PageProps {
  params: Promise<{ id: string }>;
}

export function generateStaticParams() {
  return TOP_PLACES.map((place) => ({ id: place.id }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const place = TOP_PLACES.find((item) => item.id === id);
  if (!place) return {};

  const url = `${ROUTES.TOP_PLACES}/${place.id}`;
  const fullTitle = `${place.name} · ${SITE.name}`;

  return {
    title: place.name,
    description: place.description,
    alternates: { canonical: url },
    openGraph: {
      type: 'website',
      locale: SITE.locale,
      siteName: SITE.name,
      url,
      title: fullTitle,
      description: place.description,
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description: place.description,
    },
  };
}

export default async function TopPlaceSharePage({ params }: PageProps) {
  const { id } = await params;
  const place = TOP_PLACES.find((item) => item.id === id);
  if (!place) notFound();

  return (
    <PlaceRedirect
      targetHref={`${ROUTES.TOP_PLACES}#place-${place.id}`}
      placeName={place.name}
    />
  );
}
