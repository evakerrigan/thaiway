import { notFound } from 'next/navigation';
import { TOP_PLACES } from '@/shared/data';
import { createPlaceOgResponse, OG_SIZE } from '@/shared/lib/place-og';

export const size = OG_SIZE;
export const contentType = 'image/png';
export const alt = 'Открытка места из путеводителя «Тайский путь»';

export function generateStaticParams() {
  return TOP_PLACES.map((place) => ({ id: place.id }));
}

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const place = TOP_PLACES.find((item) => item.id === id);
  if (!place) notFound();

  return createPlaceOgResponse(place);
}
