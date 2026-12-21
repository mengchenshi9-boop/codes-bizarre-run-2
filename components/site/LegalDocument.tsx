import { siteConfig } from "@/lib/site-config";
import type { UiStringKey } from "@/lib/ui-strings";
import type { NativeRouteProps } from "../native/registry";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { DocSection, Prose } from "@/components/site/DocParts";
import { uiStringsFor } from "@/lib/ui-strings";

/** A legal document page: title and summary up top, a page index, then the
 * sections with working anchor targets. Each legal page is its own component;
 * they share the document renderer, not a layout. */
export function LegalDocument({ content, skipKey }: NativeRouteProps & { skipKey: UiStringKey }) {
  const strings = uiStringsFor(siteConfig.language);
  const sections = content.sections ?? [];

  return (
    <>
      <a className="skip-link" href="#main">{strings[skipKey]}</a>
      <SiteHeader config={siteConfig} />
      <main id="main" tabIndex={-1}>
        <div className="wrap section doc prose-col doc-with-toc">
          <article>
            <h1 className="page-title">{content.h1}</h1>
            <p className="hero-lede"><Prose text={content.heroText} /></p>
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
              </>
            )}
          </article>
        </div>
      </main>
      <SiteFooter config={siteConfig} />
    </>
  );
}
