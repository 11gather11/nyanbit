// Rendered in a <style> by the page, so the prerendered HTML carries it and nothing global changes.
export const workshopCss = `
.workshop .ws-example {
  padding: 10px 12px;
  border: 2px dashed var(--line);
  border-radius: var(--radius);
}
.workshop .ws-example > summary {
  cursor: pointer;
  font-weight: 800;
}
.workshop .ws-example[open] > summary {
  margin-bottom: 10px;
}
.workshop .ws-example .ws-stage {
  padding-top: 0;
  border-top: 0;
}
.workshop .ws-stage {
  display: grid;
  gap: 12px;
  min-width: 0;
  padding-top: 14px;
  border-top: 3px dashed var(--line);
}
.workshop .ws-stage:first-of-type {
  padding-top: 0;
  border-top: 0;
}
.workshop .ws-stage > h2 {
  margin: 0;
  font-size: 1.15rem;
}
.workshop .ws-task {
  margin: 0;
  font-weight: 700;
}
.workshop .ws-listing {
  margin: 0;
}
.workshop .ws-listing .code-line.error {
  background: color-mix(in srgb, var(--rose) 30%, transparent);
  border-left-color: var(--rose);
}
.workshop .ws-listing .code-line.error .code-gutter::after {
  content: '!';
  color: var(--rose);
  font-weight: 900;
}
.workshop .ws-listing-label {
  margin: 0;
  font-weight: 800;
  font-size: 0.9rem;
  color: var(--ink-soft);
}
.workshop .ws-choices legend {
  flex-basis: 100%;
}
.workshop .ws-choices label {
  font-family: var(--mono);
}
.workshop .ws-note {
  margin: 0;
  color: var(--ink-soft);
  font-size: 0.92rem;
}
.workshop .ws-checks {
  display: grid;
  gap: 6px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.workshop .ws-checks li {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 6px 10px;
  border: 2px solid var(--line);
  border-radius: var(--radius);
  background: var(--surface);
  font-weight: 800;
}
.workshop .ws-checks li::before {
  content: '・';
  display: inline-grid;
  place-items: center;
  flex: none;
  width: 26px;
  height: 26px;
  border: 2px solid var(--line);
  border-radius: 3px;
  font-family: var(--mono);
}
.workshop .ws-checks li.pass {
  border-color: var(--green-ink);
  background: var(--green-soft);
}
.workshop .ws-checks li.pass::before {
  content: '✓';
  border-color: #30233f;
  background: var(--green);
  color: #30233f;
}
.workshop .ws-checks li.fail::before {
  content: '×';
  border-color: #30233f;
  background: var(--rose);
  color: #30233f;
}
.workshop .ws-checks-title {
  margin: 4px 0 0;
  font-size: 1rem;
}
.workshop .ws-cat {
  padding: 22px 26% 4px;
}
.workshop .first-checklist {
  font-size: 0.95rem;
}
`
