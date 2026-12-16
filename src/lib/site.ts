import type { Locale } from "@/lib/i18n";

export const company = {
  name: "ZIMAX",
  legalName: "DIANA ŽIGMOND DEVIĆ PR ZIMAX",
  street: "Glavna ulica 5.",
  postalCity: "24400 Senta",
  phoneDisplay: "+381 60 0214690",
  phoneHref: "tel:+381600214690",
  email: "zimaxtr@gmail.com",
  pib: "108759305",
  registration: "63681792",
  facebook: "https://www.facebook.com/zimaxtr",
};

export function countryName(locale: Locale) {
  return locale === "hu" ? "Szerbia" : "Srbija";
}

export const deliveryTerms = {
  fee: 400,
  freeFrom: 6000,
  days: "2–5",
};
