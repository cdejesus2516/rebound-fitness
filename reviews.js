/* Google reviews are fetched in the visitor's browser, never copied into the site. */
(() => {
  "use strict";
  const section = document.getElementById("testimonials");
  if (!section) return;
  const config = window.REBOUND_REVIEWS || {};
  const byId = (id) => document.getElementById(id);
  const cleanString = (value) => typeof value === "string" ? value.trim() : "";
  const placeId = cleanString(config.placeId);

  function safeUrl(value, relative = false) {
    if (!cleanString(value)) return "";
    try {
      const url = relative ? new URL(value, document.baseURI) : new URL(value);
      return url.protocol === "https:" || (relative && url.origin === location.origin) ? url.href : "";
    } catch { return ""; }
  }

  function googleUrl(value) {
    const url = safeUrl(value);
    if (!url) return "";
    const host = new URL(url).hostname;
    return host === "google.com" || host.endsWith(".google.com") || host === "maps.app.goo.gl" || host === "g.page" ? url : "";
  }

  function externalLink(link, url) {
    link.href = url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.hidden = false;
  }

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function status(text) {
    byId("reviews-status").textContent = text;
    byId("reviews-status").hidden = !text;
  }

  let mapsUrl = googleUrl(config.mapsUrl);
  let writeUrl = googleUrl(config.writeReviewUrl);
  if (placeId) {
    mapsUrl ||= `https://www.google.com/maps/search/?api=1&query=ReBound%20Fitness&query_place_id=${encodeURIComponent(placeId)}`;
    writeUrl ||= `https://search.google.com/local/writereview?placeid=${encodeURIComponent(placeId)}`;
  }
  if (mapsUrl) externalLink(byId("google-reviews-link"), mapsUrl);
  if (writeUrl) {
    byId("share-review").textContent = "Write a Google review ↗";
    externalLink(byId("share-review"), writeUrl);
  }
  if (mapsUrl || writeUrl) section.dataset.reviewState = "linked";

  // Explicit opt-in layout demo. Never shown on the normal website or sent to Google.
  const preview = new URLSearchParams(window.location.search).get("preview") === "reviews";
  if (preview) {
    mapsUrl = "";
    const robots = element("meta");
    robots.name = "robots";
    robots.content = "noindex, nofollow";
    document.head.append(robots);
    const notice = element("aside", "reviews-preview-notice");
    notice.setAttribute("aria-label", "Sample reviews preview");
    const noticeCopy = element("div");
    noticeCopy.append(element("strong", "", "DEMO PREVIEW"), element("p", "", "These three reviews and their ratings are fictional examples. Google reviews are not connected."));
    const exit = element("a", "", "Exit preview");
    const exitUrl = new URL(window.location.href);
    exitUrl.searchParams.delete("preview");
    exit.href = exitUrl.href;
    notice.append(noticeCopy, exit);
    section.querySelector(".testimonials-inner").prepend(notice);

    function previewButton(id, className, label) {
      const button = element("button", className, label);
      button.type = "button";
      button.id = id;
      button.addEventListener("click", () => status("This is a demo. This button will open ReBound's Google review page after it is connected."));
      byId(id).replaceWith(button);
    }
    previewButton("share-review", "button preview-action", "Write a Google review");
    previewButton("google-reviews-link", "reviews-link preview-action", "Read reviews on Google");
    renderPlace({
      rating: 5,
      userRatingCount: 3,
      reviews: [
        { rating: 5, authorAttribution: { displayName: "Sample client 1" }, relativePublishTimeDescription: "Fictional example", text: "Andrew helped me feel more comfortable getting started. The sessions fit my goals, and I always knew what to work on next." },
        { rating: 5, authorAttribution: { displayName: "Sample client 2" }, relativePublishTimeDescription: "Fictional example", text: "I like having a plan I can actually follow. The check-ins help me stay consistent, even when my week gets busy." },
        { rating: 5, authorAttribution: { displayName: "Sample client 3" }, relativePublishTimeDescription: "Fictional example", text: "Supportive, encouraging, and easy to talk to. ReBound makes working on my fitness feel approachable." },
      ],
    }, true);
    return;
  }

  // No SDK, tracking requests, sample reviews, or ratings in the unconnected state.
  const termsUrl = safeUrl(config.termsUrl, true);
  const privacyUrl = safeUrl(config.privacyUrl, true);
  if (config.enabled !== true || !placeId || !cleanString(config.apiKey) || !termsUrl || !privacyUrl) return;
  byId("reviews-terms").href = termsUrl;
  byId("reviews-privacy").href = privacyUrl;
  byId("reviews-policies").hidden = false;

  function stars(value) {
    const node = element("span", "rating-stars", "★★★★★");
    node.setAttribute("role", "img");
    node.setAttribute("aria-label", `${value} out of 5 stars`);
    const fill = element("span", "rating-stars-fill", "★★★★★");
    fill.setAttribute("aria-hidden", "true");
    fill.style.width = `${Math.max(0, Math.min(5, value)) * 20}%`;
    node.append(fill);
    return node;
  }

  function renderReview(review, isPreview = false) {
    const card = element("article", "review-card");
    const author = review.authorAttribution || {};
    const heading = element("div", "review-author");
    const photoUrl = safeUrl(author.photoURI);
    if (photoUrl) {
      const photo = element("img", "review-avatar");
      photo.src = photoUrl;
      photo.alt = "";
      photo.width = photo.height = 40;
      photo.loading = "lazy";
      photo.addEventListener("error", () => photo.remove(), { once: true });
      heading.append(photo);
    }
    const identity = element("div");
    const authorUrl = safeUrl(author.uri);
    const name = element(authorUrl ? "a" : "strong", "", author.displayName || "Google reviewer");
    if (authorUrl) externalLink(name, authorUrl);
    identity.append(name);
    if (review.relativePublishTimeDescription) identity.append(element("span", "review-date", review.relativePublishTimeDescription));
    heading.append(identity);
    card.append(heading);
    if (typeof review.rating === "number" && review.rating >= 1 && review.rating <= 5) card.append(stars(review.rating));
    if (review.text) {
      const quote = element("blockquote", "", review.text);
      if (review.textLanguageCode) quote.lang = review.textLanguageCode;
      card.append(quote);
    }
    const links = element("div", "review-card-links");
    const reviewUrl = isPreview ? "" : safeUrl(review.googleMapsURI) || mapsUrl;
    if (reviewUrl) {
      const source = element("a", "", "View on Google Maps ↗");
      externalLink(source, reviewUrl);
      links.append(source);
    }
    const flagUrl = safeUrl(review.flagContentURI);
    if (flagUrl) {
      const flag = element("a", "", "Report review");
      externalLink(flag, flagUrl);
      links.append(flag);
    }
    if (isPreview) links.append(element("span", "review-sample-label", "Sample review - for illustration only"));
    card.append(links);
    return card;
  }

  function renderPlace(place, isPreview = false) {
    const returnedUrl = googleUrl(place.googleMapsURI);
    if (returnedUrl) {
      mapsUrl = returnedUrl;
      externalLink(byId("google-reviews-link"), mapsUrl);
    }
    const summary = byId("google-rating");
    summary.replaceChildren();
    const hasRating = typeof place.rating === "number" && place.rating >= 1 && place.rating <= 5;
    if (hasRating) {
      summary.append(element("strong", "", place.rating.toFixed(1)), stars(place.rating));
      if (Number.isInteger(place.userRatingCount) && place.userRatingCount >= 0) {
        const count = place.userRatingCount;
        summary.append(element("span", "", isPreview ? `Example rating from ${count} sample reviews` : `Based on ${count.toLocaleString()} Google ${count === 1 ? "review" : "reviews"}`));
      }
    }
    summary.hidden = !hasRating;
    const reviews = Array.isArray(place.reviews) ? place.reviews : [];
    byId("review-cards").replaceChildren(...reviews.map((review) => renderReview(review, isPreview)));
    byId("review-order").hidden = reviews.length === 0;
    const attributions = byId("review-attributions");
    attributions.replaceChildren();
    for (const attribution of place.attributions || []) {
      const url = safeUrl(attribution.providerURI);
      const credit = element(url ? "a" : "span", "", attribution.provider || "");
      if (url) externalLink(credit, url);
      attributions.append(credit);
    }
    byId("google-reviews").hidden = false;
    section.dataset.reviewState = isPreview ? "preview" : reviews.length ? "ready" : "empty";
    if (isPreview) {
      byId("google-reviews-title").textContent = "How three reviews will look";
      section.querySelector(".google-attribution").hidden = true;
      byId("review-order").textContent = "Layout simulation only. Real Google reviews will appear here once connected.";
    }
    status(reviews.length ? "" : "No written reviews are available here yet. You can visit ReBound on Google or share your experience.");
  }

  function withTimeout(promise, milliseconds) {
    let timer;
    return Promise.race([
      promise,
      new Promise((_, reject) => { timer = setTimeout(() => reject(new Error("Review request timed out")), milliseconds); }),
    ]).finally(() => clearTimeout(timer));
  }

  async function loadGoogle() {
    if (window.google?.maps?.importLibrary) return;
    let script;
    try {
      await withTimeout(new Promise((resolve, reject) => {
        window.__reboundGoogleReviewsLoaded = resolve;
        const url = new URL("https://maps.googleapis.com/maps/api/js");
        url.search = new URLSearchParams({ key: config.apiKey, loading: "async", v: "quarterly", libraries: "places", callback: "__reboundGoogleReviewsLoaded" });
        script = element("script");
        script.src = url.href;
        script.async = true;
        script.onerror = () => reject(new Error("Google reviews could not load"));
        document.head.append(script);
      }), 12000);
    } catch (error) {
      script?.remove();
      throw error;
    } finally {
      // A late callback after a timeout is harmless.
      window.__reboundGoogleReviewsLoaded = () => {};
    }
  }

  async function loadReviews() {
    section.dataset.reviewState = "loading";
    section.setAttribute("aria-busy", "true");
    status("Loading Google reviews…");
    try {
      await loadGoogle();
      const { Place } = await withTimeout(window.google.maps.importLibrary("places"), 12000);
      const place = new Place({ id: placeId });
      await withTimeout(place.fetchFields({ fields: ["displayName", "rating", "userRatingCount", "reviews", "googleMapsURI"] }), 12000);
      renderPlace(place);
    } catch {
      section.dataset.reviewState = "error";
      status("Google reviews couldn't load right now. You can still read reviews on Google or share your experience.");
    } finally {
      section.removeAttribute("aria-busy");
    }
  }

  // Fetch once, when the section approaches the viewport. No persistent review cache.
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      void loadReviews();
    }, { rootMargin: "200px" });
    observer.observe(section);
  } else {
    void loadReviews();
  }
})();
