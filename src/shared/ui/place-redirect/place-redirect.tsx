'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Container } from '@/shared/ui/container';

interface PlaceRedirectProps {
  targetHref: string;
  placeName: string;
}

/**
 * Перенаправляет посетителя на страницу списка к нужной карточке.
 * Боты (Telegram, WhatsApp и т.д.) не выполняют JS, поэтому получают
 * метаданные и opengraph-image прямо с этой страницы.
 */
export const PlaceRedirect = ({ targetHref, placeName }: PlaceRedirectProps) => {
  const router = useRouter();

  useEffect(() => {
    router.replace(targetHref);
  }, [router, targetHref]);

  return (
    <Container className="flex flex-1 items-center justify-center py-24">
      <div className="max-w-md border border-dashed border-line bg-paper-light p-8 text-center shadow-paper">
        <p className="m-0 font-display text-2xl font-bold text-ink">{placeName}</p>
        <p className="mt-3 text-sm text-ink-soft">Открываем место в путеводителе…</p>
        <Link
          href={targetHref}
          className="mt-6 inline-block rounded-full bg-terracotta px-6 py-3 text-sm font-bold text-paper-light transition-colors hover:bg-terracotta-hover"
        >
          Перейти к месту
        </Link>
      </div>
    </Container>
  );
};
