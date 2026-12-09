import type { NativeRouteProps } from "./registry";
import { LegalDocument } from "@/components/site/LegalDocument";

/** Terms of Service — Codes Bizarre Run. */
export default function TermsPage(props: NativeRouteProps) {
  return <LegalDocument {...props} currentPath="/terms/" />;
}
