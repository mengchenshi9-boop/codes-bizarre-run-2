import type { ComponentType } from "react";

import type { Route, SiteConfig } from "../../lib/site-config";

import type { PageContent } from "../../lib/content";

import HomePage from "./HomePage";
import ContactPage from "./ContactPage";
import CookiesPage from "./CookiesPage";
import PrivacyPage from "./PrivacyPage";
import TermsPage from "./TermsPage";
import StandsPage from "@/components/native/StandsPage";
import TierListPage from "./TierListPage";
import StandStatsPage from "./StandStatsPage";
import UpdatesPage from "./UpdatesPage";
import AboutPage from "./AboutPage";
import RedeemGuidePage from "./RedeemGuidePage";

// AUTO-COMPOSED by the per-route native authoring pass — entries are
// merged per route from each accepted patch; hand edits are overwritten.
// An unregistered route renders the deterministic composition.

export type NativeRouteProps = {
  route: Route;
  content: PageContent;
  config: SiteConfig;
};

export const nativeRoutes: Record<string, ComponentType<NativeRouteProps>> = {
  "/": HomePage,
  "/contact/": ContactPage,
  "/cookies/": CookiesPage,
  "/privacy/": PrivacyPage,
  "/terms/": TermsPage,
  "/stands/": StandsPage,
  "/tier-list/": TierListPage,
  "/stand-stats/": StandStatsPage,
  "/updates/": UpdatesPage,
  "/about/": AboutPage,
  "/how-to-redeem-codes/": RedeemGuidePage,
};

