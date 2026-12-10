"use client";

// The owner's analytics measurement, mounted once in app/layout.tsx.
//
// Renders nothing: on the production build only (NEXT_PUBLIC_BUILD_ENV=
// production, via isPreviewDeployment) its effect appends each vendor tag
// from lib/site-config.json's analyticsTags to document.head, one tag per
// key present. Ids are never hardcoded and never read from the environment
// at build time — Shipsite keeps analyticsTags current from the owner's
// settings, so a later id change needs no code. Every URL below is one of
// the vendor loaders the site's CSP manifest sanctions; the Plausible src
// is read from the config, never written here.

import { useEffect } from "react";
import { isPreviewDeployment, siteConfig } from "@/lib/site-config";

type AnalyticsTagConfig = {
  ga4?: string;
  clarity?: string;
  gtm?: string;
  cloudflare?: string;
  plausible?: { src?: string; domain?: string };
};

declare global {
  interface Window {
    dataLayer: unknown[];
    gtag: (...args: unknown[]) => void;
    clarity: ((...args: unknown[]) => void) & { q?: unknown[] };
  }
}

function appendScript(src: string, attrs: Record<string, string> = {}) {
  const script = document.createElement("script");
  script.src = src;
  script.async = true;
  for (const [name, value] of Object.entries(attrs)) {
    script.setAttribute(name, value);
  }
  document.head.appendChild(script);
}

export default function AnalyticsTags() {
  useEffect(() => {
    // A preview page never loads measurement.
    if (isPreviewDeployment()) return;

    const tags = (siteConfig as unknown as { analyticsTags?: AnalyticsTagConfig })
      .analyticsTags;
    if (!tags) return;

    // Google Analytics 4 (gtag.js): bootstrap in code, then the loader.
    if (tags.ga4) {
      window.dataLayer = window.dataLayer || [];
      window.gtag = function gtag() {
        window.dataLayer.push(arguments);
      };
      window.gtag("js", new Date());
      window.gtag("config", tags.ga4);
      appendScript(`https://www.googletagmanager.com/gtag/js?id=${tags.ga4}`);
    }

    // Microsoft Clarity.
    if (tags.clarity) {
      window.clarity =
        window.clarity ||
        function clarity() {
          (window.clarity.q = window.clarity.q || []).push(arguments);
        };
      appendScript(`https://www.clarity.ms/tag/${tags.clarity}`);
    }

    // Google Tag Manager.
    if (tags.gtm) {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
      appendScript(`https://www.googletagmanager.com/gtm.js?id=${tags.gtm}`);
    }

    // Cloudflare Web Analytics.
    if (tags.cloudflare) {
      appendScript("https://static.cloudflareinsights.com/beacon.min.js", {
        "data-cf-beacon": JSON.stringify({ token: tags.cloudflare }),
      });
    }

    // Plausible: src and domain come from the config.
    if (tags.plausible?.src) {
      appendScript(tags.plausible.src, {
        "data-domain": tags.plausible.domain ?? "",
      });
    }
  }, []);

  return null;
}
