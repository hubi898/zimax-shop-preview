import type { Locale } from "@/lib/i18n";
import { company, countryName, deliveryTerms } from "@/lib/site";

export type LegalBlock = { heading: string; paragraphs: string[] };

const sellerSr = `${company.legalName}, ${company.street}, ${company.postalCity}, ${countryName("sr")}. PIB: ${company.pib}. Matični broj: ${company.registration}. Telefon: ${company.phoneDisplay}. Email: ${company.email}.`;
const sellerHu = `${company.legalName}, ${company.street}, ${company.postalCity}, ${countryName("hu")}. Adószám: ${company.pib}. Cégjegyzékszám: ${company.registration}. Telefon: ${company.phoneDisplay}. Email: ${company.email}.`;

const documents: Record<"sr" | "hu", Record<string, LegalBlock[]>> = {
  sr: {
    "opsti-uslovi": [
      {
        heading: "Prodavac",
        paragraphs: [
          sellerSr,
          "Ovi uslovi važe za kupovinu preko sajta ZIMAX. Porudžbina u prodavnici na adresi nije ugovor na daljinu i na nju se primenjuju pravila koja važe u prodavnici.",
        ],
      },
      {
        heading: "Cene i katalog",
        paragraphs: [
          "Cene su u dinarima i prikazane su sa PDV-om. Pored bruto cene, na stranici proizvoda stoji i neto cena. Cena koja važi je ona u trenutku slanja porudžbine.",
          "Fotografije i nazivi dolaze iz kataloga. Ambalaža proizvođača može se razlikovati od fotografije ako proizvođač promeni pakovanje.",
        ],
      },
      {
        heading: "Poručivanje",
        paragraphs: [
          "Porudžbinu šaljete bez otvaranja naloga. Potrebni su ime i prezime, telefon, email, grad i adresa. Slanjem porudžbine potvrđujete da su podaci tačni i da prihvatate ove uslove.",
          "Ugovor nastaje kad ZIMAX potvrdi porudžbinu. Dok potvrda nije poslata, reč je o zahtevu. ZIMAX može odbiti zahtev ako proizvod više nije dostupan ili ako adresa nije pokrivena dostavom.",
        ],
      },
      {
        heading: "Plaćanje",
        paragraphs: [
          "Možete poslati zahtev bez kartice. ZIMAX tada potvrđuje porudžbinu i način plaćanja pre isporuke.",
          "Kartično plaćanje je predviđeno preko ProCredit banke i procesora Quipu, na zaštićenoj stranici banke (Visa, Mastercard i Dina, uz 3-D Secure). Trenutno je uključena samo proba: birate „Plati karticom (proba)“, otvara se stranica koja izgleda kao korak ka banci, ali veza ka banci se ne otvara i ništa se ne naplaćuje. Broj kartice ostaje u pregledaču i ne upisuje se u bazu.",
          "Kad banka uključi pravu vezu, kartica će se unositi na stranici banke. ZIMAX ne čuva broj kartice ni CVC.",
        ],
      },
      {
        heading: "Isporuka",
        paragraphs: [
          `Dostavu na adresu radi kurirska služba GLS. Cena dostave je ${deliveryTerms.fee} RSD. Za porudžbine preko ${deliveryTerms.freeFrom} RSD dostava je besplatna, osim za velike i teške pakete, na primer hranu za pse od 10 kg ili deterdžent od 8 kg.`,
          `Rok isporuke je ${deliveryTerms.days} radnih dana od potvrde porudžbine. Rok može biti duži ako proizvod nije na stanju ili ako kurir ne može da izvrši uručenje.`,
        ],
      },
      {
        heading: "Saobraznost i reklamacije",
        paragraphs: [
          "Proizvod treba da odgovara opisu na sajtu. Ako ne odgovara, javite se na kontakt ili na obrazac za reklamacije i navedite broj porudžbine.",
          "Za robu sa nedostatkom važe odredbe Zakona o zaštiti potrošača o saobraznosti. Higijenski proizvodi i hrana proveravaju se uz oznaku roka i serije.",
        ],
      },
      {
        heading: "Odustanak",
        paragraphs: [
          "Kod ugovora na daljinu možete odustati u roku od 14 dana od dana kada ste vi ili osoba koju odredite preuzeli robu, bez navođenja razloga. Obaveštenje pošaljite na email ili preko kontakt forme. Detalji su na stranici Odustanak od ugovora.",
          "Pravo na odustanak ne važi za zapečaćenu robu koja se ne može vratiti zbog zaštite zdravlja ili higijene ako je pečat otvoren posle isporuke, niti za robu koja brzo propada.",
        ],
      },
      {
        heading: "Pravo",
        paragraphs: [
          "Na ove uslove primenjuje se pravo Republike Srbije. Za spor potrošač može da se obrati sudu prema pravilima Zakona o parničnom postupku i Zakona o zaštiti potrošača, uključujući vansudsko rešavanje potrošačkih sporova.",
        ],
      },
    ],
    "zastita-privatnosti": [
      {
        heading: "Rukovalac",
        paragraphs: [
          `Rukovalac podataka je ${sellerSr}`,
          "Ova stranica objašnjava koje podatke sajt čuva i zašto. Stranica Upravljanje ličnim podacima opisuje kako da zatražite pristup, ispravku ili brisanje.",
        ],
      },
      {
        heading: "Koje podatke skupljamo",
        paragraphs: [
          "Kod porudžbine: ime i prezime, email, telefon, grad, adresa, napomena, sadržaj korpe i iznos. Kod kontakt forme i reklamacije: ime, email, telefon i tekst poruke. Kod prijave na novosti: email i da li ste pristali na marketinške poruke.",
          "Korpa se pamti kolačićem na vašem uređaju. Lista želja i upoređivanje ostaju u pregledaču i ne šalju se na server dok proizvod ne dodate u korpu ili ne pošaljete porudžbinu.",
          "Broj platne kartice i CVC se ne čuvaju. U probi plaćanja broj ostaje u pregledaču. Kad se uključi ProCredit / Quipu, karticu unosite na stranici banke.",
        ],
      },
      {
        heading: "Svrha i osnov",
        paragraphs: [
          "Podatke iz porudžbine koristimo da bismo je primili, potvrdili, pripremili i predali kuriru. Osnov je preduzimanje radnji pre ugovora i izvršenje ugovora.",
          "Marketinšku poruku šaljemo samo ako ste označili tu saglasnost. Saglasnost možete povući porukom na email.",
          "Računovodstvene podatke čuvamo onoliko koliko traže zakon o računovodstvu i poreski propisi. Poruke sa kontakt forme čuvamo dok ne završimo predmet, a najduže dok zatražite brisanje ako nema zakonske obaveze da ostanu.",
        ],
      },
      {
        heading: "Kome se podaci daju",
        paragraphs: [
          "Adresa i telefon idu kurirskoj službi GLS radi isporuke. Hosting baze je kod pružaoca na kome sajt radi. U probi plaćanja podaci o kartici se ne šalju banci. Kad plaćanje postane stvarno, banka i Quipu obrađuju podatke kartice kao rukovaoci odnosno obrađivači platne transakcije, na svojoj stranici.",
          "Podatke ne prodajemo. Ne uključujemo analitičke ni reklamne kolačiće.",
        ],
      },
      {
        heading: "Kolačići",
        paragraphs: [
          "Neophodan je kolačić korpe (zimax_cart). Ako se prijavite u admin deo, postavlja se poseban kolačić sesije vlasnika, samo za tu prijavu. Analitika nije uključena.",
        ],
      },
      {
        heading: "Vaša prava",
        paragraphs: [
          "Imate pravo na pristup, ispravku, brisanje, ograničenje obrade i prigovor, u skladu sa Zakonom o zaštiti podataka o ličnosti. Zahtev pošaljite na " +
            company.email +
            ".",
          "Prigovor možete podneti i Povereniku za informacije od javnog značaja i zaštitu podataka o ličnosti, Bulevar kralja Aleksandra 15, Beograd.",
        ],
      },
    ],
    "upravljanje-licnim-podacima": [
      {
        heading: "Kako da zatražite uvid ili brisanje",
        paragraphs: [
          `Pošaljite poruku na ${company.email} ili preko kontakt forme. Navedite ime, email koji ste ostavili na sajtu i šta tražite: uvid, ispravku, brisanje ili prestanak marketinških poruka.`,
          "Odgovaramo na zahtev u roku iz Zakona o zaštiti podataka o ličnosti. Ako tražite brisanje porudžbine koja ulazi u knjigovodstvo, brišemo ono što zakon dozvoljava, a ispravu koja mora da ostane čuvamo samo za tu svrhu.",
        ],
      },
      {
        heading: "Novosti",
        paragraphs: [
          "Prijava na novosti traži saglasnost da raspolažemo email adresom. Marketinška poruka ide samo ako je posebno označena. Povlačenje je poruka na isti email, bez obrazloženja.",
        ],
      },
      {
        heading: "Šta sajt ne radi",
        paragraphs: [
          "Nema naloga kupaca, nema praćenja oglasa i nema čuvanja broja kartice. Admin deo vide samo osobe koje imaju lozinku vlasnika. Ta lozinka nije lozinka kupca.",
        ],
      },
    ],
    odustajanje: [
      {
        heading: "Rok",
        paragraphs: [
          "Ako ste robu naručili preko sajta, možete odustati od ugovora u roku od 14 dana od dana kada je robu preuzeo kupac ili osoba koju je kupac odredio. Razlog ne morate navesti. Ovo sledi iz pravila o ugovorima na daljinu u Zakonu o zaštiti potrošača.",
          "Da bi rok tekao, dovoljno je da obaveštenje pošaljete pre nego što rok istekne.",
        ],
      },
      {
        heading: "Kako da obavestite ZIMAX",
        paragraphs: [
          `Pošaljite email na ${company.email} ili poruku preko kontakt forme. Navedite broj zahteva (ZM-…), ime, šta vraćate i da odustajete od ugovora.`,
          `Robu vratite na ${company.street}, ${company.postalCity}. Trošak povratne pošiljke snosi kupac, osim ako je proizvod neispravan ili nije onaj koji je naručen.`,
        ],
      },
      {
        heading: "Povraćaj",
        paragraphs: [
          "Ako je novac već primljen, vraćamo ga u roku od 14 dana od prijema obaveštenja, a možemo sačekati da roba stigne nazad ili da pošaljete dokaz da ste je poslali. Vraćanje ide istim putem kojim je plaćeno.",
          "U probi kartičnog plaćanja novac nije naplaćen, pa nema ni povraćaja sa kartice. Ako je poslata samo porudžbina bez plaćanja, odustanak znači da porudžbinu ne izvršavamo.",
        ],
      },
      {
        heading: "Kad odustanak ne važi",
        paragraphs: [
          "Odustanak ne važi za zapečaćenu robu koja se iz zdravstvenih ili higijenskih razloga ne može vratiti ako je otvorena posle isporuke (na primer otvoren šampon, sapun ili krema). Ne važi ni za robu koja brzo propada.",
          "Robu vratite neoštećenu, sa pripadajućom ambalažom, koliko je to razumno moguće. Za umanjenje vrednosti zbog rukovanja koje prelazi proveru kakvu biste imali u prodavnici možemo tražiti naknadu.",
        ],
      },
    ],
  },
  hu: {
    "opsti-uslovi": [
      {
        heading: "Eladó",
        paragraphs: [
          sellerHu,
          "Ezek a feltételek a ZIMAX weboldalon leadott rendelésre vonatkoznak. Az üzletben, a pultnál kötött vásárlás nem távollevők között kötött szerződés.",
        ],
      },
      {
        heading: "Árak és katalógus",
        paragraphs: [
          "Az árak dinárban, áfával együtt jelennek meg. A termékoldalon a nettó ár is látszik. A rendelés elküldésekor érvényes ár számít.",
          "A fényképek és a nevek a katalógusból jönnek. A gyártó csomagolása eltérhet a képtől, ha a gyártó cseréli a kiszerelést.",
        ],
      },
      {
        heading: "Rendelés",
        paragraphs: [
          "Fiók nélkül lehet rendelni. Név, telefon, email, város és cím kell. A küldéssel megerősíti, hogy az adatok helyesek, és elfogadja ezeket a feltételeket.",
          "A szerződés akkor jön létre, amikor a ZIMAX visszaigazolja a rendelést. Addig kérelem. A ZIMAX elutasíthatja, ha a termék már nincs készleten, vagy a címre nem szállítunk.",
        ],
      },
      {
        heading: "Fizetés",
        paragraphs: [
          "Küldhet kérelmet kártya nélkül. A ZIMAX a szállítás előtt visszaigazolja a rendelést és a fizetés módját.",
          "A bankkártyás fizetés a ProCredit bank és a Quipu feldolgozó védett oldalán lesz (Visa, Mastercard és Dina, 3-D Secure). Most csak próba van: a „Fizetés kártyával (próba)” a banki lépéshez hasonló oldalt nyit, de a bankhoz nem kapcsolódunk, és nem terhelünk. A kártyaszám a böngészőben marad, az adatbázisba nem kerül.",
          "Ha a bank bekapcsolja az éles kapcsolatot, a kártyát a bank oldalán kell megadni. A ZIMAX nem tárol kártyaszámot és CVC-t.",
        ],
      },
      {
        heading: "Szállítás",
        paragraphs: [
          `A házhoz szállítást a GLS végzi, díja ${deliveryTerms.fee} RSD. ${deliveryTerms.freeFrom} RSD felett a szállítás díjtalan, a nagy és nehéz csomagok kivételével (például 10 kg kutyatáp vagy 8 kg mosószer).`,
          `A kiszállítás a visszaigazolástól számított ${deliveryTerms.days} munkanap. Hosszabb lehet, ha a termék nincs készleten, vagy a futár nem tudja átadni.`,
        ],
      },
      {
        heading: "Megfelelőség és reklamáció",
        paragraphs: [
          "A terméknek meg kell felelnie az oldalon lévő leírásnak. Ha nem felel meg, írjon a kapcsolat oldalon vagy a reklamációs űrlapon, és adja meg a rendelés számát.",
          "A hibás árura a fogyasztóvédelmi törvény megfelelőségi szabályai vonatkoznak.",
        ],
      },
      {
        heading: "Elállás",
        paragraphs: [
          "Távollévők között kötött szerződésnél a termék átvételétől számított 14 napon belül indoklás nélkül elállhat. Az értesítést emailben vagy a kapcsolat űrlapon küldje. A részletek az Elállás oldalon vannak.",
          "Nincs elállás a lezárt, egészségügyi vagy higiéniai okból vissza nem küldhető árunál, ha a zárat átvétel után felbontották, és a gyorsan romló árunál sem.",
        ],
      },
      {
        heading: "Jog",
        paragraphs: [
          "A feltételekre a Szerb Köztársaság joga vonatkozik. Fogyasztói jogvitában a fogyasztóvédelmi törvény szerinti bírósághoz és peren kívüli rendezéshez lehet fordulni.",
        ],
      },
    ],
    "zastita-privatnosti": [
      {
        heading: "Adatkezelő",
        paragraphs: [
          `Az adatkezelő: ${sellerHu}`,
          "Ez az oldal leírja, mit tárol a webshop és miért. A Személyes adatok kezelése oldal azt írja le, hogyan kérhet betekintést, javítást vagy törlést.",
        ],
      },
      {
        heading: "Milyen adatot gyűjtünk",
        paragraphs: [
          "Rendelésnél: név, email, telefon, város, cím, megjegyzés, a kosár tartalma és az összeg. Kapcsolatnál és reklamációnál: név, email, telefon és az üzenet. Hírlevénynél: email, és hogy kért-e marketingüzenetet.",
          "A kosarat egy süti tárolja az eszközön. A kívánságlista és az összehasonlítás a böngészőben marad, amíg a terméket kosárba nem teszi vagy rendelést nem küld.",
          "Bankkártyaszámot és CVC-t nem tárolunk. A fizetési próbánál a szám a böngészőben marad. Éles ProCredit / Quipu fizetésnél a kártyát a bank oldalán adja meg.",
        ],
      },
      {
        heading: "Cél és jogalap",
        paragraphs: [
          "A rendelés adatait a kérelem fogadásához, visszaigazolásához, összeállításához és a futárnak átadásához használjuk. A jogalap a szerződés megkötése és teljesítése.",
          "Marketingüzenetet csak külön hozzájárulással küldünk. A hozzájárulást emailben vissza lehet vonni.",
          "A számviteli adatokat annyi ideig őrizzük, ameddig a számviteli és adózási szabályok kérik. A kapcsolatűrlap üzeneteit az ügy lezárásáig, illetve a törlési kérelemig őrizzük, ha nincs jogi kötelezettség a megtartásukra.",
        ],
      },
      {
        heading: "Kinek adjuk át",
        paragraphs: [
          "A címet és a telefont a GLS kapja meg a kiszállításhoz. Az adatbázis annál a szolgáltatónál van, ahol a webshop fut. A fizetési próba nem küld kártyaadatot a banknak. Éles fizetésnél a bank és a Quipu a saját oldalán kezeli a kártyaadatot.",
          "Az adatot nem adjuk el. Elemző és hirdetési sütit nem használunk.",
        ],
      },
      {
        heading: "Sütik",
        paragraphs: [
          "A kosár sütije (zimax_cart) szükséges. A tulajdonosi admin belépés külön munkamenet-sütit tesz, csak arra a belépésre. Elemzés nincs bekapcsolva.",
        ],
      },
      {
        heading: "Jogok",
        paragraphs: [
          "A személyes adatok védelméről szóló törvény szerint joga van a betekintéshez, a helyesbítéshez, a törléshez, az adatkezelés korlátozásához és a tiltakozáshoz. A kérelmet ide küldje: " +
            company.email +
            ".",
          "Panaszt tehet a közérdekű információkért és a személyes adatok védelméért felelős biztosnál (Poverenik), Bulevar kralja Aleksandra 15, Belgrád.",
        ],
      },
    ],
    "upravljanje-licnim-podacima": [
      {
        heading: "Betekintés vagy törlés kérése",
        paragraphs: [
          `Írjon a ${company.email} címre vagy a kapcsolat űrlapon. Adja meg a nevét, az oldalon hagyott emailt, és hogy betekintést, javítást, törlést vagy a marketing leállítását kéri.`,
          "A személyes adatok védelméről szóló törvény határidejében válaszolunk. Ha a törölni kért rendelés számviteli bizonylat, azt töröljük, amit a törvény megenged, a kötelezően megőrzendő iratot csak arra a célra tartjuk meg.",
        ],
      },
      {
        heading: "Hírlevél",
        paragraphs: [
          "A hírlevél kéri, hogy az email címet kezelhessük. Marketingüzenet csak külön jelöléssel megy. A visszavonás ugyanerre az emailre küldött üzenet, indoklás nélkül.",
        ],
      },
      {
        heading: "Amit az oldal nem csinál",
        paragraphs: [
          "Nincs vásárlói fiók, nincs hirdetéskövetés, és nincs kártyaszám-tárolás. Az admin felületet csak a tulajdonosi jelszóval lehet megnyitni. Az nem vásárlói jelszó.",
        ],
      },
    ],
    odustajanje: [
      {
        heading: "Határidő",
        paragraphs: [
          "Ha a weboldalon rendelt, a termék átvételétől számított 14 napon belül indoklás nélkül elállhat a szerződéstől. Ezt a távollévők között kötött szerződésekre vonatkozó fogyasztóvédelmi szabály írja elő.",
          "Elég, ha az értesítést a határidő lejárta előtt elküldi.",
        ],
      },
      {
        heading: "Hogyan jelezze",
        paragraphs: [
          `Írjon a ${company.email} címre vagy a kapcsolat űrlapon. Adja meg a kérelmi számot (ZM-…), a nevét, mit küld vissza, és hogy eláll.`,
          `Az árut ide küldje vissza: ${company.street}, ${company.postalCity}. A visszaküldés költségét a vásárló viseli, kivéve ha a termék hibás vagy nem a megrendelt áru.`,
        ],
      },
      {
        heading: "Visszatérítés",
        paragraphs: [
          "Ha a pénz már megérkezett, az értesítéstől számított 14 napon belül visszaküldjük. Megvárhatjuk, amíg az áru visszaérkezik, vagy amíg igazolja a feladást. A visszatérítés ugyanazon az úton történik, ahogy a fizetés.",
          "A kártyás próba nem terhel, ezért kártyás visszatérítés sincs. Ha csak kérelmet küldött fizetés nélkül, az elállás azt jelenti, hogy a rendelést nem teljesítjük.",
        ],
      },
      {
        heading: "Mikor nincs elállás",
        paragraphs: [
          "Nincs elállás a lezárt, egészségügyi vagy higiéniai okból vissza nem küldhető árunál, ha a zárat átvétel után felbontották (például felbontott sampon, szappan vagy krém). A gyorsan romló árura sem.",
          "Az árut ésszerűen sértetlenül, a csomagolással együtt küldje vissza. Ha a kezelés túlmutat azon, ahogy egy üzletben megnézné a terméket, az értékcsökkenést kérhetjük.",
        ],
      },
    ],
  },
};

export function legalBlocks(slug: string, locale: Locale): LegalBlock[] | null {
  return documents[locale][slug] ?? null;
}
