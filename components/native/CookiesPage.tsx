import type { NativeRouteProps } from "./registry";
import { LegalDocument } from "@/components/site/LegalDocument";

/** Cookie Policy — Codes Bizarre Run. */
export default function CookiesPage(props: NativeRouteProps) {
  return <LegalDocument {...props} currentPath="/cookies/" />;
}
