import type { NativeRouteProps } from "./registry";
import { siteConfig, type Route } from "@/lib/site-config";
import type { PageSection } from "@/lib/content";
import { SiteHeader, SiteFooter } from "@/components/site/SiteChrome";
import { DocSection, Prose } from "@/components/site/DocParts";
import { uiStringsFor } from "@/lib/ui-strings";
import { formatDate } from "@/lib/codes-data";

/** "The redeem flow, step by step" is an ordered flow: its approved items
 * render as a numbered list instead of the doc bullet list. */
function StepsSection({ section }: { section: PageSection }) {
  const paragraphs = (section.body ?? "").split(/\n\n+/).filter(Boolean);
  return (
    <section id={section.id} className="doc-section" aria-labelledby={`section-${section.id}`}>
      <h2 id={`section-${section.id}`}>{section.title}</h2>
      {paragraphs.map((paragraph, index) => (
        <p key={index}><Prose text={paragraph} /></p>
      ))}
      <ol className="doc-list">
        {(section.items ?? []).map((item, index) =>
          typeof item === "string" ? (
            <li key={index}><Prose text={item} /></li>
          ) : (
            <li key={index}>
              <strong className="doc-item-title">{item.title}</strong>
              <p><Prose text={item.body} /></p>
            </li>
          ),
        )}
      </ol>
    </section>
  );
}

/** How to Redeem Codes in A Bizarre Run: the redemption guide, in the same
 * document family as /stand-stats/, rendering the approved copy from
 * content/how-to-redeem-codes.json as written. */
export default function RedeemGuidePage({ content, route }: { content: NativeRouteProps["content"]; route: Route }) {
  const strings = uiStringsFor(siteConfig.language);
  const sections = content.sections ?? [];
  const ctas = content.ctas ?? [];

  const body = (
    <>
      {sections.map((section) =>
        section.id === "redeem-steps" ? (
          <StepsSection key={section.id} section={section} />
        ) : (
          <DocSection key={section.id} section={section} headingLevel={2} />
        ),
      )}
      <p className="doc-checked">
        Before you spend what the codes pay out: <a href="/tier-list/">the stand
        tier list</a> ranks every stand you can roll, <a href="/stand-stats/">the
        stand stats guide</a> explains each number behind those ranks, and{" "}
        <a href="/about/">How We Check Every Code</a> shows how each code on the
        board earned its status.
      </p>
    </>
  );

  return (
    <>
      <a className="skip-link" href="#main">{strings.skipRedeem}</a>
      <SiteHeader config={siteConfig} />
      <main id="main" tabIndex={-1}>
        <div className="wrap section prose-col">
          <article>
            <h1 className="page-title">{content.h1}</h1>
            {/* The route's own content date, the same lastModified the sitemap
             * lists for this page; never the build time. */}
            {route.lastModified ? (
              <p className="doc-checked">
                Guide last updated:{" "}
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
                <div className="doc-body">{body}</div>
              </div>
            ) : (
              body
            )}
          </article>
        </div>
      </main>
      <SiteFooter config={siteConfig} />
    </>
  );
}
