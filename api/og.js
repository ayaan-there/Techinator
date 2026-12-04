import { ImageResponse } from '@vercel/og';
import React from 'react';

const h = React.createElement;
const WIDTH = 1200;
const HEIGHT = 630;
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

const flex = (style) => ({ display: 'flex', ...style });

function cleanLabel(value) {
  if (!value) return '';
  const ascii = Array.from(value).slice(0, 256).join('')
    .normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\x20-\x7e]/g, '').replace(/\s+/g, ' ').trim();
  if (ascii.length <= 64) return ascii;
  const shortened = ascii.slice(0, 61);
  const lastSpace = shortened.lastIndexOf(' ');
  return `${shortened.slice(0, lastSpace >= 36 ? lastSpace : shortened.length).trimEnd()}...`;
}

function questionCount(value) {
  return /^(?:[1-9]|1\d|20)$/.test(value ?? '') ? Number(value) : undefined;
}

function copyFor(variant, label, count) {
  const suffix = count === undefined ? '' : ` in ${count} ${count === 1 ? 'question' : 'questions'}`;
  if (variant === 'win') {
    return {
      eyebrow: 'GUESS COMPLETE',
      headline: label ? `Techinator guessed ${label}${suffix}. Can you stump it?` : 'Techinator read your tech mind. Can you stump it?',
      subline: 'Think you can pick something it will not guess?',
    };
  }
  if (variant === 'stumped') {
    return {
      eyebrow: 'STUMPED THIS ROUND',
      headline: label ? `You stumped Techinator with ${label}. Challenge a friend.` : 'You stumped Techinator. Challenge a friend.',
      subline: 'Put a friend to the test with a challenge link.',
    };
  }
  return {
    eyebrow: 'YOUR TURN TO PLAY',
    headline: label ? `Can Techinator guess ${label}? Take the challenge and find out.` : 'Think of a technologist, tool or product. Can you stump Techinator?',
    subline: 'Answer up to 20 questions. No account needed.',
  };
}

function Genie() {
  return h('div', { style: flex({ position: 'relative', width: 300, height: 420 }) },
    h('div', { style: flex({ position: 'absolute', left: 10, top: 30, width: 280, height: 280, border: '1px solid #263754', borderRadius: 140 }) }),
    h('div', { style: flex({ position: 'absolute', left: 42, top: 56, width: 216, height: 88, backgroundColor: '#281c49', border: `3px solid ${colors.violet}`, borderRadius: '110px 110px 30px 30px' }) }),
    h('div', { style: flex({ position: 'absolute', left: 64, top: 80, width: 172, height: 4, backgroundColor: colors.cyan }) }),
    h('div', { style: flex({ position: 'absolute', left: 135, top: 60, width: 28, height: 28, backgroundColor: colors.cyan, transform: 'rotate(45deg)' }) }),
    h('div', { style: flex({ position: 'absolute', left: 38, top: 146, width: 224, height: 180, backgroundColor: colors.metal, border: `3px solid ${colors.cyan}`, borderRadius: 66 }) }),
    h('div', { style: flex({ position: 'absolute', left: 64, top: 178, width: 58, height: 62, backgroundColor: colors.ink, border: `3px solid ${colors.cyan}`, borderRadius: 28 }) }),
    h('div', { style: flex({ position: 'absolute', left: 178, top: 178, width: 58, height: 62, backgroundColor: colors.ink, border: `3px solid ${colors.violet}`, borderRadius: 28 }) }),
    h('div', { style: flex({ position: 'absolute', left: 118, top: 272, width: 64, height: 12, borderBottom: `4px solid ${colors.cyan}`, borderRadius: '0 0 40px 40px' }) }),
    h('div', { style: flex({ position: 'absolute', left: 74, top: 330, width: 152, height: 64, backgroundColor: colors.metal, border: `3px solid ${colors.violet}`, borderRadius: '52px 52px 20px 20px' }) }),
    h('div', { style: flex({ position: 'absolute', left: 128, top: 350, width: 44, height: 44, backgroundColor: colors.ink, border: `3px solid ${colors.cyan}`, borderRadius: 22 }) }),
    h('div', { style: flex({ position: 'absolute', left: 139, top: 361, width: 22, height: 22, backgroundColor: colors.cyan, borderRadius: 11 }) }),
  );
}

function buildCard(request) {
  // Vercel's Node bridge can supply a path-only request URL, so resolve it
  // against a stable base before reading query parameters.
  const params = new URL(request.url, 'https://techinator.vercel.app').searchParams;
  const label = cleanLabel(params.get('name') || params.get('result'));
  const count = questionCount(params.get('questions'));
  const rawVariant = params.get('variant');
  const variant = rawVariant === 'stumped' || rawVariant === 'challenge' || rawVariant === 'win'
    ? rawVariant
    : label ? 'win' : 'challenge';
  const copy = copyFor(variant, label, count);
  const accent = variant === 'stumped' ? colors.violet : colors.cyan;
  const size = copy.headline.length > 126 ? 42 : copy.headline.length > 92 ? 48 : 55;

  return new ImageResponse(
    h('div', { style: flex({ width: WIDTH, height: HEIGHT, padding: '44px 52px', color: colors.white, backgroundColor: colors.ink, fontFamily: 'sans-serif' }) },
      h('div', { style: flex({ position: 'absolute', left: 0, top: 0, width: 12, height: HEIGHT, backgroundColor: accent }) }),
      h('div', { style: flex({ flexDirection: 'column', width: 780, height: 542 }) },
        h('div', { style: flex({ alignItems: 'center', height: 48 }) },
          h('div', { style: flex({ alignItems: 'center', justifyContent: 'center', width: 42, height: 42, marginRight: 14, color: colors.ink, backgroundColor: colors.cyan, borderRadius: 12, fontSize: 25, fontWeight: 700 }) }, 'T'),
          h('div', { style: flex({ fontSize: 27, fontWeight: 700 }) }, 'Techinator'),
          h('div', { style: flex({ marginLeft: 22, padding: '8px 12px', color: accent, backgroundColor: colors.panel, border: `1px solid ${accent}`, borderRadius: 8, fontSize: 14, letterSpacing: 2 }) }, copy.eyebrow),
        ),
        h('div', { style: flex({ flexDirection: 'column', justifyContent: 'center', flex: 1, padding: '20px 0 12px' }) },
          h('div', { style: flex({ maxWidth: 740, fontSize: size, lineHeight: 1.14, fontWeight: 700 }) }, copy.headline),
          h('div', { style: flex({ maxWidth: 680, marginTop: 24, color: colors.muted, fontSize: 23 }) }, copy.subline),
        ),
        h('div', { style: flex({ alignItems: 'center', justifyContent: 'space-between', width: 720, paddingTop: 18, borderTop: '1px solid #24314a', color: colors.muted, fontSize: 17, letterSpacing: 1.2 }) },
          h('div', null, 'TECHINATOR.VERCEL.APP'),
          h('div', { style: { color: colors.cyan } }, 'NO MIND READING. JUST MATH.'),
        ),
      ),
      h('div', { style: flex({ alignItems: 'center', justifyContent: 'center', width: 330, height: 542 }) }, h(Genie)),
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

export function GET(request) {
  return handler(request);
}

export function HEAD(request) {
  return handler(request);
}

function handler(request) {
  if (request.method === 'HEAD') {
    return new Response(null, {
      status: 200,
      headers: { 'Cache-Control': CACHE_CONTROL, 'Content-Type': 'image/png', 'X-Content-Type-Options': 'nosniff' },
    });
  }
  if (request.method !== 'GET') {
    return new Response('Method not allowed', {
      status: 405,
      headers: { Allow: 'GET, HEAD', 'Cache-Control': 'no-store', 'Content-Type': 'text/plain; charset=utf-8' },
    });
  }
  return buildCard(request);
};
