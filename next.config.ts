import type { NextConfig } from "next";

const huToSr: Array<[string, string]> = [
  ["kosar", "korpa"],
  ["kapcsolat", "kontakt"],
  ["kereses", "pretraga"],
  ["megrendeles", "porudzbina"],
  ["kivansaglista", "lista-zelja"],
  ["osszehasonlitas", "uporedjivanje"],
  ["uzleteink", "nase-prodavnice"],
  ["kiszallitas", "isporuka"],
  ["reklamacio", "reklamacije"],
  ["hogyan-rendeljek", "kako-naruciti"],
  ["elallas", "odustajanje"],
  ["adatvedelmi-nyilatkozat", "zastita-privatnosti"],
  ["aszf", "opsti-uslovi"],
  ["szemelyes-adatok", "upravljanje-licnim-podacima"],
  ["katalogusok", "katalozi"],
  ["galeriak", "galerije"],
  ["hirek", "novosti"],
];

const htmlPages = [
  "isporuka",
  "reklamacije",
  "kako-naruciti",
  "kontakt",
  "nase-prodavnice",
  "opsti-uslovi",
  "zastita-privatnosti",
  "upravljanje-licnim-podacima",
  "kako-naruciti",
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: { unoptimized: true },
  async rewrites() {
    const rules = [
      { source: "/hu/:slug/termek/:id", destination: "/hu/:slug/proizvod/:id" },
      { source: "/hu/:slug/termekek/:id", destination: "/hu/:slug/proizvodi/:id" },
      { source: "/hu/termekek/uj", destination: "/hu/proizvodi/novo" },
      { source: "/hu/megrendeles/hvala", destination: "/hu/porudzbina/hvala" },
      { source: "/hu/uzleteink/:store", destination: "/hu/nase-prodavnice/:store" },
      { source: "/sr/gdpr/upravljanje-licnim-podacima", destination: "/sr/upravljanje-licnim-podacima" },
      { source: "/hu/szemelyes-adatok-kezelese", destination: "/hu/upravljanje-licnim-podacima" },
    ];
    for (const [hu, sr] of huToSr) {
      rules.push({ source: `/hu/${hu}`, destination: `/hu/${sr}` });
      rules.push({ source: `/hu/${hu}.html`, destination: `/hu/${sr}` });
    }
    for (const page of htmlPages) {
      rules.push({ source: `/sr/${page}.html`, destination: `/sr/${page}` });
    }
    return rules;
  },
};

export default nextConfig;
