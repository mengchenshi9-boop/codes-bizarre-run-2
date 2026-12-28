import type { PageContent, PageSection, PageTable } from "@/lib/content";
import { formatDate } from "@/lib/codes-data";

export { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";

/** Frozen copy prose may carry markdown-style links: render them as real
 * anchors instead of printing the raw bracket text. */
export function Prose({ text }: { text: string }) {
  const parts = text.split(/(\[[^\]]+\]\([^)]+\))/g);
  return (
    <>
      {parts.map((part, index) => {
        const match = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
        if (!match) return <span key={index}>{part}</span>;
        const external = /^https?:/.test(match[2]);
        return (
          <a
            key={index}
            href={match[2]}
            {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          >
            {match[1]}
          </a>
        );
      })}
    </>
  );
}

/** An item/step body may carry the copy's own blank-line paragraph breaks;
 * each break renders as its own paragraph so a long item scans as a short
 * lead above its detail instead of one wall of text. */
function BodyParagraphs({ text }: { text: string }) {
  const paragraphs = String(text ?? "").split(/\n\n+/).filter(Boolean);
  return (
    <>
      {paragraphs.map((paragraph, index) => (
        <p key={index}><Prose text={paragraph} /></p>
      ))}
    </>
  );
}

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
              {table.columns.map((column, cellIndex) => (
                <td key={column}>{row.cells[cellIndex] ?? ""}</td>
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
  const StepHeading = headingLevel === 2 ? "h3" : "h4";
  const paragraphs = (section.body ?? "").split(/\n\n+/).filter(Boolean);
  return (
    <section id={section.id} className="doc-section" aria-labelledby={`section-${section.id}`}>
      <Heading id={`section-${section.id}`}>{section.title}</Heading>
      {paragraphs.map((paragraph, index) => (
        <p key={index}><Prose text={paragraph} /></p>
      ))}
      {section.items?.length ? (
        section.listStyle === "terms" ? (
          <dl className="doc-terms">
            {section.items.map((item, index) =>
              typeof item === "string" ? (
                <div key={index} className="doc-term"><dt>{item}</dt><dd /></div>
              ) : (
                <div key={index} className="doc-term">
                  <dt>{item.title}</dt>
                  <dd><Prose text={item.body} /></dd>
                </div>
              ),
            )}
          </dl>
        ) : (
        <ul className="doc-list">
          {section.items.map((item, index) =>
            typeof item === "string" ? (
              <li key={index}><Prose text={item} /></li>
            ) : (
              <li key={index}>
                <strong className="doc-item-title">{item.title}</strong>
                <BodyParagraphs text={item.body} />
              </li>
            ),
          )}
        </ul>
        )
      ) : null}
      {section.steps?.length ? (
        <ol className="doc-steps">
          {section.steps.map((step, index) =>
            typeof step === "string" ? (
              <li key={index}><Prose text={step} /></li>
            ) : (
              <li key={index}>
                {step.body?.includes("\n\n") ? (
                  <StepHeading className="doc-item-title">{step.title}</StepHeading>
                ) : (
                  <strong className="doc-item-title">{step.title}</strong>
                )}
                <div className="doc-item-body"><BodyParagraphs text={step.body} /></div>
              </li>
            ),
          )}
        </ol>
      ) : null}
      {section.images?.length ? (
        <div className="slip-tape">
          {section.images.map((image) => (
            <img
              key={image.src}
              src={image.src}
              alt={image.alt}
              width={480}
              height={600}
              loading="lazy"
            />
          ))}
        </div>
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
