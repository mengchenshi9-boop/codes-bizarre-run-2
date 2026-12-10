"use client";

// The site's measurement: loads the owner's analytics tags from
// lib/site-config.json (key analyticsTags) on the production build only,
// never on a preview. Shipsite keeps analyticsTags current from the owner's
// settings, so an id change needs no code change here.
//
// Each vendor's bootstrap is ordinary code in the effect (never script text),
// then its loader script is appended to <head>. Only tags whose key is
// present in analyticsTags are loaded. The ids themselves are public
// identifiers that live only in lib/site-config.json; this file carries none.
import { useEffect } from "react";
import { siteConfig } from "@/lib/site-config";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    clarity?: ((...args: unknown[]) => void) & { q?: unknown[] };
  }
}

type AnalyticsTagsConfig = {
  ga4?: string;
  clarity?: string;
  gtm?: string;
  cloudflare?: string;
  plausible?: { src?: string; domain?: string };
};

function appendScript(src: string, attributes: Record<string, string> = {}) {
  const script = document.createElement("script");
  script.src = src;
  script.async = true;
  for (const [name, value] of Object.entries(attributes)) {
    script.setAttribute(name, value);
  }
  document.head.appendChild(script);
}

export default function AnalyticsTags() {
  useEffect(() => {
    // NEXT_PUBLIC_BUILD_ENV is inlined at build time: this effect runs only in
    // the production compile, so previews load no measurement at all.
    if (process.env.NEXT_PUBLIC_BUILD_ENV !== "production") return;

    const tags = (siteConfig.analyticsTags ?? {}) as AnalyticsTagsConfig;

    // Google Analytics 4 (gtag.js).
    if (tags.ga4) {
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () {
        window.dataLayer?.push(arguments);
      };
      window.gtag("js", new Date());
      window.gtag("config", tags.ga4);
      appendScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(tags.ga4)}`);
    }

    // Microsoft Clarity.
    if (tags.clarity) {
      window.clarity =
        window.clarity ||
        function (...args: unknown[]) {
          const clarity = window.clarity as { q?: unknown[] } | undefined;
          if (clarity) clarity.q = clarity.q || [];
          clarity?.q?.push(args);
        };
      appendScript(`https://www.clarity.ms/tag/${encodeURIComponent(tags.clarity)}`);
    }

    // Google Tag Manager.
    if (tags.gtm) {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
      appendScript(`https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(tags.gtm)}`);
    }

    // Cloudflare Web Analytics.
    if (tags.cloudflare) {
      appendScript("https://static.cloudflareinsights.com/beacon.min.js", {
        "data-cf-beacon": JSON.stringify({ token: tags.cloudflare }),
      });
    }

    // Plausible.
    if (tags.plausible?.src) {
      appendScript(
        tags.plausible.src,
        tags.plausible.domain ? { "data-domain": tags.plausible.domain } : {},
      );
    }
  }, []);

  // Renders nothing: the tags live in <head> once the effect has run.
  return null;
}
