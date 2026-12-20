/** Reviewed search copy for published guides with proven Search Console demand. */
const reviewedSearchCopy = new Map([
  ["law-and-order-ott-release-when-and-where-to-watch-mammootty-prakash-varm", {
    title: "Law And Order OTT Release Date: December 11 on ManoramaMAX",
    summary: "Law And Order premiered on December 11, 2026 on ManoramaMAX in India and Simply South overseas. The Malayalam thriller stars Prakash Varma and features Mammootty.",
  }],
  ["south-movies-to-watch-on-ott-this-week-from-dulquer-salmaans-im-game-to-", {
    title: "South Indian OTT Releases, November 2026: I’m Game & More",
    summary: "This November 2026 roundup covers I’m Game on JioHotstar, Meesaya Murukku 2 on SonyLIV, Don’t Trouble the Trouble on Netflix and Sarala Subbarao on Prime Video.",
  }],
]);

export function getReviewedArticleSearchCopy(slug: string) {
  return reviewedSearchCopy.get(slug);
}
