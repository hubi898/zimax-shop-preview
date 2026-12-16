import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const stash = path.join(root, ".static-stash");
const movedDir = path.join(stash, "moved");
const originalsDir = path.join(stash, "originals");
const base = (process.env.PAGES_BASE_PATH || "/zimax-shop-preview").replace(/\/$/, "") || "/zimax-shop-preview";

const movable = [
  ["src/middleware.ts", "middleware.ts", "src/middleware.ts"],
  ["src/app/api", "api", "src/app/api"],
  ["src/app/admin", "admin", "src/app/admin"],
  ["src/app/placanje", "placanje", "src/app/placanje"],
];

const huAliases = [
  ["korpa", "kosar"],
  ["kontakt", "kapcsolat"],
  ["pretraga", "kereses"],
  ["porudzbina", "megrendeles"],
  ["lista-zelja", "kivansaglista"],
  ["uporedjivanje", "osszehasonlitas"],
  ["nase-prodavnice", "uzleteink"],
  ["isporuka", "kiszallitas"],
  ["reklamacije", "reklamacio"],
  ["kako-naruciti", "hogyan-rendeljek"],
  ["odustajanje", "elallas"],
  ["zastita-privatnosti", "adatvedelmi-nyilatkozat"],
  ["opsti-uslovi", "aszf"],
  ["upravljanje-licnim-podacima", "szemelyes-adatok"],
  ["katalozi", "katalogusok"],
  ["galerije", "galeriak"],
  ["novosti", "hirek"],
];

function restoreOriginals() {
  if (!fs.existsSync(originalsDir)) return;
  const stack = [originalsDir];
  while (stack.length) {
    const current = stack.pop();
    for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
      const full = path.join(current, entry.name);
      if (entry.isDirectory()) stack.push(full);
      else {
        const rel = path.relative(originalsDir, full);
        const dest = path.join(root, rel);
        fs.mkdirSync(path.dirname(dest), { recursive: true });
        fs.copyFileSync(full, dest);
      }
    }
  }
  fs.rmSync(originalsDir, { recursive: true, force: true });
}

function restoreMoved() {
  if (!fs.existsSync(movedDir)) return;
  for (const [, name, destRel] of movable) {
    const from = path.join(movedDir, name);
    if (!fs.existsSync(from)) continue;
    const dest = path.join(root, destRel);
    if (fs.existsSync(dest)) fs.rmSync(dest, { recursive: true, force: true });
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.renameSync(from, dest);
  }
  fs.rmSync(movedDir, { recursive: true, force: true });
}

function recover() {
  restoreOriginals();
  restoreMoved();
  if (fs.existsSync(stash) && fs.readdirSync(stash).length === 0) fs.rmdirSync(stash);
}

function saveAndWrite(rel, next) {
  const abs = path.join(root, rel);
  const original = fs.readFileSync(abs, "utf8");
  if (original === next) return;
  const saved = path.join(originalsDir, rel);
  fs.mkdirSync(path.dirname(saved), { recursive: true });
  if (!fs.existsSync(saved)) fs.writeFileSync(saved, original);
  fs.writeFileSync(abs, next);
}

function moveServerFiles() {
  fs.mkdirSync(movedDir, { recursive: true });
  for (const [rel, name] of movable) {
    const abs = path.join(root, rel);
    if (!fs.existsSync(abs)) throw new Error(`Missing ${rel} before the static export`);
    fs.renameSync(abs, path.join(movedDir, name));
  }
}

function patchLayout() {
  const rel = "src/app/[locale]/layout.tsx";
  const source = fs.readFileSync(path.join(root, rel), "utf8");
  const next = source
    .replace(
      'export const dynamic = "force-dynamic";',
      'export const dynamic = "force-static";\nexport const dynamicParams = false;',
    )
    .replace(
      "  const pathname = (await headers()).get(\"x-pathname\") || `/${locale}`;\n  const alternate = await alternateHref(pathname);",
      "  const alternate = `/${locale === \"sr\" ? \"hu\" : \"sr\"}`;",
    );
  if (next.includes("headers()")) throw new Error("Could not remove headers() from the locale layout");
  saveAndWrite(rel, next);
}

function patchPages() {
  const dir = path.join(root, "src/app/[locale]");
  const files = [];
  const walk = (current) => {
    for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
      const full = path.join(current, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.name === "page.tsx") files.push(full);
    }
  };
  walk(dir);
  const banner = 'export const dynamic = "force-static";\nexport const dynamicParams = false;\n\n';
  for (const file of files) {
    const source = fs.readFileSync(file, "utf8");
    if (source.includes("export const dynamic")) continue;
    const marker = source.search(/^export /m);
    const next = marker < 0 ? banner + source : source.slice(0, marker) + banner + source.slice(marker);
    saveAndWrite(path.relative(root, file), next);
  }
}

function writePreviewIndex() {
  const raw = JSON.parse(fs.readFileSync(path.join(root, "data/catalog.json"), "utf8"));
  const slugOf = (translations, locale) => translations?.[locale]?.slug || translations?.sr?.slug || "";
  const nameOf = (translations, locale) => translations?.[locale]?.name || translations?.sr?.name || "";
  const index = {
    products: raw.products
      .filter((product) => product.visible !== false)
      .map((product) => ({
        id: product.id,
        sku: product.sku,
        price: product.priceGross,
        orderable: Boolean(product.orderable),
        isNew: Boolean(product.isNew),
        image: product.imageUrl || null,
        name: { sr: nameOf(product.translations, "sr"), hu: nameOf(product.translations, "hu") },
        slug: { sr: slugOf(product.translations, "sr"), hu: slugOf(product.translations, "hu") },
      })),
    categories: raw.categories.flatMap((category) => {
      const sr = slugOf(category.translations, "sr");
      if (!sr) return [];
      return [{ id: category.id, slug: { sr, hu: slugOf(category.translations, "hu") } }];
    }),
    brands: raw.brands.flatMap((brand) => {
      const sr = slugOf(brand.translations, "sr");
      if (!sr) return [];
      return [{ id: brand.id, slug: { sr, hu: slugOf(brand.translations, "hu") } }];
    }),
  };
  saveAndWrite("src/lib/preview-index.json", `${JSON.stringify(index)}\n`);
}

function runNext() {
  const existing = process.env.NODE_OPTIONS || "";
  const nodeOptions = existing.includes("max-old-space-size") ? existing : `${existing} --max-old-space-size=6144`.trim();
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [path.join(root, "node_modules/next/dist/bin/next"), "build"], {
      cwd: root,
      stdio: "inherit",
      env: {
        ...process.env,
        STATIC_EXPORT: "1",
        PAGES_BASE_PATH: base,
        NEXT_PUBLIC_BASE_PATH: base,
        NEXT_PUBLIC_STATIC_PREVIEW: "1",
        NODE_OPTIONS: nodeOptions,
      },
    });
    child.on("exit", (code) => (code === 0 ? resolve() : reject(new Error(`next build exited ${code}`))));
  });
}

function copyTree(dir) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const full = path.join(dir, entry.name);
    if (entry.name === "proizvod") {
      const dest = path.join(dir, "termek");
      if (!fs.existsSync(dest)) fs.cpSync(full, dest, { recursive: true });
      fs.rmSync(full, { recursive: true, force: true });
      continue;
    }
    if (entry.name === "proizvodi") {
      const children = fs.readdirSync(full);
      if (children.length === 1 && children[0] === "novo") {
        const dest = path.join(dir, "termekek", "uj");
        if (!fs.existsSync(dest)) {
          fs.mkdirSync(path.dirname(dest), { recursive: true });
          fs.cpSync(path.join(full, "novo"), dest, { recursive: true });
        }
      } else {
        const dest = path.join(dir, "termekek");
        if (!fs.existsSync(dest)) fs.cpSync(full, dest, { recursive: true });
      }
      fs.rmSync(full, { recursive: true, force: true });
      continue;
    }
    if (entry.name === "termek" || entry.name === "termekek") continue;
    copyTree(full);
  }
}

function rewriteDoubled(outDir) {
  const doubled = `${base}${base}`;
  const stack = [outDir];
  while (stack.length) {
    const current = stack.pop();
    for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
      const full = path.join(current, entry.name);
      if (entry.isDirectory()) stack.push(full);
      else if (/\.(html|js|css|txt|json)$/.test(entry.name)) {
        const text = fs.readFileSync(full, "utf8");
        if (text.includes(doubled)) fs.writeFileSync(full, text.split(doubled).join(base));
      }
    }
  }
}

function postprocess() {
  const outDir = path.join(root, "out");
  copyTree(path.join(outDir, "hu"));
  const hu = path.join(outDir, "hu");
  for (const [from, to] of huAliases) {
    const src = path.join(hu, from);
    const dest = path.join(hu, to);
    if (!fs.existsSync(src)) continue;
    if (!fs.existsSync(dest)) fs.cpSync(src, dest, { recursive: true });
    fs.rmSync(src, { recursive: true, force: true });
  }
  fs.writeFileSync(path.join(outDir, ".nojekyll"), "");
  const indexFile = path.join(outDir, "index.html");
  const refresh = `<!doctype html><html lang="sr"><head><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=${base}/sr/"><link rel="canonical" href="${base}/sr/"><title>Zimax</title></head><body><p><a href="${base}/sr/">Zimax</a></p></body></html>\n`;
  const indexHtml = fs.existsSync(indexFile) ? fs.readFileSync(indexFile, "utf8") : "";
  if (!indexHtml || indexHtml.includes("NEXT_REDIRECT") || !indexHtml.includes(`${base}/sr`)) fs.writeFileSync(indexFile, refresh);
  const faviconFrom = 'href="/favicon.svg"';
  const faviconTo = `href="${base}/favicon.svg"`;
  const flightFrom = 'href\\":\\"/favicon.svg';
  const flightTo = `href\\":\\"${base}/favicon.svg`;
  const payloadFrom = '"href":"/favicon.svg"';
  const payloadTo = `"href":"${base}/favicon.svg"`;
  const htmlFiles = [];
  const collect = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) collect(full);
      else if (entry.name.endsWith(".html") || entry.name.endsWith(".txt")) htmlFiles.push(full);
    }
  };
  collect(outDir);
  for (const file of htmlFiles) {
    const text = fs.readFileSync(file, "utf8");
    if (!text.includes(faviconFrom) && !text.includes(flightFrom) && !text.includes(payloadFrom)) continue;
    fs.writeFileSync(file, text.replaceAll(faviconFrom, faviconTo).replaceAll(flightFrom, flightTo).replaceAll(payloadFrom, payloadTo));
  }
  const cssDir = path.join(outDir, "_next", "static", "css");
  if (fs.existsSync(cssDir)) {
    for (const name of fs.readdirSync(cssDir)) {
      if (!name.endsWith(".css")) continue;
      const file = path.join(cssDir, name);
      const text = fs.readFileSync(file, "utf8");
      const next = text
        .replaceAll('url("/brand/', `url("${base}/brand/`)
        .replaceAll("url('/brand/", `url('${base}/brand/`)
        .replaceAll("url(/brand/", `url(${base}/brand/`);
      if (next !== text) fs.writeFileSync(file, next);
    }
  }
  const home = fs.readFileSync(path.join(outDir, "sr/index.html"), "utf8");
  const sample = home.match(/(?:src|href)="([^"]*\/_next\/[^"]+)"/);
  console.log(`static asset sample: ${sample?.[1] || "missing"}`);
  if (sample?.[1]?.includes(`${base}${base}`) || home.includes(`${base}${base}`)) {
    console.log("Rewriting doubled asset prefix");
    rewriteDoubled(outDir);
  }
  console.log(`static export written to ${outDir} with base path ${base}`);
}

recover();
try {
  moveServerFiles();
  patchLayout();
  patchPages();
  writePreviewIndex();
  await runNext();
  postprocess();
} finally {
  recover();
}
