/**
 * Bon Plan API (central "Bons Plans & ZenCard" content of the OSEOR group).
 *
 * One setting: VITE_BONPLAN_URL, the connection link generated in the Bon Plan admin
 * (Sites → the site → Connexion du site), e.g. https://api.example/v1/sites/diwa-intl?key=pk_…
 * When it is unset, or the API cannot be reached, the page keeps showing its own local content.
 * The page layout (texts, blocks, columns) is set per site in the admin and comes with the content.
 */
import { useEffect, useState } from "react";

export type BonPlanPoster = { id: string; title: string; image: string; badge: string | null; url: string | null };
export type BonPlanCard = {
  id: string;
  title: string;
  text: string | null;
  image: string | null;
  badge: string | null;
  url: string | null;
  linkLabel: string | null;
};
export type BonPlanTextKey = "heroEyebrow" | "heroTitle" | "heroText" | "buttonLabel" | "sectionEyebrow" | "sectionTitle";
export type BonPlanPage = {
  showCounter: boolean;
  showZencardButton: boolean;
  showCards: boolean;
  columns: number;
  /** null = keep the site's own text. */
  texts: Record<BonPlanTextKey, string | null>;
};
export type BonPlanContent = { posters: BonPlanPoster[]; cards: BonPlanCard[] };

type ApiPromotion = {
  id: string;
  kind: "poster" | "card";
  title: string;
  excerpt: string | null;
  badge: string | null;
  ctaUrl: string | null;
  ctaLabel: string | null;
  image: { url: string } | null;
};

function parseLink(link: string) {
  try {
    const u = new URL(link);
    const m = u.pathname.match(/^(.*)\/v1\/sites\/([^/]+)\/?$/);
    return m ? { base: u.origin + m[1], site: decodeURIComponent(m[2]!), key: u.searchParams.get("key") ?? "" } : null;
  } catch {
    return null;
  }
}

const env = import.meta.env as Record<string, string | undefined>;
const LINK = parseLink(env.VITE_BONPLAN_URL ?? "");
// The three separate variables are still accepted (older configuration).
const BASE = LINK ? LINK.base : (env.VITE_BONPLAN_API_URL ?? "").replace(/\/+$/, "");
const KEY = LINK ? LINK.key : (env.VITE_BONPLAN_KEY ?? "");
const SITE = LINK ? LINK.site : env.VITE_BONPLAN_SITE || "diwa-intl";

export const bonPlanEnabled = Boolean(BASE && KEY);

/** Layout used until the API answers (or when it is off): everything shown, the site's own texts. */
export const DEFAULT_PAGE: BonPlanPage = {
  showCounter: true,
  showZencardButton: true,
  showCards: true,
  columns: 4,
  texts: {
    heroEyebrow: null,
    heroTitle: null,
    heroText: null,
    buttonLabel: null,
    sectionEyebrow: null,
    sectionTitle: null,
  },
};

/** All visible promotions of this site (posters and text cards) and the page layout; null when off or unavailable. */
export async function fetchBonPlan(
  locale = "fr",
  signal?: AbortSignal,
): Promise<(BonPlanContent & { page: BonPlanPage }) | null> {
  if (!bonPlanEnabled) return null;
  try {
    const items: ApiPromotion[] = [];
    let cursor: string | null = null;
    let page = DEFAULT_PAGE;
    do {
      const q = new URLSearchParams({ locale, limit: "50" });
      if (cursor) q.set("cursor", cursor);
      const res = await fetch(`${BASE}/v1/sites/${SITE}/promotions?${q}`, {
        headers: { "X-BonPlan-Key": KEY },
        signal,
      });
      if (!res.ok) throw new Error(`Bon Plan API: HTTP ${res.status}`);
      const data = (await res.json()) as { items: ApiPromotion[]; nextCursor: string | null; page?: BonPlanPage };
      items.push(...data.items);
      cursor = data.nextCursor;
      if (data.page) page = data.page;
    } while (cursor);
    return {
      page,
      posters: items
        .filter((p) => p.kind === "poster" && p.image)
        .map((p) => ({ id: p.id, title: p.title, image: p.image!.url, badge: p.badge, url: p.ctaUrl })),
      cards: items
        .filter((p) => p.kind === "card")
        .map((p) => ({
          id: p.id,
          title: p.title,
          text: p.excerpt,
          image: p.image ? p.image.url : null,
          badge: p.badge,
          url: p.ctaUrl,
          linkLabel: p.ctaLabel,
        })),
    };
  } catch (e) {
    if ((e as Error)?.name !== "AbortError") console.warn("[bon plan] API unavailable, showing local content", e);
    return null;
  }
}

/** The page's content: from the API when it answers, else `fallback`; `page` is the layout set in the admin. */
export function useBonPlan(fallback: BonPlanContent, locale = "fr") {
  const [state, setState] = useState<{ data: (BonPlanContent & { page: BonPlanPage }) | null; loading: boolean }>({
    data: null,
    loading: bonPlanEnabled,
  });
  useEffect(() => {
    if (!bonPlanEnabled) return undefined;
    const ctrl = new AbortController();
    fetchBonPlan(locale, ctrl.signal).then((data) => {
      if (!ctrl.signal.aborted) setState({ data, loading: false });
    });
    return () => ctrl.abort();
  }, [locale]);
  const data = state.data ?? fallback;
  return {
    posters: data.posters,
    cards: data.cards,
    page: state.data?.page ?? DEFAULT_PAGE,
    fromApi: Boolean(state.data),
    loading: state.loading,
  };
}
