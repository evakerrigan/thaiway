import Link from 'next/link';
import { Container } from '@/shared/ui/container';
import { NAV_ITEMS } from '@/shared/config';

const formatBuildDate = (isoString?: string) => {
  const date = isoString ? new Date(isoString) : new Date();
  return new Intl.DateTimeFormat('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    timeZone: 'Europe/Moscow',
  }).format(date);
};

export const Footer = () => {
  const updatedAt = formatBuildDate(process.env.NEXT_PUBLIC_BUILD_TIME);

  return (
    <footer className="mt-auto bg-ink text-[#E9DFCC]">
      <Container className="flex flex-col gap-8 py-12">
        <div className="flex flex-wrap items-center justify-between gap-6">
          <div>
            <p className="m-0 font-display text-2xl font-bold italic">Тайский путь</p>
            <p className="mt-1.5 text-sm text-[#B9AD99]">Личный путеводитель по Таиланду</p>
          </div>
          <p className="m-0 font-hand text-[26px] text-tape">ไปเที่ยวกัน! — поехали!</p>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-dashed border-[#5E5448] pt-6">
          <nav aria-label="Навигация в подвале">
            <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
              {NAV_ITEMS.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="inline-block py-2 text-[#E9DFCC] hover:text-tape">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <p className="m-0 ml-auto text-xs text-[#B9AD99]/55">Обновлено {updatedAt}</p>
        </div>
      </Container>
    </footer>
  );
};
