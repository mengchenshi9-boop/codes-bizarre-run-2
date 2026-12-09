"use client";

import { useState } from "react";
import { siteConfig } from "@/lib/site-config";
import { uiStringsFor } from "@/lib/ui-strings";

/** The site's shared header. One row on desktop; a menu drawer on a phone. */
export function SiteHeader({ currentPath }: { currentPath: string }) {
  const strings = uiStringsFor(siteConfig.language);
  const [open, setOpen] = useState(false);

  const normalize = (href: string) => (href.length > 1 ? href.replace(/\/+$/, "") : href);
  const isCurrent = (href: string) => normalize(currentPath) === normalize(href);

  return (
    <header className="site-header">
      <div className="wrap header-row">
        <a className="brand" href="/" aria-label={siteConfig.brandName}>
          <span className="brand-mark" aria-hidden="true">CBR</span>
          <span className="brand-name">{siteConfig.brandName}</span>
        </a>
        <nav className="header-nav" aria-label={strings.navHome}>
          {siteConfig.nav.map((item) => (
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
        <nav id="site-menu" className="menu-panel" aria-label={strings.navHome}>
          <div className="wrap menu-list">
            {siteConfig.nav.map((item) => (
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
  );
}

/** The site's shared footer: the nav's own groups, the smallprint, the note. */
export function SiteFooter() {
  const strings = uiStringsFor(siteConfig.language);
  const groups =
    siteConfig.footerGroups && siteConfig.footerGroups.length
      ? siteConfig.footerGroups
      : [{ title: strings.navHome, links: siteConfig.nav }];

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
        {siteConfig.footerNote ? <p>{siteConfig.footerNote}</p> : null}
        <p>{strings.copyright.replace("{year}", String(new Date().getFullYear()))}</p>
      </div>
    </footer>
  );
}
