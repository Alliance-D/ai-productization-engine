import puppeteer from "puppeteer-core";
import chromium  from "@sparticuz/chromium";
import { buildEbookHTML }     from "./ebookTemplate.js";
import { buildBlueprintHTML } from "./blueprintTemplate.js";
import { existsSync } from "fs";

/**
 * Resolves the Chromium executable path across environments:
 *   1. CHROMIUM_PATH env var (set this on Railway if nixpacks installs it)
 *   2. Common system paths (macOS, Linux, Windows dev machines)
 *   3. @sparticuz/chromium bundled binary (serverless fallback)
 */
async function getExecutablePath() {
  // Explicit override
  if (process.env.CHROMIUM_PATH && existsSync(process.env.CHROMIUM_PATH)) {
    return process.env.CHROMIUM_PATH;
  }

  // Common system paths
  const systemPaths = [
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "/usr/bin/google-chrome",
    "/usr/bin/google-chrome-stable",
    "/snap/bin/chromium",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
  ];

  for (const p of systemPaths) {
    if (existsSync(p)) return p;
  }

  // @sparticuz/chromium (works on Railway/Lambda/Render without Nixpacks)
  return chromium.executablePath();
}

/**
 * Launches a Puppeteer browser instance.
 */
async function getBrowser() {
  const executablePath = await getExecutablePath();

  const isLocal = process.env.NODE_ENV !== "production";

  return puppeteer.launch({
    executablePath,
    headless: true,
    args: [
      "--no-sandbox",
      "--disable-setuid-sandbox",
      "--disable-dev-shm-usage",
      "--disable-gpu",
      "--no-first-run",
      "--no-zygote",
      isLocal ? "" : "--single-process",
    ].filter(Boolean),
    defaultViewport: { width: 1280, height: 800 },
  });
}

/**
 * Renders an HTML string to a PDF Buffer via Puppeteer.
 */
async function htmlToPDF(html) {
  let browser;
  try {
    browser = await getBrowser();
    const page = await browser.newPage();

    await page.setContent(html, {
      waitUntil: "networkidle0",
      timeout: 60000,
    });

    // Wait for web fonts
    await page.evaluateHandle("document.fonts.ready");

    const pdf = await page.pdf({
      format: "A4",
      printBackground: true,
      preferCSSPageSize: true,
      margin: {
        top: "0",
        right: "0",
        bottom: "0",
        left: "0",
      },
    });

    return pdf;
  } finally {
    if (browser) {
      await browser.close().catch(() => {});
    }
  }
}

/**
 * Main export function.
 * Branches to ebook or blueprint template based on productType.
 *
 * @param   {Object} context  Full pipeline context
 * @returns {Buffer}          PDF file buffer
 */
export async function generatePDF(context) {
  if (!context.content) {
    throw new Error("Content must be generated before exporting. Complete step 4 first.");
  }

  const html =
    context.productType === "ebook"
      ? buildEbookHTML(context)
      : buildBlueprintHTML(context);

  return htmlToPDF(html);
}

/**
 * Derives a safe, readable filename from the product title.
 */
export function getPDFFilename(context) {
  const raw =
    context.sellReady?.titles?.[0] ||
    context.outline?.suggestedTitle ||
    `my-${context.productType}`;

  const safe = raw
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .trim()
    .slice(0, 60);

  return `${safe || "product"}.pdf`;
}
