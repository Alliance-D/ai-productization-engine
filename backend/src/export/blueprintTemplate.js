import PDF_STYLES from "./pdfStyles.js";

function esc(str) {
  if (!str) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// ─── Cover ────────────────────────────────────────────────────────────────────

function renderCover(context) {
  const title = esc(context.sellReady?.titles?.[0] || context.outline?.suggestedTitle || "My Blueprint");
  const subtitle = esc(context.sellReady?.subtitle || context.ideaRefinement?.refinedConcept || "");
  const promise = esc(context.productThinking?.productPromise || "");

  return `
    <div class="cover page-break">
      <div class="cover-badge">Step-by-Step Blueprint</div>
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

// ─── About page ───────────────────────────────────────────────────────────────

function renderAboutPage(context) {
  const ir = context.ideaRefinement;
  const pt = context.productThinking;

  return `
    <div class="page-break">
      <div class="page-header">
        <span class="page-header-title">About This Blueprint</span>
        <span class="page-header-brand">Forge</span>
      </div>

      <h2 style="font-size:22pt; margin-bottom:20px;">About This Blueprint</h2>

      ${ir ? `
        <div style="margin-bottom:20px;">
          <p style="font-size:8pt; letter-spacing:0.14em; text-transform:uppercase; color:#8c7d50; font-family:'JetBrains Mono',monospace; margin-bottom:6px;">Who This Is For</p>
          <p style="font-size:11pt; color:#3a3128; line-height:1.7;">${esc(ir.targetAudience)}</p>
        </div>
        <div style="margin-bottom:20px;">
          <p style="font-size:8pt; letter-spacing:0.14em; text-transform:uppercase; color:#8c7d50; font-family:'JetBrains Mono',monospace; margin-bottom:6px;">The Problem This Solves</p>
          <p style="font-size:11pt; color:#3a3128; line-height:1.7;">${esc(ir.coreProblem)}</p>
        </div>
        <div style="margin-bottom:20px;">
          <p style="font-size:8pt; letter-spacing:0.14em; text-transform:uppercase; color:#8c7d50; font-family:'JetBrains Mono',monospace; margin-bottom:6px;">What You'll Achieve</p>
          <p style="font-size:11pt; color:#3a3128; line-height:1.7;">${esc(ir.desiredOutcome)}</p>
        </div>
      ` : ""}

      ${pt ? `
        <div style="display:flex; gap:20px; margin-top:20px;">
          <div style="flex:1; padding:16px; background:#fff5f5; border:1px solid #fcc; border-radius:8px;">
            <p style="font-size:7pt; letter-spacing:0.14em; text-transform:uppercase; color:#c0392b; font-family:'JetBrains Mono',monospace; margin-bottom:6px;">Where You Are Now</p>
            <p style="font-size:9.5pt; color:#3a3128; line-height:1.6;">${esc(pt.beforeState)}</p>
          </div>
          <div style="flex:1; padding:16px; background:#f0f7f0; border:1px solid #c8ddc7; border-radius:8px;">
            <p style="font-size:7pt; letter-spacing:0.14em; text-transform:uppercase; color:#4a6b45; font-family:'JetBrains Mono',monospace; margin-bottom:6px;">Where You'll Be</p>
            <p style="font-size:9.5pt; color:#3a3128; line-height:1.6;">${esc(pt.afterState)}</p>
          </div>
        </div>
      ` : ""}
    </div>
  `;
}

// ─── How to use this blueprint ────────────────────────────────────────────────

function renderHowToUsePage(context) {
  const phases = context.content?.phases || [];

  return `
    <div class="page-break">
      <div class="page-header">
        <span class="page-header-title">How To Use This Blueprint</span>
        <span class="page-header-brand">Forge</span>
      </div>

      <h2 style="font-size:22pt; margin-bottom:16px;">How To Use This Blueprint</h2>

      ${context.content?.overview ? `
        <p style="font-size:11pt; color:#3a3128; line-height:1.7; margin-bottom:24px;">${esc(context.content.overview)}</p>
      ` : ""}

      <div style="margin-top:24px;">
        <p style="font-size:8pt; letter-spacing:0.14em; text-transform:uppercase; color:#8c7d50; font-family:'JetBrains Mono',monospace; margin-bottom:12px;">Blueprint at a Glance</p>
        ${phases.map((ph) => `
          <div style="display:flex; gap:16px; margin-bottom:12px; align-items:flex-start; padding:12px; background:#fdfcf8; border:1px solid #e2d9c4; border-radius:8px;">
            <span style="font-family:'JetBrains Mono',monospace; font-size:8pt; color:#d4a017; background:rgba(212,160,23,0.1); padding:3px 8px; border-radius:4px; flex-shrink:0; margin-top:2px;">
              Phase ${ph.index}
            </span>
            <div>
              <p style="font-weight:600; color:#1a120d; font-size:10.5pt; margin-bottom:2px;">${esc(ph.title)}</p>
              <p style="color:#6e6040; font-size:8.5pt;">${esc(ph.overview || "")}</p>
            </div>
          </div>
        `).join("")}
      </div>
    </div>
  `;
}

// ─── Phase renderer ───────────────────────────────────────────────────────────

function renderPhase(phase) {
  const steps = phase.steps || [];

  return `
    <div class="page-break">
      <div class="page-header">
        <span class="page-header-title">Phase ${phase.index}</span>
        <span class="page-header-brand">Forge</span>
      </div>

      <div class="section-divider">
        <span class="section-divider-label">Phase ${phase.index} of ${phase.index}</span>
      </div>

      <h2 style="font-size:24pt; margin-bottom:6px; color:#1a120d; line-height:1.15;">${esc(phase.title)}</h2>
      ${phase.overview ? `<p style="color:#6e6040; font-size:10pt; margin-bottom:20px; line-height:1.6;">${esc(phase.overview)}</p>` : ""}

      ${steps.map((step) => `
        <div class="step-block avoid-break">
          <p class="step-number">${phase.index}.${step.index}</p>
          <p class="step-title">${esc(step.title)}</p>

          ${step.whatToDo ? `
            <p class="step-field-label">What To Do</p>
            <p style="font-size:9.5pt; color:#3a3128; line-height:1.6;">${esc(step.whatToDo)}</p>
          ` : ""}

          ${step.howToDoIt ? `
            <p class="step-field-label">How To Do It</p>
            <p style="font-size:9.5pt; color:#3a3128; line-height:1.7;">${esc(step.howToDoIt)}</p>
          ` : ""}

          ${step.tools?.length ? `
            <p class="step-field-label">Tools & Resources</p>
            <div style="margin-top:4px;">
              ${step.tools.map((t) => `<span class="tool-tag">${esc(t)}</span>`).join("")}
            </div>
          ` : ""}

          ${step.checkpoint ? `
            <div class="callout callout-checkpoint" style="margin-top:12px; margin-bottom:0;">
              <p class="callout-label">✓ Checkpoint</p>
              <p>${esc(step.checkpoint)}</p>
            </div>
          ` : ""}
        </div>
      `).join("")}

      ${phase.phaseChecklist?.length ? `
        <div style="margin-top:20px; padding:14px 16px; background:#fafaf7; border:1px solid #e2d9c4; border-radius:8px;" class="avoid-break">
          <p style="font-size:7.5pt; letter-spacing:0.14em; text-transform:uppercase; color:#6e6040; font-family:'JetBrains Mono',monospace; margin-bottom:10px;">
            Phase ${phase.index} Checklist
          </p>
          <ul class="checklist">
            ${phase.phaseChecklist.map((item) => `
              <li>
                <span class="checklist-box"></span>
                <span>${esc(item)}</span>
              </li>
            `).join("")}
          </ul>
        </div>
      ` : ""}
    </div>
  `;
}

// ─── Final checklist ──────────────────────────────────────────────────────────

function renderFinalChecklist(enhancements) {
  if (!enhancements?.masterChecklist) return "";
  const { title, items } = enhancements.masterChecklist;

  return `
    <div class="page-break">
      <div class="page-header">
        <span class="page-header-title">Completion Checklist</span>
        <span class="page-header-brand">Forge</span>
      </div>
      <div class="section-divider"><span class="section-divider-label">Completion</span></div>
      <h2 style="font-size:22pt; margin-bottom:6px;">${esc(title)}</h2>
      <p style="color:#8c7d50; font-size:9pt; margin-bottom:20px;">
        Use this checklist to verify you've completed every major action in this blueprint.
      </p>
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

// ─── Quick wins ───────────────────────────────────────────────────────────────

function renderQuickWins(enhancements) {
  if (!enhancements?.quickWins?.length) return "";

  return `
    <div style="margin-top:28px;" class="avoid-break">
      <div class="section-divider"><span class="section-divider-label">Quick Wins</span></div>
      <h3 style="font-size:16pt; margin-bottom:12px;">Start Here — 5 Quick Wins</h3>
      <p style="color:#6e6040; font-size:9.5pt; margin-bottom:14px;">
        Complete these in your first session to build immediate momentum.
      </p>
      ${enhancements.quickWins.map((win, i) => `
        <div style="display:flex; gap:10px; margin-bottom:8px; font-size:9.5pt; color:#3a3128; line-height:1.5;">
          <span style="font-family:'JetBrains Mono',monospace; font-size:8pt; color:#d4a017; flex-shrink:0; margin-top:2px;">${i + 1}.</span>
          <span>${esc(win)}</span>
        </div>
      `).join("")}
    </div>
  `;
}

// ─── Sell-ready ───────────────────────────────────────────────────────────────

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

// ─── Master builder ───────────────────────────────────────────────────────────

export function buildBlueprintHTML(context) {
  const { content, enhancements, sellReady, outline } = context;
  const phases = content?.phases || [];
  const title  = sellReady?.titles?.[0] || outline?.suggestedTitle || "My Blueprint";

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
      ${renderHowToUsePage(context)}
      ${phases.map(renderPhase).join("")}
      ${enhancements ? renderFinalChecklist(enhancements) : ""}
      ${enhancements ? renderQuickWins(enhancements) : ""}
      ${sellReady ? renderSellReadyPage(sellReady) : ""}
    </body>
    </html>
  `;

  return html;
}
