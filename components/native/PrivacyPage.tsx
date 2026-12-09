import type { NativeRouteProps } from "./registry";
import { LegalDocument } from "@/components/site/LegalDocument";

/** Privacy Policy — Codes Bizarre Run. */
export default function PrivacyPage(props: NativeRouteProps) {
  return <LegalDocument {...props} currentPath="/privacy/" />;
}
