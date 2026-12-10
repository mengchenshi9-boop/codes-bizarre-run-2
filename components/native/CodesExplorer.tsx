"use client";

import { useMemo, useState } from "react";
import { CODES, DATASET_CHECKED, formatDate, type CodeRow } from "@/lib/codes-data";
import { formatMessage, uiStringsFor } from "@/lib/ui-strings";

/** The code board: filter the checked dataset by status and search, read
 * every source's dated claim per code, copy the working ones in one tap.
 * Everything runs in the visitor's browser; nothing is uploaded. */
export default function CodesExplorer({ language }: { language: string }) {
  const strings = uiStringsFor(language);
  const [status, setStatus] = useState("all");
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState<string | null>(null);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CODES.filter((row) => {
      if (status !== "all" && row.status !== status) return false;
      if (!q) return true;
      return row.code.toLowerCase().includes(q) || row.reward.toLowerCase().includes(q);
    });
  }, [status, query]);

  function copyCode(row: CodeRow) {
    // Feedback first: a clipboard that hangs or is denied must not swallow it.
    setCopied(row.code);
    void navigator.clipboard?.writeText(row.code).catch(() => {
      /* denied clipboard: the code is on screen, the visitor can select it */
    });
    window.setTimeout(() => {
      setCopied((current) => (current === row.code ? null : current));
    }, 2000);
  }

  const statusLabel = (row: CodeRow) =>
    row.status === "working" ? strings.statusWorking : row.status === "disputed" ? strings.statusDisputed : strings.statusExpired;

  return (
    <section
      id="codes-explorer"
      className="board"
      aria-labelledby="codes-explorer-title"
      data-capability="codes-explorer"
      data-operation="tool-spec"
      data-state="result"
    >
      <h2 id="codes-explorer-title" className="board-title">{strings.toolTitle}</h2>
      <p className="board-hint">{strings.toolHint}</p>
      <div className="board-controls">
        <div className="control">
          <label className="field-label" htmlFor="explorer-status">{strings.labelStatus}</label>
          <select
            id="explorer-status"
            className="tool-input select-input"
            name="status"
            data-tool-input="status"
            value={status}
            onChange={(event) => setStatus(event.target.value)}
          >
            <option value="all">{strings.filterAll}</option>
            <option value="working">{strings.filterWorking}</option>
            <option value="disputed">{strings.filterDisputed}</option>
            <option value="expired">{strings.filterExpired}</option>
          </select>
        </div>
        <div className="control">
          <label className="field-label" htmlFor="explorer-search">{strings.labelSearch}</label>
          <input
            id="explorer-search"
            className="tool-input"
            name="search"
            data-tool-input="search"
            type="search"
            placeholder={strings.placeholderSearch}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </div>
      </div>
      <div data-tool-output>
        <p className="board-count" role="status" aria-live="polite">
        {formatMessage(strings.countShowing, { shown: rows.length, total: CODES.length })}
        {" · "}
        {formatMessage(strings.checkedOn, { date: formatDate(DATASET_CHECKED) })}
      </p>
      <ul className="slip-list">
        {rows.map((row, index) => {
          // One solid primary per board: the first working row carries it,
          // the other working rows copy just the same but outlined.
          const isPrimary = index === rows.findIndex((r) => r.status === "working");
          const label = copied === row.code ? strings.copied : strings.copy;
          return (
          <li key={row.code} className="slip">
            <div className="slip-head">
              <span className="slip-code">{row.code}</span>
              <span className={`stamp stamp-${row.status}`}>{statusLabel(row)}</span>
            </div>
            <p className="slip-reward">{row.reward}</p>
            <p className="slip-claims">
              {row.claims.map((claim) => (
                <span key={claim.source} className="slip-claim">
                  <strong>{claim.source}</strong>{" — "}
                  {claim.claim}, {formatDate(claim.checked)}
                </span>
              ))}
              {row.note ? <span className="slip-note">{row.note}</span> : null}
            </p>
            <div className="slip-actions capability-actions">
              {row.status === "working" ? (
                <button
                  type="button"
                  data-tool-primary={isPrimary ? true : undefined}
                  className={
                    copied === row.code
                      ? `copy-btn is-copied ${isPrimary ? "primary" : "copy-btn--tonal"}`
                      : isPrimary
                        ? "copy-btn primary"
                        : "copy-btn copy-btn--tonal"
                  }
                  aria-label={`${label}: ${row.code}`}
                  onClick={() => void copyCode(row)}
                >
                  {label}
                </button>
              ) : (
                <span className="copy-btn copy-btn--dead" aria-hidden="true">
                  {row.status === "disputed" ? strings.statusDisputed : strings.statusExpired}
                </span>
              )}
              <span className="slip-checked">{formatDate(row.lastChecked)}</span>
            </div>
          </li>
          );
        })}
        {rows.length === 0 ? <li className="board-empty">{strings.emptyResult}</li> : null}
      </ul>
      </div>
    </section>
  );
}
