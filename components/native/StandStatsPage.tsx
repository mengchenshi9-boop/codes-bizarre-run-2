import type { NativeRouteProps } from "./registry";
import type { PageSection } from "@/lib/content";
import { siteConfig } from "@/lib/site-config";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { DocSection, Prose } from "@/components/site/DocParts";
import { uiStringsFor } from "@/lib/ui-strings";
import { DATASET_CHECKED, formatDate } from "@/lib/codes-data";

/** One stand's stat line, split on the approved words' own separators
 * ("Damage: very high · Speed: high · …") so each stat lands in its own
 * column and every word renders untouched. */
type StatRow = { stand: string; stats: string[] };

function statRows(section: PageSection): StatRow[] {
  if (section.table) {
    return section.table.rows.map((row) => ({
      stand: row.cells[0] ?? "",
      stats: row.cells.slice(1),
    }));
  }
  return (section.items ?? [])
    .filter((item): item is { title: string; body: string } => typeof item !== "string")
    .map((item) => ({
      stand: item.title,
      stats: item.body.split("·").map((part) => part.replace(/^[^:]+:\s*/, "").trim()),
    }));
}

function statColumns(section: PageSection): string[] {
  if (section.table) return section.table.columns.slice(1);
  const first = (section.items ?? []).find(
    (item): item is { title: string; body: string } => typeof item !== "string",
  );
  if (!first) return [];
  return first.body.split("·").map((part) => (part.match(/^([^:]+):/) ?? [])[1]?.trim() ?? "").filter(Boolean);
}

/** The guide's core: the stand stat table itself, in the site's own
 * data-table styling. */
function StatTableSection({ section }: { section: PageSection }) {
  const rows = statRows(section);
  const columns = statColumns(section);
  const paragraphs = (section.body ?? "").split(/\n\n+/).filter(Boolean);
  return (
    <section id={section.id} className="doc-section" aria-labelledby={`section-${section.id}`}>
      <h2 id={`section-${section.id}`}>{section.title}</h2>
      {paragraphs.map((paragraph, index) => (
        <p key={index}><Prose text={paragraph} /></p>
      ))}
      {rows.length && columns.length ? (
        <div>
          {/* The stats copy promises the same re-checked dataset date the
           * tier list shows: this is that date. */}
          <p className="doc-checked">
            Table last updated: <time dateTime={DATASET_CHECKED}>{formatDate(DATASET_CHECKED)}</time>
          </p>
          <div className="table-scroll">
          <table className="data-table">
            <caption>{section.table?.caption ?? section.title}</caption>
            <thead>
              <tr>
                <th scope="col">{section.table?.columns[0] ?? "Stand"}</th>
                {columns.map((column) => (
                  <th key={column} scope="col">{column}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => (
                <tr key={index}>
                  <td>{row.stand}</td>
                  {columns.map((column, cellIndex) => (
                    <td key={column}>{row.stats[cellIndex] ?? ""}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        </div>
      ) : (
        <DocSection section={section} headingLevel={2} />
      )}
    </section>
  );
}

/** A Bizarre Run Stand Stats — the guide page: what each stat means,
 * every stand's numbers, and which stats to weight. */
export default function StandStatsPage({ content }: NativeRouteProps) {
  const strings = uiStringsFor(siteConfig.language);
  const sections = content.sections ?? [];
  const ctas = content.ctas ?? [];

  return (
    <>
      <a className="skip-link" href="#main">{strings.skipStandStats}</a>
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
                    section.id === "stat-table" ? (
                      <StatTableSection key={section.id} section={section} />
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
                    Reading this beside the rankings helps: the <a href="/tier-list/">stand tier list</a> judges
                    the same stands on damage, utility and survivability, the{" "}
                    <a href="/">codes table</a> has the free Arrows and Rokas to roll for them, and{" "}
                    <a href="/updates/">the updates page</a> explains what each patch changed in these numbers.
                  </p>
                </div>
              </div>
            ) : (
              <>
                {sections.map((section) =>
                  section.id === "stat-table" ? (
                    <StatTableSection key={section.id} section={section} />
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
                  Reading this beside the rankings helps: the <a href="/tier-list/">stand tier list</a> judges
                  the same stands on damage, utility and survivability, the{" "}
                  <a href="/">codes table</a> has the free Arrows and Rokas to roll for them, and{" "}
                  <a href="/updates/">the updates page</a> explains what each patch changed in these numbers.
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
