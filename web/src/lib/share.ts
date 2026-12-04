/** Share helpers are pure so link generation can be tested without a browser. */

export type ShareKind = 'challenge' | 'result';

export function buildShareUrl(entryId: string, baseUrl: string, kind: ShareKind = 'challenge'): string {
  const base = new URL(baseUrl || 'https://techinator.app/');
  base.hash = `#/challenge/${encodeURIComponent(entryId)}`;
  base.searchParams.set('utm_source', 'techinator');
  base.searchParams.set('utm_medium', kind === 'challenge' ? 'challenge-link' : 'share');
  base.searchParams.set('utm_campaign', kind);
  return base.toString();
}

export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* Fall through to the legacy path used by older browsers and embedded webviews. */
  }
  try {
    const field = document.createElement('textarea');
    field.value = text;
    field.setAttribute('readonly', '');
    field.style.position = 'fixed';
    field.style.opacity = '0';
    document.body.appendChild(field);
    field.select();
    const copied = document.execCommand('copy');
    field.remove();
    return copied;
  } catch {
    return false;
  }
}

interface GrowthModule {
  buildShareUrl?: (input: { entryId: string; kind: ShareKind }) => string;
  shareChallenge?: (input: { entryId: string; entryName?: string }) => void | Promise<void>;
}

/**
 * Optional bridge for the growth module. When web/src/growth is added later, its
 * exported share helpers take precedence; otherwise the local UTM link is used.
 */
const growthLoaders = import.meta.glob<Record<string, unknown>>('../growth/*.ts');

async function loadGrowthModule(): Promise<GrowthModule | null> {
  for (const loader of Object.values(growthLoaders)) {
    try {
      const module = await loader();
      if (typeof module.buildShareUrl === 'function' || typeof module.shareChallenge === 'function') {
        return module as GrowthModule;
      }
    } catch {
      /* Optional integration must never break sharing. */
    }
  }
  return null;
}

export async function shareChallenge(input: { entryId: string; entryName?: string; baseUrl?: string; kind?: ShareKind }): Promise<'shared' | 'copied' | 'failed'> {
  const growth = await loadGrowthModule();
  try {
    if (growth?.shareChallenge) {
      await growth.shareChallenge({ entryId: input.entryId, ...(input.entryName ? { entryName: input.entryName } : {}) });
      return 'shared';
    }
  } catch {
    /* Fall back to the built-in copy-link behaviour. */
  }
  const link = growth?.buildShareUrl
    ? growth.buildShareUrl({ entryId: input.entryId, kind: input.kind ?? 'challenge' })
    : buildShareUrl(input.entryId, input.baseUrl ?? (typeof window === 'undefined' ? '' : window.location.href), input.kind ?? 'challenge');
  return (await copyText(link)) ? 'copied' : 'failed';
}
