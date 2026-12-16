export const orderStatusLabel: Record<string, string> = {
  requested: "Zahtev",
  awaiting_payment: "Čeka plaćanje",
  paid: "Plaćeno (proba)",
  declined: "Odbijeno (proba)",
  confirmed: "Potvrđeno",
  cancelled: "Otkazano",
};

export function statusLabel(status: string) {
  return orderStatusLabel[status] || status;
}
