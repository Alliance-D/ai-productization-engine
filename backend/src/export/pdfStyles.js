/**
 * Shared PDF stylesheet.
 * Imported by both ebook and blueprint HTML templates.
 * Designed for Puppeteer's print rendering.
 */

const PDF_STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;0,700;1,400&family=DM+Sans:wght@300;400;500;600&family=JetBrains+Mono:wght@400;500&display=swap');

  /* ── Reset & base ─────────────────────────────────────────────────── */
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  :root {
    --ink-50:   #f7f6f3;
    --ink-100:  #eeebd8;
    --ink-200:  #ddd8bf;
    --ink-300:  #c5bc99;
    --ink-400:  #a99d70;
    --ink-500:  #8c7d50;
    --ink-600:  #6e6040;
    --ink-700:  #524836;
    --ink-800:  #3a3128;
    --ink-900:  #27201c;
    --ink-950:  #171210;
    --gold-300: #f0d080;
    --gold-400: #e8bc48;
    --gold-500: #d4a017;
    --gold-600: #b8860b;
    --sage-400: #8fad8a;
    --sage-500: #6b8f66;
    --sage-600: #4a6b45;
  }

  html, body {
    font-family: 'DM Sans', system-ui, sans-serif;
    font-size: 10.5pt;
    line-height: 1.7;
    color: #2a2118;
    background: #fff;
    -webkit-font-smoothing: antialiased;
  }

  /* ── Page setup ───────────────────────────────────────────────────── */
  @page {
    size: A4;
    margin: 18mm 20mm 22mm 20mm;
  }

  @page :first { margin-top: 0; }

  /* ── Typography ───────────────────────────────────────────────────── */
  h1, h2, h3, h4 {
    font-family: 'Playfair Display', Georgia, serif;
    line-height: 1.2;
    color: #1a120d;
  }

  p { margin-bottom: 0.85em; }
  p:last-child { margin-bottom: 0; }

  /* ── Utilities ────────────────────────────────────────────────────── */
  .page-break        { page-break-after: always; break-after: page; }
  .avoid-break       { page-break-inside: avoid; break-inside: avoid; }
  .no-margin-bottom  { margin-bottom: 0; }

  /* ── Cover page ───────────────────────────────────────────────────── */
  .cover {
    width: 100%;
    height: 100vh;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    background: linear-gradient(160deg, #171210 0%, #27201c 60%, #1e1710 100%);
    color: white;
    text-align: center;
    padding: 60px 48px;
    position: relative;
    overflow: hidden;
  }

  .cover::before {
    content: '';
    position: absolute;
    top: -30%;
    left: -20%;
    width: 60%;
    height: 60%;
    background: radial-gradient(ellipse, rgba(212,160,23,0.12) 0%, transparent 70%);
    pointer-events: none;
  }

  .cover::after {
    content: '';
    position: absolute;
    bottom: -20%;
    right: -15%;
    width: 50%;
    height: 50%;
    background: radial-gradient(ellipse, rgba(107,143,102,0.07) 0%, transparent 70%);
    pointer-events: none;
  }

  .cover-badge {
    font-family: 'JetBrains Mono', monospace;
    font-size: 7pt;
    letter-spacing: 0.2em;
    text-transform: uppercase;
    color: var(--gold-500);
    background: rgba(212,160,23,0.12);
    border: 1px solid rgba(212,160,23,0.25);
    padding: 4px 14px;
    border-radius: 20px;
    margin-bottom: 28px;
  }

  .cover-title {
    font-family: 'Playfair Display', serif;
    font-size: 36pt;
    font-weight: 700;
    color: #f5edd8;
    line-height: 1.1;
    margin-bottom: 16px;
    max-width: 580px;
  }

  .cover-subtitle {
    font-size: 13pt;
    color: rgba(238,235,216,0.6);
    font-weight: 300;
    max-width: 440px;
    margin-bottom: 48px;
    line-height: 1.5;
  }

  .cover-promise {
    border-top: 1px solid rgba(212,160,23,0.2);
    padding-top: 28px;
    max-width: 400px;
  }

  .cover-promise-label {
    font-size: 6.5pt;
    letter-spacing: 0.18em;
    text-transform: uppercase;
    color: var(--gold-500);
    margin-bottom: 8px;
    font-family: 'JetBrains Mono', monospace;
  }

  .cover-promise-text {
    font-family: 'Playfair Display', serif;
    font-style: italic;
    font-size: 12pt;
    color: rgba(238,235,216,0.75);
    line-height: 1.5;
  }

  .cover-footer {
    position: absolute;
    bottom: 28px;
    left: 0;
    right: 0;
    text-align: center;
    font-size: 7pt;
    color: rgba(238,235,216,0.25);
    letter-spacing: 0.1em;
    font-family: 'JetBrains Mono', monospace;
    text-transform: uppercase;
  }

  /* ── Page header (running header) ─────────────────────────────────── */
  .page-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    border-bottom: 1px solid #e8e0cc;
    padding-bottom: 8px;
    margin-bottom: 24px;
  }

  .page-header-title {
    font-size: 7pt;
    color: #8c7d50;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    font-family: 'JetBrains Mono', monospace;
  }

  .page-header-brand {
    font-size: 7pt;
    color: #c5bc99;
    font-family: 'JetBrains Mono', monospace;
  }

  /* ── Section divider ──────────────────────────────────────────────── */
  .section-divider {
    display: flex;
    align-items: center;
    gap: 12px;
    margin: 28px 0 20px;
  }

  .section-divider::before,
  .section-divider::after {
    content: '';
    flex: 1;
    height: 1px;
    background: #e2d9c4;
  }

  .section-divider-label {
    font-size: 7pt;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: #8c7d50;
    font-family: 'JetBrains Mono', monospace;
    white-space: nowrap;
  }

  /* ── Callout boxes ────────────────────────────────────────────────── */
  .callout {
    border-radius: 8px;
    padding: 14px 16px;
    margin: 16px 0;
  }

  .callout-example {
    background: #fdf9ee;
    border-left: 3px solid var(--gold-500);
    border-radius: 0 8px 8px 0;
  }

  .callout-action {
    background: #f0f7f0;
    border: 1px solid #c8ddc7;
    border-radius: 8px;
  }

  .callout-checkpoint {
    background: #f0f7f0;
    border: 1px solid #c8ddc7;
    border-radius: 8px;
  }

  .callout-label {
    font-size: 7pt;
    font-weight: 600;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    margin-bottom: 5px;
    font-family: 'JetBrains Mono', monospace;
  }

  .callout-example .callout-label   { color: var(--gold-600); }
  .callout-action .callout-label    { color: var(--sage-600); }
  .callout-checkpoint .callout-label { color: var(--sage-600); }

  .callout p { font-size: 9.5pt; color: #3a3128; margin-bottom: 0; }

  /* ── Key takeaways ────────────────────────────────────────────────── */
  .takeaways {
    margin: 16px 0;
    padding: 14px 16px;
    background: #fafaf7;
    border: 1px solid #e2d9c4;
    border-radius: 8px;
  }

  .takeaways-label {
    font-size: 7pt;
    font-weight: 600;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: #6e6040;
    margin-bottom: 8px;
    font-family: 'JetBrains Mono', monospace;
  }

  .takeaways ul {
    list-style: none;
    padding: 0;
    margin: 0;
  }

  .takeaways li {
    display: flex;
    gap: 8px;
    font-size: 9.5pt;
    color: #3a3128;
    margin-bottom: 5px;
    line-height: 1.5;
  }

  .takeaways li::before {
    content: '◇';
    color: var(--gold-500);
    flex-shrink: 0;
  }

  /* ── Checklist ────────────────────────────────────────────────────── */
  .checklist {
    list-style: none;
    padding: 0;
    margin: 0;
  }

  .checklist li {
    display: flex;
    gap: 10px;
    align-items: flex-start;
    font-size: 9.5pt;
    color: #3a3128;
    padding: 5px 0;
    border-bottom: 1px solid #f0ece0;
    line-height: 1.5;
  }

  .checklist li:last-child { border-bottom: none; }

  .checklist-box {
    width: 13px;
    height: 13px;
    border: 1.5px solid #c5bc99;
    border-radius: 3px;
    flex-shrink: 0;
    margin-top: 2px;
  }

  /* ── Tools / tags ─────────────────────────────────────────────────── */
  .tool-tag {
    display: inline-block;
    font-size: 8pt;
    background: #f0ece0;
    border: 1px solid #ddd8bf;
    border-radius: 4px;
    padding: 2px 8px;
    margin: 2px 3px 2px 0;
    color: #524836;
    font-family: 'JetBrains Mono', monospace;
  }

  /* ── Table of contents ────────────────────────────────────────────── */
  .toc-entry {
    display: flex;
    align-items: baseline;
    gap: 0;
    padding: 6px 0;
    border-bottom: 1px solid #f5f1e8;
  }

  .toc-entry:last-child { border-bottom: none; }

  .toc-number {
    font-family: 'JetBrains Mono', monospace;
    font-size: 8pt;
    color: var(--gold-500);
    flex-shrink: 0;
    width: 36px;
  }

  .toc-title {
    flex: 1;
    font-size: 10pt;
    color: #3a3128;
  }

  .toc-dots {
    flex: 1;
    border-bottom: 1px dotted #c5bc99;
    margin: 0 8px;
    margin-bottom: 3px;
  }

  .toc-page {
    font-family: 'JetBrains Mono', monospace;
    font-size: 8pt;
    color: #8c7d50;
    flex-shrink: 0;
  }

  /* ── Sell-ready section ───────────────────────────────────────────── */
  .sell-section {
    background: #fdf9ee;
    border: 1px solid #e2d9c4;
    border-radius: 10px;
    padding: 18px 20px;
    margin: 16px 0;
  }

  .sell-section-label {
    font-size: 7pt;
    font-weight: 600;
    letter-spacing: 0.16em;
    text-transform: uppercase;
    color: var(--gold-600);
    margin-bottom: 8px;
    font-family: 'JetBrains Mono', monospace;
  }

  .sell-title-option {
    display: flex;
    gap: 8px;
    margin-bottom: 8px;
    font-size: 10pt;
    color: #1a120d;
    line-height: 1.4;
  }

  .sell-title-num {
    font-family: 'JetBrains Mono', monospace;
    font-size: 7.5pt;
    color: var(--gold-500);
    flex-shrink: 0;
    margin-top: 2px;
  }

  .bullet-benefit {
    display: flex;
    gap: 8px;
    margin-bottom: 7px;
    font-size: 9.5pt;
    color: #3a3128;
    line-height: 1.5;
  }

  .bullet-benefit::before {
    content: '→';
    color: var(--gold-500);
    flex-shrink: 0;
    font-weight: 600;
  }

  /* ── Step card (blueprint) ────────────────────────────────────────── */
  .step-block {
    border: 1px solid #e2d9c4;
    border-radius: 8px;
    padding: 14px 16px;
    margin: 10px 0;
    background: #fdfcf8;
  }

  .step-number {
    font-family: 'JetBrains Mono', monospace;
    font-size: 7.5pt;
    color: #8c7d50;
    margin-bottom: 4px;
  }

  .step-title {
    font-size: 11pt;
    font-weight: 600;
    color: #1a120d;
    margin-bottom: 10px;
    font-family: 'Playfair Display', serif;
  }

  .step-field-label {
    font-size: 6.5pt;
    font-weight: 600;
    letter-spacing: 0.14em;
    text-transform: uppercase;
    color: #6e6040;
    margin-bottom: 4px;
    margin-top: 10px;
    font-family: 'JetBrains Mono', monospace;
  }

  .step-field-label:first-of-type { margin-top: 0; }
`;

export default PDF_STYLES;
