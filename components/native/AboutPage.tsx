import type { NativeRouteProps } from "./registry";
import { siteConfig } from "@/lib/site-config";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { DocSection, Prose } from "@/components/site/DocParts";
import { uiStringsFor } from "@/lib/ui-strings";
import { formatDate } from "@/lib/codes-data";

function AboutLinks() {
  return (
    <p className="doc-checked">
      Compare reports on the <a href="/">A Bizarre Run codes board</a>, then follow the{" "}
      <a href="/how-to-redeem-codes/">redemption steps</a> to try a code in the game.
    </p>
  );
}

export default function AboutPage({ content, route }: NativeRouteProps) {
  // Keep unrelated editorial copy out of the serialized client props.
  const { language, brandName, brandLogo, nav, footerGroups, footerNote } = siteConfig;
  const strings = uiStringsFor(siteConfig.language);
  const sections = content.sections ?? [];
  const ctas = content.ctas ?? [];

  return (
    <>
      <a className="skip-link" href="#main">{strings.skipAbout}</a>
      <SiteHeader config={{ language, brandName, brandLogo, nav }} />
      <main id="main" tabIndex={-1}>
        <div className="wrap section doc prose-col doc-with-toc">
          <article>
            <h1 className="page-title">{content.h1}</h1>
            {/* The route's own content date, not a build stamp: the same
             * lastModified the sitemap lists for this page. */}
            {route.lastModified ? (
              <p className="doc-checked">
                Guide updated:{" "}
                <time dateTime={route.lastModified}>{formatDate(route.lastModified)}</time>
              </p>
            ) : null}
            <p className="hero-lede"><Prose text={content.heroText} /></p>
            {ctas.length ? (
              <div className="cta-row">
                {ctas.map((cta, index) => (
                  <a
                    key={cta.href}
                    className={index === 0 ? "btn-primary" : "btn-secondary"}
                    href={cta.href}
                  >
                    {cta.label}
                  </a>
                ))}
              </div>
            ) : null}
            {sections.length > 1 ? (
              <div className="doc-split">
                <nav className="toc" aria-label={strings.tocTitle}>
                  <h2>{strings.tocTitle}</h2>
                  {sections.map((section) => (
                    <a key={section.id} href={`#${section.id}`}>{section.title}</a>
                  ))}
                </nav>
                <div className="doc-body">
                  {sections.map((section) => (
                    <DocSection key={section.id} section={section} headingLevel={2} />
                  ))}
                  {(content.faq ?? []).map((entry) => (
                    <div key={entry.question} className="faq-entry">
                      <h3>{entry.question}</h3>
                      <p><Prose text={entry.answer} /></p>
                    </div>
                  ))}
                  <AboutLinks />
                </div>
              </div>
            ) : (
              <>
                {sections.map((section) => (
                  <DocSection key={section.id} section={section} headingLevel={2} />
                ))}
                {(content.faq ?? []).map((entry) => (
                  <div key={entry.question} className="faq-entry">
                    <h3>{entry.question}</h3>
                    <p><Prose text={entry.answer} /></p>
                  </div>
                ))}
                <AboutLinks />
              </>
            )}
          </article>
        </div>
      </main>
      <SiteFooter config={{ language, nav, footerGroups, footerNote }} />
    </>
  );
}
