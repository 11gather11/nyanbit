// Only this page uses these rules, and every one sits under `.grad-page`. They ride along with the
// page so the prerendered HTML is styled before any script runs.
export const graduationCss = `
.grad-page .grad {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 20px;
  max-width: 1120px;
  margin: 0 auto;
  padding: 18px 16px 24px;
}
.grad-page .grad-checklist { margin-top: 8px; }
.grad-page .grad-panel {
  display: grid;
  gap: 12px;
  min-width: 0;
  padding: clamp(12px, 3vw, 22px);
  background: var(--surface);
  border: 3px solid var(--edge);
  border-radius: var(--radius);
  box-shadow: 0 5px 0 var(--drop);
  scroll-margin-top: 90px;
}
.grad-page .grad-panel > h2 { margin: 0; font-size: 1.3rem; }
.grad-page .grad-panel h3 { margin: 6px 0 0; font-size: 1.05rem; }
.grad-page .grad-lead { margin: 0; color: var(--ink-soft); }
.grad-page .grad-help { margin: 0; color: var(--ink-soft); font-size: 0.9rem; }
.grad-page .grad-help.warn { color: var(--accent-ink); font-weight: 800; }
.grad-page .grad-small { margin: 4px 0 0; font-weight: 800; font-size: 0.9rem; }

/* Build: the form beside the code it becomes */
.grad-page .grad-build {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 16px;
}
.grad-page .grad-form { display: grid; gap: 12px; min-width: 0; }
.grad-page .grad-group {
  display: grid;
  gap: 8px;
  min-width: 0;
  margin: 0;
  padding: 10px 12px 14px;
  border: 2px solid var(--line);
  border-radius: var(--radius);
  background: var(--bg);
}
.grad-page .grad-group.lit { border-color: var(--accent); box-shadow: inset 4px 0 0 var(--accent); }
.grad-page .grad-group legend { padding: 0 6px; font-weight: 900; }
.grad-page .grad-row { display: flex; flex-wrap: wrap; gap: 8px 14px; align-items: end; }
.grad-page .grad-pick { display: inline-grid; gap: 2px; font-size: 0.88rem; font-weight: 800; }
.grad-page .grad-pick select,
.grad-page .grad-pick input,
.grad-page .grad-keep textarea {
  min-height: 40px;
  padding: 4px 8px;
  border: 2px solid var(--edge);
  border-radius: var(--radius);
  background: var(--surface);
  color: var(--ink);
  font: inherit;
  font-weight: 700;
}
.grad-page .grad-pick select:disabled { opacity: 0.45; }
.grad-page .grad-name input { width: 10em; }
.grad-page .grad-name input[aria-invalid='true'] { border-color: var(--rose-ink); }
.grad-page .grad-presets { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
.grad-page .grad-presets .grad-small { margin: 0 4px 0 0; }
.grad-page .grad-table { width: 100%; border-collapse: collapse; font-size: 0.9rem; }
.grad-page .grad-table th,
.grad-page .grad-table td { padding: 4px 2px; text-align: left; vertical-align: middle; }
.grad-page .grad-table thead th { color: var(--ink-soft); font-size: 0.8rem; }
.grad-page .grad-table tr.off th { color: var(--ink-soft); }
.grad-page .grad-check { display: inline-flex; gap: 6px; align-items: center; font-weight: 800; }
.grad-page .grad-check input { width: 20px; height: 20px; accent-color: var(--accent); }
.grad-page .grad-rules { display: grid; gap: 8px; margin: 0; padding: 0; list-style: none; }
.grad-page .grad-rule {
  display: grid;
  gap: 4px;
  padding: 8px 10px;
  border: 2px dashed var(--line);
  border-radius: var(--radius);
}
.grad-page .grad-rule-n { font-family: var(--mono); font-weight: 900; font-size: 0.85rem; }
.grad-page .grad-rule-body { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; font-weight: 800; }
.grad-page .grad-rule .text-link { justify-self: start; font-size: 0.88rem; }

.grad-page .grad-side { display: grid; gap: 14px; align-content: start; min-width: 0; }
.grad-page .grad-code,
.grad-page .grad-lint { display: grid; gap: 6px; min-width: 0; }
.grad-page .grad-lint > button { justify-self: start; }
.grad-page .grad-now { margin: 0; font-weight: 800; font-size: 0.88rem; color: var(--accent-ink); }
.grad-page .grad-pre {
  margin: 0;
  max-height: 32rem;
  overflow: auto;
  padding: 12px 0;
  background: var(--code-bg);
  color: var(--code-ink);
  border-radius: var(--radius);
  font-size: 0.82rem;
  line-height: 1.7;
}
.grad-page .grad-pre code { background: none; padding: 0; display: block; min-width: max-content; }
.grad-page .grad-part { display: block; padding: 0 14px; border-left: 4px solid transparent; }
.grad-page .grad-part.lit { background: var(--code-now); border-left-color: var(--code-kw); }
.grad-page .grad-comment { color: var(--code-soft); }
.grad-page .grad-ok { margin: 0; font-weight: 800; color: var(--green-ink); }
.grad-page .grad-issues { margin: 0; padding-left: 1.2em; color: var(--accent-ink); font-weight: 700; }
.grad-page .grad-hint {
  margin: 0;
  padding: 8px 12px;
  border-left: 6px solid var(--gold);
  background: var(--gold-soft);
  border-radius: 0 var(--radius) var(--radius) 0;
  font-weight: 700;
}

/* Play */
.grad-page .grad-play {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 14px;
}
.grad-page .grad-cat { padding: 36px 16% 6px; }
.grad-page .grad-hud { display: grid; gap: 8px; align-content: start; }
.grad-page .grad-goal { margin: 0; font-weight: 800; }
.grad-page .grad-day { margin: 0; font-family: var(--mono); font-weight: 900; }
.grad-page .grad-stats { display: grid; gap: 4px; margin: 0; padding: 0; list-style: none; }
.grad-page .grad-stats li {
  display: grid;
  grid-template-columns: 5.5em minmax(0, 1fr) 2em;
  align-items: center;
  gap: 8px;
  font-weight: 800;
}
.grad-page .grad-bar { display: grid; grid-template-columns: repeat(10, 1fr); gap: 2px; height: 16px; }
.grad-page .grad-bar i { background: color-mix(in srgb, var(--ink) 14%, transparent); }
.grad-page .grad-bar i.on { background: var(--green-ink); }
.grad-page .grad-stats li.low .grad-bar i.on { background: var(--rose-ink); }
.grad-page .grad-stats b { font-family: var(--mono); text-align: right; }
.grad-page .grad-care { display: flex; flex-wrap: wrap; gap: 8px; }
.grad-page .grad-care .btn { flex: 1 1 7em; }
.grad-page .grad-status { min-height: 1em; }
.grad-page .grad-status .feedback { margin-top: 4px; }
.grad-page .grad-turn {
  padding: 10px 14px;
  border: 2px solid var(--line);
  border-radius: var(--radius);
  background: var(--bg);
}
.grad-page .grad-turn ul { margin: 6px 0 0; padding-left: 1.2em; }
.grad-page .grad-source { font-weight: 800; }
.grad-page .grad-checks-run { font-size: 0.9rem; color: var(--ink-soft); }
.grad-page .grad-checks-run li.yes { color: var(--ink); font-weight: 800; }
.grad-page .grad-log summary { cursor: pointer; font-weight: 800; }
.grad-page .grad-log ol { margin: 6px 0 0; padding-left: 1.4em; font-size: 0.9rem; }

/* Test */
.grad-page .grad-tests { display: grid; gap: 12px; min-width: 0; }
.grad-page .grad-scroll { overflow-x: auto; }
.grad-page .grad-records,
.grad-page .grad-compare { width: 100%; border-collapse: collapse; font-size: 0.9rem; }
.grad-page .grad-records th,
.grad-page .grad-records td,
.grad-page .grad-compare th,
.grad-page .grad-compare td {
  padding: 6px 8px;
  border-bottom: 2px solid var(--line);
  text-align: left;
  vertical-align: top;
}
.grad-page .grad-records { min-width: 34rem; }
.grad-page .grad-records tbody th,
.grad-page .grad-records .text-link { white-space: nowrap; }
.grad-page .grad-records tr.changed { background: var(--gold-soft); }
.grad-page .grad-flag { color: var(--accent-ink); }
.grad-page .grad-compare tr.diff { background: var(--gold-soft); box-shadow: inset 4px 0 0 var(--accent); }
.grad-page .grad-steps { margin: 0; padding-left: 1.4em; }
.grad-page .grad-steps li + li { margin-top: 4px; }

/* Keep */
.grad-page .grad-keep { display: grid; gap: 10px; min-width: 0; }
.grad-page .grad-keep textarea { width: 100%; resize: vertical; font-weight: 500; }
.grad-page .grad-note { font-weight: 800; }
.grad-page .grad-notice { margin: 0; min-height: 1.6em; font-weight: 800; color: var(--green-ink); }
.grad-page .grad-revisions { display: grid; gap: 6px; margin: 0; padding: 0; list-style: none; }
.grad-page .grad-revisions li { display: flex; flex-wrap: wrap; gap: 6px 14px; align-items: center; }

@media (min-width: 880px) {
  .grad-page .grad-build { grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr); }
  .grad-page .grad-side { position: sticky; top: 76px; }
  .grad-page .grad-play { grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr); }
  .grad-page .grad-turn,
  .grad-page .grad-log { grid-column: 1 / -1; }
}

html:not(.js) .grad-page .grad-panel { display: none; }
`
