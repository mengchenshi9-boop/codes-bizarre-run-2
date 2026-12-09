import type { PageContent, PageSection, PageTable } from "@/lib/content";
import { formatDate } from "@/lib/codes-data";

export { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";

type SectionTableProps = { table: PageTable };

function SectionTable({ table }: SectionTableProps) {
  return (
    <div className="table-scroll">
      <table className="data-table">
        <caption>{table.caption}</caption>
        <thead>
          <tr>
            {table.columns.map((column) => (
              <th key={column} scope="col">{column}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row, index) => (
            <tr key={index}>
              {table.columns.map((column) => (
                <td key={column}>{row[column] ?? ""}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** One approved section, rendered in the copy's own order: heading, body
 * paragraphs, then its list or table. */
export function DocSection({ section, headingLevel }: { section: PageSection; headingLevel: 2 | 3 }) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const paragraphs = (section.body ?? "").split(/\n\n+/).filter(Boolean);
  return (
    <section className="doc-section" aria-labelledby={`section-${section.id}`}>
      <Heading id={`section-${section.id}`}>{section.title}</Heading>
      {paragraphs.map((paragraph, index) => (
        <p key={index}>{paragraph}</p>
      ))}
      {section.items?.length ? (
        <ul className="doc-list">
          {section.items.map((item, index) => (
            <li key={index}>{item}</li>
          ))}
        </ul>
      ) : null}
      {section.steps?.length ? (
        <ol className="doc-list">
          {section.steps.map((step, index) => (
            <li key={index}>{step}</li>
          ))}
        </ol>
      ) : null}
      {section.table ? <SectionTable table={section.table} /> : null}
    </section>
  );
}

/** The anchor id a section renders under. The code board on the home page
 * owns `active-codes` (the approved primary CTA scrolls to it), so a draft
 * section carrying that id renders beside it under a derived id. */
export function sectionAnchorId(id: string, taken: string[] = ["active-codes"]): string {
  return taken.includes(id) ? `${id}-table` : id;
}

export function LastChecked({ iso }: { iso: string }) {
  return (
    <p className="doc-checked">
      Checked{" "}
      <time dateTime={iso}>{formatDate(iso)}</time>
    </p>
  );
}

export function pageSections(content: PageContent): PageSection[] {
  return content.sections ?? [];
}
