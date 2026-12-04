/** @jsxRuntime automatic */
/** @jsxImportSource react */

import { ImageResponse } from '@vercel/og';
import type { CSSProperties } from 'react';

// Deployed as a Vercel Function on the Node.js runtime. The Edge runtime's
// dependency allowlist does not include satori/resvg, but the Node runtime
// bundles them normally and produces the same PNG response.

const WIDTH = 1200;
const HEIGHT = 630;
const MAX_LABEL_LENGTH = 64;
const CACHE_CONTROL = 'public, max-age=0, s-maxage=86400, stale-while-revalidate=604800';

const colors = {
  ink: '#070a13',
  panel: '#0d1424',
  metal: '#142239',
  cyan: '#62f4ff',
  violet: '#ad7bff',
  white: '#f3f7ff',
  muted: '#a8b5cc',
};

type Variant = 'win' | 'stumped' | 'challenge';

/**
 * Keep the renderer self-contained: printable ASCII avoids runtime emoji/font
 * downloads that could otherwise leak a user-supplied label to a third party.
 * JSX renders the returned value as text, never as markup.
 */
function cleanLabel(value: string | null): string {
  if (!value) return '';

  const boundedInput = Array.from(value).slice(0, 256).join('');
  const ascii = boundedInput
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\x20-\x7e]/g, '')
    .replace(/[<>&"'`\\]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (ascii.length <= MAX_LABEL_LENGTH) return ascii;

  const shortened = ascii.slice(0, MAX_LABEL_LENGTH - 3);
  const lastSpace = shortened.lastIndexOf(' ');
  const wordBoundary = lastSpace >= 36 ? lastSpace : shortened.length;
  return `${shortened.slice(0, wordBoundary).trimEnd()}...`;
}

function cleanQuestionCount(value: string | null): number | undefined {
  // Techinator games end after at most 20 questions. Reject rather than clamp
  // invalid counts so a malformed URL cannot make a false numeric claim.
  if (!value || !/^(?:[1-9]|1\d|20)$/.test(value)) return undefined;
  return Number(value);
}

function cleanVariant(value: string | null, hasLabel: boolean): Variant {
  if (value === 'win' || value === 'stumped' || value === 'challenge') return value;
  return hasLabel ? 'win' : 'challenge';
}

function questionClause(count: number | undefined, preposition: 'in' | 'after'): string {
  if (count === undefined) return '';
  return ` ${preposition} ${count} ${count === 1 ? 'question' : 'questions'}`;
}

function cardCopy(variant: Variant, label: string, count: number | undefined) {
  if (variant === 'win') {
    return {
      eyebrow: 'GUESS COMPLETE',
      headline: label
        ? `Techinator guessed ${label}${questionClause(count, 'in')}. Can you stump it?`
        : `Techinator guessed your tech pick${questionClause(count, 'in')}. Can you stump it?`,
      subline: 'Think you can pick something it will not guess?',
    };
  }

  if (variant === 'stumped') {
    return {
      eyebrow: 'STUMPED THIS ROUND',
      headline: label
        ? `You stumped Techinator with ${label}${questionClause(count, 'after')}. Challenge a friend.`
        : `You stumped Techinator${questionClause(count, 'after')}. Your tech pick wins this round.`,
      subline: 'Put a friend to the test with a challenge link.',
    };
  }

  return {
    eyebrow: 'YOUR TURN TO PLAY',
    headline: label
      ? `Can Techinator guess ${label}? Take the challenge and find out.`
      : 'Think of a technologist, tool, language, company or product. Can you stump Techinator?',
    subline: 'Answer up to 20 questions. No account needed.',
  };
}

function RobotGenie({ variant }: { variant: Variant }) {
  const accent = variant === 'stumped' ? colors.violet : colors.cyan;
  const eyeHeight = variant === 'win' ? 17 : variant === 'stumped' ? 36 : 27;
  const eyeTop = variant === 'win' ? 207 : variant === 'stumped' ? 195 : 200;

  const base: CSSProperties = { display: 'flex', position: 'absolute' };

  return (
    <div style={{ display: 'flex', position: 'relative', width: 340, height: 440, fontFamily: 'geist' }}>
      <div style={{ ...base, left: 12, top: 42, width: 316, height: 316, border: '1px solid #263754', borderRadius: 158 }} />
      <div style={{ ...base, left: 25, top: 55, width: 290, height: 290, border: '1px dashed #344466', borderRadius: 145 }} />
      <div style={{ ...base, left: 31, top: 115, width: 8, height: 8, backgroundColor: colors.cyan, borderRadius: 4 }} />
      <div style={{ ...base, left: 302, top: 250, width: 10, height: 10, backgroundColor: colors.violet, borderRadius: 5 }} />

      <div style={{ ...base, left: 168, top: 34, width: 4, height: 40, backgroundColor: accent }} />
      <div style={{ ...base, left: 158, top: 19, width: 24, height: 24, backgroundColor: colors.violet, border: `3px solid ${colors.cyan}`, borderRadius: 12 }} />

      <div style={{ ...base, left: 64, top: 70, width: 212, height: 92, backgroundColor: '#281c49', border: `3px solid ${colors.violet}`, borderRadius: '110px 110px 32px 32px' }} />
      <div style={{ ...base, left: 86, top: 98, width: 168, height: 4, backgroundColor: colors.cyan, borderRadius: 2 }} />
      <div style={{ ...base, left: 102, top: 119, width: 136, height: 3, backgroundColor: colors.violet, borderRadius: 2 }} />
      <div style={{ ...base, left: 159, top: 74, width: 23, height: 23, backgroundColor: accent, border: '3px solid #d7fbff', transform: 'rotate(45deg)' }} />
      <div style={{ ...base, left: 93, top: 84, width: 8, height: 8, backgroundColor: colors.cyan, borderRadius: 4 }} />
      <div style={{ ...base, left: 238, top: 84, width: 8, height: 8, backgroundColor: colors.violet, borderRadius: 4 }} />

      <div style={{ ...base, left: 45, top: 165, width: 38, height: 68, backgroundColor: colors.metal, border: `3px solid ${colors.cyan}`, borderRadius: 19 }} />
      <div style={{ ...base, left: 257, top: 165, width: 38, height: 68, backgroundColor: colors.metal, border: `3px solid ${colors.violet}`, borderRadius: 19 }} />
      <div style={{ ...base, left: 64, top: 132, width: 212, height: 181, backgroundColor: colors.metal, border: `3px solid ${accent}`, borderRadius: 66 }} />
      <div style={{ ...base, left: 85, top: 158, width: 170, height: 116, backgroundColor: colors.ink, border: '2px solid #2c3d5b', borderRadius: 45 }} />

      <div style={{ ...base, left: 115, top: 183, width: 45, height: 4, backgroundColor: colors.violet, borderRadius: 2, transform: variant === 'win' ? 'rotate(8deg)' : 'rotate(-6deg)' }} />
      <div style={{ ...base, left: 181, top: 183, width: 45, height: 4, backgroundColor: colors.violet, borderRadius: 2, transform: variant === 'win' ? 'rotate(-8deg)' : 'rotate(6deg)' }} />
      <div style={{ ...base, left: 119, top: eyeTop, width: 36, height: eyeHeight, backgroundColor: accent, border: '3px solid #d7fbff', borderRadius: 18 }} />
      <div style={{ ...base, left: 185, top: eyeTop, width: 36, height: eyeHeight, backgroundColor: accent, border: '3px solid #d7fbff', borderRadius: 18 }} />

      {variant === 'stumped' ? (
        <div style={{ ...base, left: 156, top: 243, width: 28, height: 25, border: `4px solid ${accent}`, borderRadius: 15 }} />
      ) : (
        <div style={{ ...base, left: 146, top: 237, width: 48, height: 25, borderBottom: `4px solid ${accent}`, borderRadius: '0 0 38px 38px' }} />
      )}

      <div style={{ ...base, left: 143, top: 302, width: 54, height: 27, backgroundColor: colors.metal, border: '2px solid #3c4c70' }} />
      <div style={{ ...base, left: 88, top: 317, width: 164, height: 68, backgroundColor: colors.metal, border: `3px solid ${colors.violet}`, borderRadius: '55px 55px 24px 24px' }} />
      <div style={{ ...base, left: 112, top: 339, width: 26, height: 3, backgroundColor: colors.cyan }} />
      <div style={{ ...base, left: 202, top: 339, width: 26, height: 3, backgroundColor: colors.cyan }} />
      <div style={{ ...base, left: 147, top: 329, width: 46, height: 46, backgroundColor: colors.ink, border: `3px solid ${colors.cyan}`, borderRadius: 23 }} />
      <div style={{ ...base, left: 160, top: 342, width: 20, height: 20, backgroundColor: accent, borderRadius: 10 }} />

      <div style={{ ...base, left: 81, top: 390, width: 178, height: 27, backgroundColor: '#1d3550', border: `3px solid ${colors.cyan}`, borderRadius: '50%' }} />
      <div style={{ ...base, left: 105, top: 405, width: 130, height: 24, backgroundColor: '#172a43', border: `3px solid ${colors.violet}`, borderRadius: '0 0 60px 60px' }} />
      <div style={{ ...base, left: 130, top: 414, width: 80, height: 3, backgroundColor: colors.cyan, borderRadius: 2 }} />
    </div>
  );
}

function renderCard(request: Request): ImageResponse {
  const params = new URL(request.url).searchParams;
  const namedLabel = cleanLabel(params.get('name'));
  const label = namedLabel || cleanLabel(params.get('result'));
  const questions = cleanQuestionCount(params.get('questions'));
  const variant = cleanVariant(params.get('variant'), Boolean(label));
  const copy = cardCopy(variant, label, questions);
  const headlineSize = copy.headline.length > 126 ? 42 : copy.headline.length > 92 ? 48 : 55;
  const accent = variant === 'stumped' ? colors.violet : colors.cyan;

  return new ImageResponse(
    (
      <div
        style={{
          display: 'flex',
          width: WIDTH,
          height: HEIGHT,
          padding: '44px 52px',
          color: colors.white,
          backgroundColor: colors.ink,
          fontFamily: 'geist',
          fontWeight: 400,
        }}
      >
        <div style={{ display: 'flex', position: 'absolute', left: 0, top: 0, width: 12, height: HEIGHT, backgroundColor: accent }} />
        <div style={{ display: 'flex', position: 'absolute', right: 48, top: 30, width: 310, height: 310, border: '1px solid #17243b', borderRadius: 155 }} />

        <div style={{ display: 'flex', flexDirection: 'column', width: 742, height: 542 }}>
          <div style={{ display: 'flex', alignItems: 'center', height: 48 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 42, height: 42, marginRight: 14, color: colors.ink, backgroundColor: colors.cyan, borderRadius: 12, fontSize: 25 }}>
              T
            </div>
            <div style={{ display: 'flex', color: colors.white, fontSize: 27, letterSpacing: 1 }}>Techinator</div>
            <div style={{ display: 'flex', marginLeft: 22, padding: '8px 12px', color: accent, backgroundColor: colors.panel, border: `1px solid ${accent}`, borderRadius: 8, fontSize: 14, letterSpacing: 2 }}>
              {copy.eyebrow}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', flex: 1, padding: '20px 0 12px' }}>
            <div style={{ display: 'flex', maxWidth: 730, color: colors.white, fontSize: headlineSize, lineHeight: 1.14, letterSpacing: -1.4 }}>
              {copy.headline}
            </div>
            <div style={{ display: 'flex', maxWidth: 680, marginTop: 24, color: colors.muted, fontSize: 23, lineHeight: 1.35 }}>
              {copy.subline}
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: 720, paddingTop: 18, borderTop: '1px solid #24314a', color: colors.muted, fontSize: 17, letterSpacing: 1.2 }}>
            <div style={{ display: 'flex' }}>TECHINATOR.VERCEL.APP</div>
            <div style={{ display: 'flex', color: colors.cyan }}>NO MIND READING. JUST MATH.</div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 354, height: 542 }}>
          <RobotGenie variant={variant} />
        </div>
      </div>
    ),
    {
      width: WIDTH,
      height: HEIGHT,
      headers: {
        'Cache-Control': CACHE_CONTROL,
        'Content-Disposition': 'inline; filename="techinator-og.png"',
        'X-Content-Type-Options': 'nosniff',
      },
    },
  );
}

export default function handler(request: Request): Response {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response('Method not allowed', {
      status: 405,
      headers: {
        Allow: 'GET, HEAD',
        'Cache-Control': 'no-store',
        'Content-Type': 'text/plain; charset=utf-8',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  }

  if (request.method === 'HEAD') {
    return new Response(null, {
      status: 200,
      headers: {
        'Cache-Control': CACHE_CONTROL,
        'Content-Type': 'image/png',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  }

  return renderCard(request);
}
