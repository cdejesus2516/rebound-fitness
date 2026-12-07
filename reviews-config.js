// Google review connection settings. See GOOGLE_REVIEWS_SETUP.md.
// Leave these blank until ReBound's own Google Business Profile is confirmed.
window.REBOUND_REVIEWS = Object.freeze({
  // A Place ID alone activates the read/write Google review links, without API calls.
  placeId: "",
  mapsUrl: "", // Optional Google Maps share link; overrides the generated read link.
  writeReviewUrl: "", // Optional official Google "Ask for reviews" link.

  // Set true ONLY after configuring a restricted browser key and public policies.
  enabled: false,
  apiKey: "", // Maps JavaScript browser key; never a server key or account credential.
  termsUrl: "", // Published site terms incorporating Google's Terms of Service.
  privacyUrl: "", // Published site privacy policy incorporating Google's Privacy Policy.
});
