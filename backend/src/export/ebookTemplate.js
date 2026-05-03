import PDF_STYLES from "./pdfStyles.js";

/**
 * Escapes HTML special characters to prevent XSS in generated content.
 */
function esc(str) {
  if (!str) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Converts **bold text** markers to <strong> tags.
 */
function renderNarrative(text) {
  if (!text) return "";
  const escaped = esc(text);
  // Convert **text**: or **text** to bold
  return escaped
    .replace(/\*\*([^*]+)\*\*:?/g, "<strong>$1</strong>")
    .replace(/\n\n/g, "</p><p>")
    .replace(/\n/g, "<br>");
}

/**
 * Renders the cover page.
 */
function renderCover(context) {
  const title = esc(context.sellReady?.titles?.[0] || context.outline?.suggestedTitle || "My Ebook");
  const subtitle = esc(context.sellReady?.subtitle || context.ideaRefinement?.refinedConcept || "");
  const promise = esc(context.productThinking?.productPromise || "");
  const audience = esc(context.ideaRefinement?.targetAudience || "");

  return `
    <div class="cover page-break">
      <div class="cover-badge">Ebook</div>
      <h1 class="cover-title">${title}</h1>
      ${subtitle ? `<p class="cover-subtitle">${subtitle}</p>` : ""}
      ${promise ? `
        <div class="cover-promise">
          <p class="cover-promise-label">What You'll Achieve</p>
          <p class="cover-promise-text">${promise}</p>
        </div>
      ` : ""}
      <div class="cover-footer">Created with Forge · AI Productization Engine</div>
    </div>
  `;
}

/**
 * Renders the "About This Ebook" page — who it's for, the before/after.
 */
function renderAboutPage(context) {
  const ir = context.ideaRefinement;
  const pt = context.productThinking;

  return `
    <div class="page-break">
      <div class="page-header">
        <span class="page-header-title">About This Ebook</span>
        <span class="page-header-brand">Forge</span>
      </div>

      <h2 style="font-size:22pt; margin-bottom:20px; color:#1a120d;">About This Ebook</h2>

      ${ir ? `
        <div style="margin-bottom:24px;">
          <p style="font-size:8pt; letter-spacing:0.14em; text-transform:uppercase; color:#8c7d50; font-family:'JetBrains Mono',monospace; margin-bottom:8px;">Who This Is For</p>
          <p style="font-size:11pt; color:#3a3128; line-height:1.7;">${esc(ir.targetAudience)}</p>
        </div>
        <div style="margin-bottom:24px;">
          <p style="font-size:8pt; letter-spacing:0.14em; text-transform:uppercase; color:#8c7d50; font-family:'JetBrains Mono',monospace; margin-bottom:8px;">The Problem This Solves</p>
          <p style="font-size:11pt; color:#3a3128; line-height:1.7;">${esc(ir.coreProblem)}</p>
        </div>
      ` : ""}

      ${pt ? `
        <div style="display:flex; gap:20px; margin-top:24px;">
          <div style="flex:1; padding:16px; background:#fff5f5; border:1px solid #fcc; border-radius:8px;">
            <p style="font-size:7pt; letter-spacing:0.14em; text-transform:uppercase; color:#c0392b; font-family:'JetBrains Mono',monospace; margin-bottom:8px;">Before</p>
            <p style="font-size:9.5pt; color:#3a3128; line-height:1.6;">${esc(pt.beforeState)}</p>
          </div>
          <div style="flex:1; padding:16px; background:#f0f7f0; border:1px solid #c8ddc7; border-radius:8px;">
            <p style="font-size:7pt; letter-spacing:0.14em; text-transform:uppercase; color:#4a6b45; font-family:'JetBrains Mono',monospace; margin-bottom:8px;">After</p>
            <p style="font-size:9.5pt; color:#3a3128; line-height:1.6;">${esc(pt.afterState)}</p>
          </div>
        </div>
      ` : ""}
    </div>
  `;
}

/**
 * Renders the Table of Contents.
 */
function renderTOC(chapters) {
  if (!chapters?.length) return "";

  const entries = [
    { num: "—", title: "Introduction", page: "" },
    ...chapters.map((ch) => ({ num: `${ch.index}`, title: ch.title, page: "" })),
    { num: "—", title: "Conclusion", page: "" },
  ];

  return `
    <div class="page-break">
      <div class="page-header">
        <span class="page-header-title">Table of Contents</span>
        <span class="page-header-brand">Forge</span>
      </div>

      <h2 style="font-size:22pt; margin-bottom:28px; color:#1a120d;">Table of Contents</h2>

      <div>
        ${entries.map((e) => `
          <div class="toc-entry">
            <span class="toc-number">${e.num === "—" ? "&nbsp;&nbsp;—" : e.num + "."}</span>
            <span class="toc-title">${esc(e.title)}</span>
            <span class="toc-dots"></span>
          </div>
        `).join("")}
      </div>
    </div>
  `;
}

/**
 * Renders the introduction.
 */
function renderIntroduction(introText) {
  if (!introText) return "";
  return `
    <div class="page-break">
      <div class="page-header">
        <span class="page-header-title">Introduction</span>
        <span class="page-header-brand">Forge</span>
      </div>
      <div class="section-divider"><span class="section-divider-label">Introduction</span></div>
      <p>${renderNarrative(introText)}</p>
    </div>
  `;
}

/**
 * Renders a single chapter.
 */
function renderChapter(chapter) {
  return `
    <div class="page-break avoid-break">
      <div class="page-header">
        <span class="page-header-title">Chapter ${chapter.index}</span>
        <span class="page-header-brand">Forge</span>
      </div>

      <div class="section-divider">
        <span class="section-divider-label">Chapter ${chapter.index}</span>
      </div>

      <h2 style="font-size:24pt; margin-bottom:20px; color:#1a120d; line-height:1.15;">${esc(chapter.title)}</h2>

      <p>${renderNarrative(chapter.narrative)}</p>

      ${chapter.example ? `
        <div class="callout callout-example avoid-break">
          <p class="callout-label">Real-World Example</p>
          <p>${esc(chapter.example)}</p>
        </div>
      ` : ""}

      ${chapter.keyTakeaways?.length ? `
        <div class="takeaways avoid-break">
          <p class="takeaways-label">Key Takeaways</p>
          <ul>
            ${chapter.keyTakeaways.map((t) => `<li>${esc(t)}</li>`).join("")}
          </ul>
        </div>
      ` : ""}

      ${chapter.actionItem ? `
        <div class="callout callout-action avoid-break">
          <p class="callout-label">Your Action Item</p>
          <p>${esc(chapter.actionItem)}</p>
        </div>
      ` : ""}
    </div>
  `;
}

/**
 * Renders the conclusion.
 */
function renderConclusion(conclusionText) {
  if (!conclusionText) return "";
  return `
    <div class="page-break">
      <div class="page-header">
        <span class="page-header-title">Conclusion</span>
        <span class="page-header-brand">Forge</span>
      </div>
      <div class="section-divider"><span class="section-divider-label">Conclusion</span></div>
      <h2 style="font-size:22pt; margin-bottom:16px;">Conclusion</h2>
      <p>${renderNarrative(conclusionText)}</p>
    </div>
  `;
}

/**
 * Renders the master checklist from enhancements.
 */
function renderMasterChecklist(enhancements) {
  if (!enhancements?.masterChecklist) return "";
  const { title, items } = enhancements.masterChecklist;

  return `
    <div class="page-break">
      <div class="page-header">
        <span class="page-header-title">Checklist</span>
        <span class="page-header-brand">Forge</span>
      </div>
      <div class="section-divider"><span class="section-divider-label">Bonus</span></div>
      <h2 style="font-size:22pt; margin-bottom:6px;">${esc(title)}</h2>
      <p style="color:#8c7d50; font-size:9pt; margin-bottom:20px;">Use this checklist as your quick reference guide.</p>
      <ul class="checklist">
        ${items?.map((item) => `
          <li>
            <span class="checklist-box"></span>
            <span>${esc(item)}</span>
          </li>
        `).join("")}
      </ul>
    </div>
  `;
}

/**
 * Renders the sell-ready marketing page at the end of the PDF.
 */
function renderSellReadyPage(sellReady) {
  if (!sellReady) return "";

  return `
    <div class="page-break">
      <div class="page-header">
        <span class="page-header-title">Marketing Kit</span>
        <span class="page-header-brand">Forge</span>
      </div>
      <div class="section-divider"><span class="section-divider-label">Sell-Ready Package</span></div>
      <h2 style="font-size:22pt; margin-bottom:20px;">Marketing Kit</h2>

      ${sellReady.titles?.length ? `
        <div class="sell-section avoid-break">
          <p class="sell-section-label">Title Options</p>
          ${sellReady.titles.map((t, i) => `
            <div class="sell-title-option">
              <span class="sell-title-num">${i + 1}.</span>
              <span>${esc(t)}</span>
            </div>
          `).join("")}
        </div>
      ` : ""}

      ${sellReady.hook ? `
        <div class="sell-section avoid-break">
          <p class="sell-section-label">Opening Hook</p>
          <p style="font-style:italic; color:#3a3128;">"${esc(sellReady.hook)}"</p>
        </div>
      ` : ""}

      ${sellReady.productDescription ? `
        <div class="sell-section avoid-break">
          <p class="sell-section-label">Product Description</p>
          <p style="font-size:9.5pt; color:#3a3128; line-height:1.7;">${esc(sellReady.productDescription)}</p>
        </div>
      ` : ""}

      ${sellReady.bulletBenefits?.length ? `
        <div class="sell-section avoid-break">
          <p class="sell-section-label">Benefit Bullets</p>
          ${sellReady.bulletBenefits.map((b) => `
            <div class="bullet-benefit">${esc(b)}</div>
          `).join("")}
        </div>
      ` : ""}

      ${sellReady.pricingPositioning ? `
        <div class="sell-section avoid-break">
          <p class="sell-section-label">Pricing Positioning</p>
          <p style="font-family:'Playfair Display',serif; font-size:18pt; color:#d4a017; margin-bottom:8px;">
            ${esc(sellReady.pricingPositioning.suggestedRange)}
          </p>
          <p style="font-size:9.5pt; color:#3a3128;">${esc(sellReady.pricingPositioning.rationale)}</p>
          <p style="font-style:italic; color:#6e6040; font-size:9pt; margin-top:6px;">
            "${esc(sellReady.pricingPositioning.anchor)}"
          </p>
        </div>
      ` : ""}
    </div>
  `;
}

/**
 * Master ebook template builder.
 * Assembles all sections into a single printable HTML document.
 */
export function buildEbookHTML(context) {
  const { content, enhancements, sellReady, outline } = context;
  const chapters = content?.chapters || [];
  const title = sellReady?.titles?.[0] || outline?.suggestedTitle || "My Ebook";

  const html = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <title>${esc(title)}</title>
      <style>${PDF_STYLES}</style>
    </head>
    <body>
      ${renderCover(context)}
      ${renderAboutPage(context)}
      ${renderTOC(chapters)}
      ${content?.introduction ? renderIntroduction(content.introduction) : ""}
      ${chapters.map(renderChapter).join("")}
      ${content?.conclusion ? renderConclusion(content.conclusion) : ""}
      ${enhancements ? renderMasterChecklist(enhancements) : ""}
      ${sellReady ? renderSellReadyPage(sellReady) : ""}
    </body>
    </html>
  `;

  return html;
}
