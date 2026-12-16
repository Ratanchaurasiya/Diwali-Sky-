import { useEffect } from 'react';
import { DEFAULT_SITE_URL, NOT_FOUND_META, ROUTE_META } from '../config/routeMeta';

function upsertMetaTag(attrName, attrValue, content) {
  let el = document.head.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonicalLink(href) {
  let el = document.head.querySelector('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

function normalizeRouteKey(pathname) {
  if (!pathname || pathname === '/') return '/';
  const cleaned = pathname.replace(/\/+$/, '').toLowerCase();
  return cleaned || '/';
}

export function useDocumentMeta(pathname) {
  useEffect(() => {
    const key = normalizeRouteKey(pathname);
    const meta = ROUTE_META[key] || NOT_FOUND_META;
    const canonicalPath = ROUTE_META[key] ? key : '/';
    const origin =
      typeof window !== 'undefined' && window.location.protocol === 'https:'
        ? window.location.origin
        : DEFAULT_SITE_URL;
    const canonicalUrl = `${origin}${canonicalPath}`;
    const ogImageUrl = `${origin}/images/hero-twins-day.webp`;

    document.title = meta.title;
    upsertMetaTag('name', 'description', meta.description);
    upsertMetaTag('name', 'robots', meta.robots);
    upsertMetaTag('property', 'og:title', meta.title);
    upsertMetaTag('property', 'og:description', meta.description);
    upsertMetaTag('property', 'og:url', canonicalUrl);
    upsertMetaTag('property', 'og:image', ogImageUrl);
    upsertMetaTag('property', 'og:image:secure_url', ogImageUrl);
    upsertMetaTag('name', 'twitter:url', canonicalUrl);
    upsertMetaTag('name', 'twitter:title', meta.title);
    upsertMetaTag('name', 'twitter:description', meta.description);
    upsertMetaTag('name', 'twitter:image', ogImageUrl);
    upsertCanonicalLink(canonicalUrl);
  }, [pathname]);
}
