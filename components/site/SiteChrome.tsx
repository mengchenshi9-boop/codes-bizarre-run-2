"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import type { SiteConfig } from "@/lib/site-config";
import { SiteEvents } from "@/components/SiteEvents";
import { uiStringsFor } from "@/lib/ui-strings";

/** The site's shared header, driven by config: brand, config.nav with
 * aria-current from usePathname, a menu drawer on a phone. SiteEvents rides
 * here (it renders nothing) so every page that shows the header reports
 * page_view and export presses to the site's own record. */
export function SiteHeader({ config, currentPath }: { config: Pick<SiteConfig, "language" | "brandName" | "brandLogo" | "nav">; currentPath?: string }) {
  const pathname = currentPath ?? usePathname();
  const strings = uiStringsFor(config.language);
  const [open, setOpen] = useState(false);

  const normalize = (href: string) => (href.length > 1 ? href.replace(/\/+$/, "") : href);
  const isCurrent = (href: string) => normalize(pathname ?? "/") === normalize(href);

  return (
    <>
      <SiteEvents />
      <header className="site-header">
      <div className="wrap header-row">
        <a className="brand" href="/" aria-label={config.brandName}>
          {config.brandLogo ? (
            <img className="brand-logo" src={config.brandLogo} alt={config.brandName} />
          ) : (
            <span className="brand-mark" aria-hidden="true">CBR</span>
          )}
          <span className="brand-name">{config.brandName}</span>
        </a>
        <nav className="header-nav" aria-label="Main">
          {config.nav.map((item) => (
            <a
              key={item.href}
              className="nav-link"
              href={item.href}
              aria-current={isCurrent(item.href) ? "page" : undefined}
            >
              {item.label}
            </a>
          ))}
        </nav>
        <button
          type="button"
          className="menu-btn"
          aria-expanded={open}
          aria-controls="site-menu"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? strings.menuClose : strings.menuOpen}
        </button>
      </div>
      {open ? (
        <nav id="site-menu" className="menu-panel" aria-label="Main">
          <div className="wrap menu-list">
            {config.nav.map((item) => (
              <a
                key={item.href}
                className="nav-link"
                href={item.href}
                aria-current={isCurrent(item.href) ? "page" : undefined}
                onClick={() => setOpen(false)}
              >
                {item.label}
              </a>
            ))}
          </div>
        </nav>
      ) : null}
      </header>
    </>
  );
}

/** The site's shared footer: config.footerGroups, the smallprint, the note. */
export function SiteFooter({ config }: { config: Pick<SiteConfig, "language" | "footerGroups" | "footerNote" | "nav"> }) {
  const strings = uiStringsFor(config.language);
  const groups =
    config.footerGroups && config.footerGroups.length
      ? config.footerGroups
      : [{ title: strings.navHome, links: config.nav }];

  return (
    <footer className="site-footer">
      <div className="wrap footer-grid">
        {groups.map((group) => (
          <div key={group.title} className="footer-group">
            <h2 className="footer-title">{group.title}</h2>
            {group.links.map((link) => (
              <a key={link.href} className="footer-link" href={link.href}>
                {link.label}
              </a>
            ))}
          </div>
        ))}
      </div>
      <div className="wrap footer-small">
        {config.footerNote ? <p>{config.footerNote}</p> : null}
        <p>{strings.copyright.replace("{year}", String(new Date().getFullYear()))}</p>
      </div>
    </footer>
  );
}
