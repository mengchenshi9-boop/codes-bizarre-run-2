import type { NativeRouteProps } from "./registry";
import type { PageSection } from "@/lib/content";
import { siteConfig } from "@/lib/site-config";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { DocSection, Prose } from "@/components/site/DocParts";
import { uiStringsFor } from "@/lib/ui-strings";
import { DATASET_CHECKED, formatDate } from "@/lib/codes-data";

type TierRow = { tier: string; stand: string; reason: string };

/** A tier-table item carries its tier in the title ("S — Star Platinum: The
 * World") and its reason in the body. Split on the first em-dash so the
 * approved words render untouched, one row per stand. */
function tierRows(section: PageSection): TierRow[] {
  return (section.items ?? [])
    .filter((item): item is { title: string; body: string } => typeof item !== "string")
    .map((item) => {
      const dash = item.title.indexOf(" — ");
      return dash === -1
        ? { tier: "", stand: item.title, reason: item.body }
        : { tier: item.title.slice(0, dash), stand: item.title.slice(dash + 3), reason: item.body };
    });
}

/** The compare page's core: the tier table itself, in the site's own
 * data-table styling. */
function TierTableSection({ section }: { section: PageSection }) {
  const rows = tierRows(section);
  const paragraphs = (section.body ?? "").split(/\n\n+/).filter(Boolean);
  return (
    <section id={section.id} className="doc-section" aria-labelledby={`section-${section.id}`}>
      <h2 id={`section-${section.id}`}>{section.title}</h2>
      {paragraphs.map((paragraph, index) => (
        <p key={index}><Prose text={paragraph} /></p>
      ))}
      {rows.length ? (
        <div>
          {/* The how-stands-are-judged copy promises the last-updated date
           * at the top of the table: this is that date, the same one the
           * code board shows for its dataset. */}
          <p className="doc-checked">
            Table last updated: <time dateTime={DATASET_CHECKED}>{formatDate(DATASET_CHECKED)}</time>
          </p>
          <div className="table-scroll">
          <table className="data-table">
            <caption>{section.title}</caption>
            <thead>
              <tr>
                <th scope="col">Tier</th>
                <th scope="col">Stand</th>
                <th scope="col">Why it ranks there</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => (
                <tr key={index}>
                  <td>{row.tier}</td>
                  <td>{row.stand}</td>
                  <td>{row.reason}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        </div>
      ) : null}
    </section>
  );
}

/** A Bizarre Run Stand Tier List — the compare page: every stand ranked,
 * why it ranks there, and the picks that matter for new players. */
export default function TierListPage({ content }: NativeRouteProps) {
  const strings = uiStringsFor(siteConfig.language);
  const sections = content.sections ?? [];
  const ctas = content.ctas ?? [];

  return (
    <>
      <a className="skip-link" href="#main">{strings.skipTierList}</a>
      <SiteHeader config={siteConfig} />
      <main id="main" tabIndex={-1}>
        <div className="wrap section doc prose-col doc-with-toc">
          <article>
            <h1 className="page-title">{content.h1}</h1>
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
                  {sections.map((section) =>
                    section.id === "tier-table" && (section.items ?? []).length ? (
                      <TierTableSection key={section.id} section={section} />
                    ) : (
                      <DocSection key={section.id} section={section} headingLevel={2} />
                    ),
                  )}
                  {(content.faq ?? []).map((entry) => (
                    <div key={entry.question} className="faq-entry">
                      <h3>{entry.question}</h3>
                      <p><Prose text={entry.answer} /></p>
                    </div>
                  ))}
                  <p className="doc-checked">
                    Want the numbers behind the tiers?{" "}
                    <a href="/stand-stats/">A Bizarre Run Stand Stats, Explained</a>{" "}
                    breaks down each stand's damage, speed, cooldown and durability, and{" "}
                    <a href="/updates/">the updates page</a> tracks what each patch changed
                    and which codes it brought, and{" "}
                    <a href="/about/">How We Check Every Code</a> explains how each
                    status on the code board is verified.
                  </p>
                </div>
              </div>
            ) : (
              <>
                {sections.map((section) =>
                  section.id === "tier-table" && (section.items ?? []).length ? (
                    <TierTableSection key={section.id} section={section} />
                  ) : (
                    <DocSection key={section.id} section={section} headingLevel={2} />
                  ),
                )}
                {(content.faq ?? []).map((entry) => (
                  <div key={entry.question} className="faq-entry">
                    <h3>{entry.question}</h3>
                    <p><Prose text={entry.answer} /></p>
                  </div>
                ))}
                <p className="doc-checked">
                  Want the numbers behind the tiers?{" "}
                  <a href="/stand-stats/">A Bizarre Run Stand Stats, Explained</a>{" "}
                  breaks down each stand's damage, speed, cooldown and durability, and{" "}
                  <a href="/updates/">the updates page</a> tracks what each patch changed
                  and which codes it brought, and{" "}
                  <a href="/about/">How We Check Every Code</a> explains how each
                  status on the code board is verified.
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
