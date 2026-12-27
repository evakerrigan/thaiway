/* eslint-disable @next/next/no-img-element */
import fs from 'node:fs';
import path from 'node:path';
import { ImageResponse } from 'next/og';
import { Place } from '@/shared/types';

export const OG_SIZE = { width: 1200, height: 630 };

const MIME_BY_EXT: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
};

/** Возвращает до `limit` локальных путей к фото места (без видео). */
export function getPlaceImagePaths(place: Place, limit = 3): string[] {
  const fromMedia = (place.media ?? [])
    .filter((item) => item.type === 'image')
    .map((item) => item.src);

  if (fromMedia.length > 0) {
    return fromMedia.slice(0, limit);
  }
  if (place.image) {
    return [place.image];
  }
  return [];
}

function readPublicImageAsDataUrl(src: string): string | null {
  const cleanSrc = src.replace(/^\/+/, '');
  const fullPath = path.join(process.cwd(), 'public', cleanSrc);
  if (!fs.existsSync(fullPath)) return null;

  const ext = path.extname(fullPath).toLowerCase();
  const mime = MIME_BY_EXT[ext] ?? 'image/jpeg';
  const base64 = fs.readFileSync(fullPath).toString('base64');
  return `data:${mime};base64,${base64}`;
}

function readFont(filename: string): Buffer {
  return fs.readFileSync(path.join(process.cwd(), 'src/shared/assets/fonts', filename));
}

function fallbackDefaultOgResponse(): Response {
  const buffer = fs.readFileSync(path.join(process.cwd(), 'src/app/opengraph-image.jpg'));
  return new Response(buffer, {
    headers: {
      'Content-Type': 'image/jpeg',
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
}

function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return `${text.slice(0, maxLength - 1).trimEnd()}…`;
}

/**
 * Генерирует открытку-коллаж в стиле «Дневника путешественницы» для превью ссылки.
 * Если у места нет фотографий — возвращает общую картинку сайта `src/app/opengraph-image.jpg`.
 */
export async function createPlaceOgResponse(place: Place): Promise<Response> {
  const photos = getPlaceImagePaths(place, 3)
    .map(readPublicImageAsDataUrl)
    .filter((url): url is string => url !== null);

  if (photos.length === 0) {
    return fallbackDefaultOgResponse();
  }

  const playfair = readFont('PlayfairDisplay.ttf');
  const manrope = readFont('Manrope.ttf');

  const badgeParts = [
    typeof place.rank === 'number' ? `№ ${place.rank}` : null,
    place.region ? place.region.toUpperCase() : null,
  ].filter(Boolean);

  const titleFontSize = place.name.length > 28 ? 44 : 52;
  const description = truncateText(place.description, 155);

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          backgroundColor: '#F5EEE1',
          padding: '36px 44px',
          fontFamily: 'Manrope',
          color: '#2A241D',
          position: 'relative',
        }}
      >
        {/* Внутренняя рамка страницы дневника */}
        <div
          style={{
            width: '100%',
            height: '100%',
            display: 'flex',
            backgroundColor: '#FBF6EC',
            border: '2px dashed #CBBBA2',
            padding: '40px 44px',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          {/* Левая колонка: текст */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              width: '500px',
              height: '100%',
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {badgeParts.length > 0 && (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    marginBottom: '18px',
                  }}
                >
                  {typeof place.rank === 'number' && (
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        backgroundColor: '#B8432A',
                        color: '#FBF6EC',
                        borderRadius: '999px',
                        padding: '6px 16px',
                        fontSize: '18px',
                        fontWeight: 700,
                      }}
                    >
                      № {place.rank}
                    </div>
                  )}
                  {place.region && (
                    <div
                      style={{
                        fontSize: '17px',
                        fontWeight: 700,
                        letterSpacing: '0.12em',
                        color: '#2E6A57',
                      }}
                    >
                      {place.region.toUpperCase()}
                    </div>
                  )}
                </div>
              )}

              <div
                style={{
                  fontFamily: 'Playfair',
                  fontSize: `${titleFontSize}px`,
                  fontWeight: 700,
                  lineHeight: 1.08,
                  color: '#2A241D',
                  marginBottom: '20px',
                }}
              >
                {place.name}
              </div>

              <div
                style={{
                  fontSize: '21px',
                  lineHeight: 1.45,
                  color: '#5E5448',
                }}
              >
                {description}
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                fontSize: '18px',
                color: '#6B5F51',
              }}
            >
              <span style={{ fontFamily: 'Playfair', fontStyle: 'italic', fontSize: '24px', color: '#B8432A' }}>
                Тайский путь
              </span>
              <span>·</span>
              <span>личный путеводитель</span>
            </div>
          </div>

          {/* Правая колонка: коллаж из полароидов */}
          <div
            style={{
              display: 'flex',
              position: 'relative',
              width: '500px',
              height: '470px',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {photos.length === 1 && (
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  backgroundColor: '#FFFFFF',
                  padding: '16px 16px 46px 16px',
                  boxShadow: '0 18px 40px rgba(60, 40, 20, 0.18)',
                  transform: 'rotate(-2deg)',
                  position: 'relative',
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    top: '-14px',
                    left: '140px',
                    width: '110px',
                    height: '28px',
                    backgroundColor: 'rgba(231, 200, 115, 0.85)',
                    transform: 'rotate(2deg)',
                  }}
                />
                <img
                  src={photos[0]}
                  alt=""
                  width={380}
                  height={340}
                  style={{ objectFit: 'cover' }}
                />
              </div>
            )}

            {photos.length === 2 && (
              <div style={{ display: 'flex', position: 'relative', width: '480px', height: '450px' }}>
                <div
                  style={{
                    display: 'flex',
                    position: 'absolute',
                    top: '20px',
                    left: '10px',
                    backgroundColor: '#FFFFFF',
                    padding: '12px 12px 34px 12px',
                    boxShadow: '0 18px 40px rgba(60, 40, 20, 0.18)',
                    transform: 'rotate(-4deg)',
                  }}
                >
                  <img src={photos[0]} alt="" width={270} height={270} style={{ objectFit: 'cover' }} />
                </div>
                <div
                  style={{
                    display: 'flex',
                    position: 'absolute',
                    bottom: '10px',
                    right: '10px',
                    backgroundColor: '#FFFFFF',
                    padding: '12px 12px 34px 12px',
                    boxShadow: '0 18px 40px rgba(60, 40, 20, 0.2)',
                    transform: 'rotate(3deg)',
                  }}
                >
                  <img src={photos[1]} alt="" width={260} height={260} style={{ objectFit: 'cover' }} />
                </div>
              </div>
            )}

            {photos.length >= 3 && (
              <div style={{ display: 'flex', position: 'relative', width: '490px', height: '460px' }}>
                <div
                  style={{
                    display: 'flex',
                    position: 'absolute',
                    top: '18px',
                    left: '0px',
                    backgroundColor: '#FFFFFF',
                    padding: '12px 12px 36px 12px',
                    boxShadow: '0 18px 40px rgba(60, 40, 20, 0.18)',
                    transform: 'rotate(-3deg)',
                  }}
                >
                  <img src={photos[0]} alt="" width={270} height={310} style={{ objectFit: 'cover' }} />
                </div>
                <div
                  style={{
                    display: 'flex',
                    position: 'absolute',
                    top: '10px',
                    right: '8px',
                    backgroundColor: '#FFFFFF',
                    padding: '10px 10px 28px 10px',
                    boxShadow: '0 14px 32px rgba(60, 40, 20, 0.18)',
                    transform: 'rotate(4deg)',
                  }}
                >
                  <img src={photos[1]} alt="" width={195} height={175} style={{ objectFit: 'cover' }} />
                </div>
                <div
                  style={{
                    display: 'flex',
                    position: 'absolute',
                    bottom: '10px',
                    right: '16px',
                    backgroundColor: '#FFFFFF',
                    padding: '10px 10px 28px 10px',
                    boxShadow: '0 14px 32px rgba(60, 40, 20, 0.2)',
                    transform: 'rotate(-2deg)',
                  }}
                >
                  <img src={photos[2]} alt="" width={205} height={180} style={{ objectFit: 'cover' }} />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [
        { name: 'Playfair', data: playfair, style: 'normal', weight: 700 },
        { name: 'Manrope', data: manrope, style: 'normal', weight: 400 },
      ],
    },
  );
}
