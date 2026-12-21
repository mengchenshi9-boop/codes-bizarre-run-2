import { siteConfig } from "@/lib/site-config";
import type { NativeRouteProps } from "./registry";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { ContactForm } from "@/components/site/ContactForm";
import { DocSection, Prose } from "@/components/site/DocParts";
import { uiStringsFor } from "@/lib/ui-strings";

/** The contact page: the form lands where the eye does, the address and
 * what to send sit beside it, the reporting rules below. */
export default function ContactPage({ content }: NativeRouteProps) {
  const strings = uiStringsFor(siteConfig.language);

  return (
    <>
      <a className="skip-link" href="#main">{strings.skipContact}</a>
      <SiteHeader config={siteConfig} />
      <main id="main" tabIndex={-1}>
        <div className="wrap section">
          <article>
            <h1 className="page-title">{content.h1}</h1>
            <p className="hero-lede"><Prose text={content.heroText} /></p>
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
            <p className="closing">
              <a className="btn-primary" href="/#codes-explorer">See today&apos;s working codes</a>
            </p>
          </article>
        </div>
      </main>
      <SiteFooter config={siteConfig} />
    </>
  );
}
