export const PARTNERSHIP_OFFERS = [
  {
    id: "exam-prep",
    kind: "sponsorship",
    title: "ExamVerse Prep Desk",
    audience: "Coaching institutes and exam-prep platforms",
    description: "Request a 30-day pilot with labelled placements in relevant exam guides or digests and reporting on clicks to your campaign.",
  },
  {
    id: "seller-workflow",
    kind: "sponsorship",
    title: "BusinessVerse Seller Workflow",
    audience: "Logistics, accounting and seller software providers",
    description: "Request a 30-day pilot for a labelled placement alongside the seller payout workflow and reporting on campaign clicks.",
  },
  {
    id: "jewellery",
    kind: "sponsorship",
    title: "GoldVerse Jewellery",
    audience: "Jewellers and jewellery services",
    description: "Request a 30-day pilot for a labelled placement alongside jewellery quote tools or buying guides. Calculator results stay independent.",
  },
  {
    id: "affiliate",
    kind: "affiliate",
    title: "Affiliate partnership",
    audience: "Providers with an established referral programme",
    description: "Share your programme terms, tracking method and payout model for review. Approved referrals can be labelled and measured against agreed outcomes.",
  },
] as const;

export type PartnershipOffer = (typeof PARTNERSHIP_OFFERS)[number];

export function getPartnershipOffer(id: string | undefined): PartnershipOffer | undefined {
  return PARTNERSHIP_OFFERS.find((offer) => offer.id === id);
}
