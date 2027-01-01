# Anchor Suites

Greek at / and English at /en/. Node 22+ with no package dependencies.

    node build.mjs
    node preview.mjs

Open http://127.0.0.1:4188 for a local preview using property.json.
Upload the generated ES module worker.mjs to the Cloudflare Worker
anchor-suites-preview after code changes. No credentials in the repository.

The Worker reads the published property document from the Sanity CDN on each
page request with a 2.5 second timeout. Publish edits in
https://anchor-suites-thessaloniki.sanity.studio/ . The optional cover and
gallery replace the default carousel images and gallery. The two section
images are fixed. schema.json mirrors the hosted Studio configuration.
Keep property.json updated for outages. The default WebP files in photos/
are copies from gh-pages at d2917241a131ba5627664a7fae6ca6c188241895.
The Worker caches those files from the pinned public commit via images.json.

The preview domain is marked noindex. No DNS changes or automatic deployment
from GitHub. Keep gh-pages intact until domain migration is verified.

Edit the published documents in Sanity Studio:
- Διαδραστικός χάρτης (cityMap) → Κατηγορίες και σημεία → Σημεία.
  Reorder categories or points by dragging them. A point needs a name and
  valid decimal latitude/longitude. Set Απόκρυψη to hide it. Set the category
  link to Μετρό or Πρόσβαση once each for inbound directions and guide links.
- Ταξιδιωτικός οδηγός (travelGuide) → Τρόποι πρόσβασης, metro information,
  station sequence and schedule links. Use HTTPS for links.
Publish edits on the existing documents. Their IDs are in site.mjs.
guide-schema.json records the two additional hosted types. guide-data.json
supplies a local snapshot for outages. Run node build.mjs && node test-guide.mjs.

 Leaflet uses OpenStreetMap tiles with attribution. Navigation
opens Google Maps. The Worker serves /weather from MET Norway Locationforecast,
with a Yr forecast link as fallback. Local preview has no weather endpoint.
