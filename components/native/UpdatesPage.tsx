import type { NativeRouteProps } from "./registry";
import { siteConfig } from "@/lib/site-config";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { DocSection, Prose } from "@/components/site/DocParts";
import { uiStringsFor } from "@/lib/ui-strings";
import { DATASET_CHECKED, formatDate } from "@/lib/codes-data";

/** A Bizarre Run Updates — the guide page: what each update changed,
 * which codes it brought or retired, and how the entries are verified.
 * Renders the approved copy in content/updates.json as written. */
export default function UpdatesPage({ content }: NativeRouteProps) {
  const strings = uiStringsFor(siteConfig.language);
  const sections = content.sections ?? [];
  const ctas = content.ctas ?? [];

  return (
    <>
      <a className="skip-link" href="#main">{strings.skipUpdates}</a>
      <SiteHeader config={siteConfig} />
      <main id="main" tabIndex={-1}>
        <div className="wrap section doc prose-col doc-with-toc">
          <article>
            <h1 className="page-title">{content.h1}</h1>
            {/* The page strategy commits to show_last_updated: the log is
             * only useful dated, so the real dataset check date shows here,
             * the same date the homepage codes table and the data pages use. */}
            <p className="doc-checked">
              Log last updated: <time dateTime={DATASET_CHECKED}>{formatDate(DATASET_CHECKED)}</time>
            </p>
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
                  <p className="doc-checked">
                    Digging into a stand this update changed?{" "}
                    <a href="/stand-stats/">A Bizarre Run Stand Stats, Explained</a>{" "}
                    reads each changed number in a real fight, and the{" "}
                    <a href="/tier-list/">stand tier list</a> shows where it ranks now,
                    and <a href="/about/">How We Check Every Code</a> explains how each
                    code's status is verified before it reaches you.
                  </p>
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
                <p className="doc-checked">
                  Digging into a stand this update changed?{" "}
                  <a href="/stand-stats/">A Bizarre Run Stand Stats, Explained</a>{" "}
                  reads each changed number in a real fight, and the{" "}
                  <a href="/tier-list/">stand tier list</a> shows where it ranks now,
                  and <a href="/about/">How We Check Every Code</a> explains how each
                  code's status is verified before it reaches you.
                </p>
              </>
            )}
          </article>
        </div>
      </main>
      <SiteFooter config={siteConfig} />
    </>
  );
}
