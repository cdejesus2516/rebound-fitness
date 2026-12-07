# ReBound testimonials and Google reviews

The testimonial section is live-ready and intentionally unconnected. It invites clients to email Andrew about their experience. No fabricated quotes, review counts, star ratings, Google scripts, or Google API requests appear in this state. Collect each client's permission before publishing an emailed testimonial.

All connection settings are in `reviews-config.js`. Do not use another business's reviews, including Summerville Dance Academy's profile.

## Three-review layout preview

Open `https://cdejesus2516.github.io/rebound-fitness/?preview=reviews#testimonials` to see three fictional example reviews. A compact notice identifies the fictional content; each reviewer is labeled as a sample client, and the rating is labeled as based on sample reviews. The preview uses no Google logo or real-review claims, makes no Google API requests, and marks the page `noindex, nofollow`. The simulated Google buttons explain that the connection is still pending. **Exit preview** returns to the normal website. This is an opt-in layout simulation; visitors to the normal URL never see the samples.

## 1. Connect the buttons (no API or billing required)

Confirm ReBound's Google Business Profile. Add its `placeId`, or provide its `mapsUrl` and official `writeReviewUrl` from Google's **Ask for reviews** feature. A Place ID generates both links automatically. A share URL alone does not identify the Place ID for API access.

Keep `enabled: false`. The website now links to Google to read/write reviews; it does not display an automatic review feed or load Google's SDK.

## 2. Display live Google reviews

1. In the owner's Google Cloud project, enable **Maps JavaScript API** and **Places API (New)** and configure billing. Review Google pricing and set appropriate API quotas and budget alerts; budget alerts alone do not cap spending.
2. Create a dedicated **browser** API key. Restrict its application to **Websites (HTTP referrers)** and its APIs to Maps JavaScript API and Places API (New). Allow `https://cdejesus2516.github.io/*` and any verified custom domain used by this site. Browsers may send only the origin for cross-origin referrers; a repository-path-only restriction may fail. Use a separate restricted development key for localhost if needed. Do not put server keys, service-account credentials, OAuth secrets, or unrestricted keys here. Browser keys are visible to visitors by design.
3. Publish the site's Terms of Use and Privacy Policy, incorporating Google's applicable Terms of Service and Privacy Policy as required by Google. Set `termsUrl` and `privacyUrl` to these real, accessible pages. The loader requires both URLs before making API calls.
4. Set `placeId` to ReBound's verified Place ID, set `apiKey` to the restricted browser key, and change `enabled` to `true`.
5. Commit the config and increment the `reviews-config.js?v=...` version in `index.html`. Verify the deployed site on the allowed domain.

The section loads on approach to the viewport and uses `Place.fetchFields()` to retrieve the rating, review count, review text and attributions. It shows the reviews Google returns, in Google's relevance order; this is a limited selection (up to five), not an all-reviews or latest-reviews feed. Read/write links remain available when the API is unavailable, blocked, out of quota, or returns no written reviews. Review text is rendered as text, not HTML. No Google review content is persisted to files or browser storage.

The supplied Google Maps logo and author/provider attributions must remain visible with Google's content. The logo asset is unmodified from Google's official attribution bundle. Live billing, a real Place ID, domain/key restrictions, and successful responses from the real API must still be verified when connecting. The integration can be disabled at any time by setting `enabled: false`; links continue to work.

## References

- [Place reviews and author attribution](https://developers.google.com/maps/documentation/javascript/place-reviews)
- [Maps JavaScript policies, public policies and attribution](https://developers.google.com/maps/documentation/javascript/policies)
- [API key security](https://developers.google.com/maps/api-security-best-practices)
- [Places API billing](https://developers.google.com/maps/documentation/places/web-service/usage-and-billing)
- [Place IDs](https://developers.google.com/maps/documentation/places/web-service/place-id)

## Verification

The unconnected section should show the share-experience email button without ratings, review cards, inactive Google buttons, or Google network requests. Once configured, check real author links, original review text, partial-star display, total review count, read/write destinations, Google attribution, long reviews on mobile, and the API-failure fallback. The email button opens a draft in the visitor's mail app; it does not submit or publish a testimonial automatically.
