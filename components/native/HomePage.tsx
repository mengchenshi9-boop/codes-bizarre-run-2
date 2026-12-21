import { siteConfig } from "@/lib/site-config";
import type { NativeRouteProps } from "./registry";
import CodesExplorer from "./CodesExplorer";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { DocSection, sectionAnchorId, Prose } from "@/components/site/DocParts";
import { uiStringsFor } from "@/lib/ui-strings";

/** The home page: the code board first, its proof and answers below. */
export default function HomePage({ content }: NativeRouteProps) {
  const strings = uiStringsFor(siteConfig.language);
  const sections = content.sections ?? [];
  const faq = content.faq ?? [];

  return (
    <>
      <a className="skip-link" href="#main">{strings.skipHome}</a>
      <SiteHeader config={siteConfig} />
      <main id="main" tabIndex={-1}>
        <div className="wrap section hero">
          <h1 className="page-title">{content.h1}</h1>
          <div className="cta-row">
            {(content.ctas ?? []).filter((cta) => cta.primary).map((cta) => (
              <a key={cta.href} className="btn-primary" href={cta.href}>
                {cta.label}
              </a>
            ))}
          </div>
          <div className="hero-tool" id="active-codes">
            <CodesExplorer language={siteConfig.language} />
          </div>
          {/* the lede summarises the board, so it sits below it: the first
              screen leads with the h1, the start button and the tool itself */}
          <p className="hero-lede"><Prose text={content.heroText} /></p>
          {content.ctas?.some((cta) => !cta.primary) ? (
            <div className="cta-row">
              {content.ctas.filter((cta) => !cta.primary).map((cta) => (
                <a key={cta.href} className="btn-secondary" href={cta.href}>
                  {cta.label}
                </a>
              ))}
            </div>
          ) : null}
          {/* the check-stamp mark and its caption sit below the board: the
              first screen leads with the tool, not with an explanation of it */}
          {content.hero ? (
            <figure className="hero-mark">
              <img src={content.hero.src} alt={content.hero.alt} width={160} height={160} />
              {content.hero.caption ? (
                <figcaption>{content.hero.caption}</figcaption>
              ) : null}
            </figure>
          ) : null}
        </div>
        <div className="wrap section prose-col doc">
          {sections.map((section) => (
            <DocSection
              key={section.id}
              section={{ ...section, id: sectionAnchorId(section.id) }}
              headingLevel={2}
            />
          ))}
          {faq.length ? (
            <section className="doc-section" aria-labelledby="section-faq">
              <h2 id="section-faq">{strings.faqTitle}</h2>
              {faq.map((entry) => (
                <div key={entry.question} className="faq-entry">
                  <h3>{entry.question}</h3>
                  <p><Prose text={entry.answer} /></p>
                </div>
              ))}
            </section>
          ) : null}
          <p className="closing">
            <a className="btn-primary" href="#codes-explorer">{strings.backToTool}</a>
          </p>
        </div>
      </main>
      <SiteFooter config={siteConfig} />
    </>
  );
}
