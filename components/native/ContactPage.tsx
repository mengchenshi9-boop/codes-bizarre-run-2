import { siteConfig } from "@/lib/site-config";
import type { NativeRouteProps } from "./registry";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { ContactForm } from "@/components/site/ContactForm";
import { DocSection } from "@/components/site/DocParts";
import { uiStringsFor } from "@/lib/ui-strings";

/** The contact page: the form lands where the eye does, the address and
 * what to send sit beside it, the reporting rules below. */
export default function ContactPage({ content }: NativeRouteProps) {
  const strings = uiStringsFor(siteConfig.language);

  return (
    <>
      <a className="skip-link" href="#main">{strings.skipToContent}</a>
      <SiteHeader currentPath="/contact/" />
      <main id="main">
        <div className="wrap section">
          <h1 className="page-title">{content.h1}</h1>
          <p className="hero-lede">{content.heroText}</p>
          <div className="contact-grid">
            <ContactForm />
            <aside className="contact-aside prose-col">
              {siteConfig.contactEmail ? (
                <p className="contact-email">
                  <strong>{strings.contactEmailLabel}</strong>{" "}
                  <a href={`mailto:${siteConfig.contactEmail}`}>{siteConfig.contactEmail}</a>
                </p>
              ) : null}
              {(content.sections ?? []).map((section) => (
                <DocSection key={section.id} section={section} headingLevel={2} />
              ))}
            </aside>
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
