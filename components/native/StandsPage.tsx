import type { NativeRouteProps } from "./registry";
import { siteConfig } from "@/lib/site-config";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { DocSection, Prose } from "@/components/site/DocParts";
import { uiStringsFor } from "@/lib/ui-strings";

/** A Bizarre Run Stands — the guide page: every stand with its rarity and
 * the item that rolls it, how each acquisition item works, and an FAQ. */
export default function StandsPage({ content }: NativeRouteProps) {
  const strings = uiStringsFor(siteConfig.language);
  const sections = content.sections ?? [];
  const ctas = content.ctas ?? [];

  return (
    <>
      <a className="skip-link" href="#main">{strings.skipStands}</a>
      <SiteHeader config={siteConfig} />
      <main id="main" tabIndex={-1}>
        <div className="wrap section doc prose-col doc-with-toc">
          <article>
            <h1 className="page-title">{content.h1}</h1>
            {/* the guide teaches; the tool lives on the home page: this CTA
                hands the reader to the board there instead of embedding it */}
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
            {content.heroText ? (
              <p className="hero-lede"><Prose text={content.heroText} /></p>
            ) : null}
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
                <p className="doc-checked">
                  Back to{" "}
                  <a href="/">today's working codes on the home page</a>, or compare every
                  stand on{" "}
                  <a href="/tier-list/">the tier list</a> and{" "}
                  <a href="/stand-stats/">the stand stats page</a>;{" "}
                  <a href="/updates/">the updates page</a> tracks what each patch changed.
                </p>
              </div>
            </div>
          </article>
        </div>
      </main>
      <SiteFooter config={siteConfig} />
    </>
  );
}
