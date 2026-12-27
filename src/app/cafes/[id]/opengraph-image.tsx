import { notFound } from 'next/navigation';
import { getPlacesByCategory } from '@/shared/data';
import { createPlaceOgResponse, OG_SIZE } from '@/shared/lib/place-og';

export const size = OG_SIZE;
export const contentType = 'image/png';
export const alt = 'Открытка кафе из путеводителя «Тайский путь»';

const CAFES = getPlacesByCategory('cafe');

export function generateStaticParams() {
  return CAFES.map((place) => ({ id: place.id }));
}

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const place = CAFES.find((item) => item.id === id);
  if (!place) notFound();

  return createPlaceOgResponse(place);
}
