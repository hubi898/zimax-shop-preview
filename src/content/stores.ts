import type { Locale } from "@/lib/i18n";
import type { StoreKey } from "@/lib/paths";

export type StorePhoto = { src: string; alt: string };

export type StoreCopy = {
  title: string;
  kicker?: string;
  lead: string;
  extra?: string[];
  points: string[];
  note?: string;
  categoriesTitle: string;
  categories: string[];
  galleryTitle: string;
  gallery: StorePhoto[];
  addressLabel: string;
  address?: string;
  hoursLabel: string;
  hours: string[];
  cover: string;
  coverAlt: string;
};

export type StoreProfile = {
  key: StoreKey;
  published: string;
  card: string;
  listImage: string;
  mapQuery?: string;
  sr: StoreCopy;
  hu: StoreCopy;
};

const kanjizaSrGallery: StorePhoto[] = [
  { src: "/stores/kanjiza-sr-1.webp", alt: "Redovi sa slatkišima – ZIMAX Kanjiža" },
  { src: "/stores/kanjiza-sr-2.webp", alt: "Domaćinstvo i namirnice – ZIMAX Kanjiža" },
  { src: "/stores/kanjiza-sr-3.webp", alt: "Unutrašnjost prodavnice – ZIMAX Kanjiža" },
  { src: "/stores/kanjiza-sr-4.webp", alt: "Izgled ulaza – ZIMAX Kanjiža" },
  { src: "/stores/kanjiza-sr-5.webp", alt: "Vitrina i dekor – ZIMAX Kanjiža" },
];

const kanjizaHuGallery: StorePhoto[] = [
  { src: "/stores/kanjiza-hu-1.webp", alt: "ZIMAX Kanizsa bejárat" },
  { src: "/stores/kanjiza-hu-2.webp", alt: "Snack és édesség sor" },
  { src: "/stores/kanjiza-hu-3.webp", alt: "Háztartási és élelmiszer sorok" },
  { src: "/stores/kanjiza-hu-4.webp", alt: "Beltéri polcsorok" },
  { src: "/stores/kanjiza-hu-5.webp", alt: "ZIMAX homlokzat" },
  { src: "/stores/kanjiza-hu-6.webp", alt: "Kirakat dekor" },
  { src: "/stores/kanjiza-hu-7.webp", alt: "ZIMAX Kanizsa kiegészítő" },
];

const adaGallery = (alts: string[]): StorePhoto[] =>
  [1, 2, 3, 4, 5, 6].map((index) => ({ src: `/stores/ada-${index}.webp`, alt: alts[index - 1] }));

export const storeProfiles: Record<StoreKey, StoreProfile> = {
  ada: {
    key: "ada",
    published: "04.09.2025.",
    card: "/stores/ada-card.webp",
    listImage: "/stores/ada-1.webp",
    mapQuery: "Lenjinova 36, Ada, Serbia",
    sr: {
      title: "Ada",
      kicker: "Prodavnica je obnovljena",
      lead: "U ZIMAX prodavnici u Adi čekaju vas pažljivo odabrana sredstva za domaćinstvo, premium papirna galanterija i omiljene grickalice, u tamnom, elegantnom prostoru.",
      extra: [
        "Posle 6 godina iskustva podigli smo nivo. Nova prodavnica u Lenjinovoj ulici pruža bolje iskustvo kupovine.",
        "Brza usluga, uvek sveža zaliha i ljubazan tim pomažu u svakodnevnoj kupovini.",
      ],
      points: ["Kvalitet i moderan prostor", "Prostranije i modernije"],
      categoriesTitle: "Ponuda",
      categories: ["Sredstva za domaćinstvo", "Papirna galanterija", "Čokolade i grickalice", "Hladna pića", "Svakodnevni proizvodi"],
      galleryTitle: "Fotografije iz prodavnice",
      gallery: adaGallery([
        "ZIMAX Ada",
        "Unutrašnjost prodavnice 1",
        "Unutrašnjost prodavnice 2",
        "Unutrašnjost prodavnice 3",
        "Unutrašnjost prodavnice 4",
        "Unutrašnjost prodavnice 5",
      ]),
      addressLabel: "Adresa",
      address: "Lenjinova 36., Ada",
      hoursLabel: "Radno vreme",
      hours: ["Pon–pet: 07:00 – 20:00", "Subota: 07:00 – 14:00"],
      cover: "/stores/ada-1.webp",
      coverAlt: "ZIMAX Ada",
    },
    hu: {
      title: "Ada",
      kicker: "Üzletünk megújult",
      lead: "A ZIMAX adai üzletében a legkiválóbb háztartási vegyszerek, prémium papíráruk és kedvenc snackjeid várnak – mindez sötét, elegáns környezetben.",
      extra: [
        "6 év tapasztalata után szintet léptünk. Új üzletünk a Lenjinova utcában sokkal jobb vásárlási élményt nyújt minden betérőnek.",
        "Gyors kiszolgálás, mindig friss készlet és barátságos csapat várja, hogy segíthessünk a mindennapi bevásárlásban.",
      ],
      points: ["Minőség és modernitás", "Tágasabb és modernebb"],
      categoriesTitle: "Kínálatunk",
      categories: ["Háztartási vegyszerek", "Papíráruk", "Csokoládék és snackek", "Hűtött italok", "Napi cikkek"],
      galleryTitle: "Fedezze fel üzletünket",
      gallery: adaGallery([
        "ZIMAX Ada főoldal",
        "Üzlet belső 1",
        "Üzlet belső 2",
        "Üzlet belső 3",
        "Üzlet belső 4",
        "Üzlet belső 5",
      ]),
      addressLabel: "Címünk",
      address: "Lenjinova 36., Ada",
      hoursLabel: "Nyitvatartás",
      hours: ["H–P: 07:00 – 20:00", "Szombat: 07:00 – 14:00"],
      cover: "/stores/ada-1.webp",
      coverAlt: "ZIMAX Ada főoldal",
    },
  },
  kanjiza: {
    key: "kanjiza",
    published: "04.09.2025.",
    card: "/stores/kanjiza-card.webp",
    listImage: "/stores/kanjiza-cover.webp",
    mapQuery: "Kanjiža, Serbia",
    sr: {
      title: "Kanjiža",
      kicker: "Srpski (latinica)",
      lead: "ZIMAX prodavnica u Kanjiži je moderan i prostran market gde na jednom mestu možete pronaći omiljene slatkiše i grickalice, svakodnevne osnovne namirnice, kao i sredstva za domaćinstvo i druge potrepštine. Pored domaćih brendova, nudimo i pažljivo odabrane uvozne proizvode.",
      points: [
        "Veliki izbor čokolada, keksa, gumenih bombona i grickalica.",
        "Sredstva za čišćenje i higijenu – deterdženti, sredstva za održavanje, insekticidi.",
        "Čiste i pregledne police, brza kupovina i redovne akcije.",
      ],
      note: "Fotografije su snimljene u ZIMAX prodavnici u Kanjiži.",
      categoriesTitle: "Glavne kategorije",
      categories: ["Slatkiši i grickalice", "Pića i užine", "Sredstva za pranje i čišćenje", "Lična higijena", "Sezonske ponude i poklon paketi"],
      galleryTitle: "Fotografije iz prodavnice",
      gallery: kanjizaSrGallery,
      addressLabel: "Adresa",
      address: "Kanjiža, Srbija",
      hoursLabel: "Radno vreme",
      hours: ["Uskoro ažuriramo."],
      cover: "/stores/kanjiza-cover.webp",
      coverAlt: "Ulaz u ZIMAX Kanjiža",
    },
    hu: {
      title: "Magyarkanizsa",
      kicker: "Helyi és nemzetközi",
      lead: "A ZIMAX kanizsai üzlete modern, tágas és barátságos hely, ahol egy helyen találod a kedvenc édességeket és snackeket, a mindennapi alapélelmiszereket, valamint a háztartási tisztítószereket és egyéb kiegészítőket.",
      extra: [
        "Polcainkon a hazai márkák mellett válogatott import termékek is sorakoznak, biztosítva a folyamatosan megújuló választékot.",
        "Tiszta, rendezett sorok, gyors vásárlás és rendszeres akciók várják a Kanizsára látogatókat. A fotók közvetlenül az üzletben készültek.",
      ],
      points: [],
      categoriesTitle: "Fő kategóriák",
      categories: ["Édesség és snack", "Italok és rágcsálnivalók", "Háztartási tisztítószer", "Személyes higiénia", "Szezonális ajánlatok"],
      galleryTitle: "Fotók az üzletből",
      gallery: kanjizaHuGallery,
      addressLabel: "Címünk",
      address: "Kanizsa / Kanjiža, Szerbia",
      hoursLabel: "Nyitvatartás",
      hours: ["Hamarosan frissítjük..."],
      cover: "/stores/kanjiza-hu-1.webp",
      coverAlt: "ZIMAX Kanizsa bejárat",
    },
  },
  senta: {
    key: "senta",
    published: "04.09.2025.",
    card: "/stores/senta-card.webp",
    listImage: "/stores/senta-card.webp",
    mapQuery: "Glavna ulica 5, 24400 Senta, Serbia",
    sr: {
      title: "Senta",
      lead: "ZIMAX Senta je prodavnica na adresi koja stoji u zaglavlju sajta: Glavna ulica 5, 24400 Senta.",
      points: [],
      note: "Tekst članka na zimax.rs je i dalje oznaka da je stranica u izradi. Adresa, telefon i mapa su podaci koje sajt objavljuje uz svaku stranicu.",
      categoriesTitle: "Kontakt",
      categories: [],
      galleryTitle: "",
      gallery: [],
      addressLabel: "Adresa",
      address: "Glavna ulica 5., 24400 Senta",
      hoursLabel: "Radno vreme",
      hours: [],
      cover: "/stores/senta-card.webp",
      coverAlt: "ZIMAX Senta",
    },
    hu: {
      title: "Zenta",
      lead: "A zentai ZIMAX a weboldal fejlécében közölt címen van: Fő utca 5., 24400 Zenta.",
      points: [],
      note: "A zimax.rs cikk szövege továbbra is az jelzi, hogy az oldal szerkesztés alatt van. A cím, a telefon és a térkép a minden oldalon közölt adatok.",
      categoriesTitle: "Kapcsolat",
      categories: [],
      galleryTitle: "",
      gallery: [],
      addressLabel: "Címünk",
      address: "Fő utca 5., 24400 Zenta",
      hoursLabel: "Nyitvatartás",
      hours: [],
      cover: "/stores/senta-card.webp",
      coverAlt: "ZIMAX Zenta",
    },
  },
};

export function storeCopy(locale: Locale, key: StoreKey) {
  return storeProfiles[key][locale];
}
