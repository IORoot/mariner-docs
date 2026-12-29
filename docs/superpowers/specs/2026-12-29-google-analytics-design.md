# Google Analytics

Count traffic to marinerjs.com: the docs and the playground, page views only, with GA4 (`G-3K639NMXNK`).

- `public/ga.js` does nothing unless the host is `marinerjs.com`.
- The docs load it from `head`. `publish.yml` adds it to the built playground, so the library itself has no tracking
  and no library release is needed.
- The playground keeps a diagram after the `#` of its address. GA4 leaves that part out, so there is no override.
  Its query settings (`nodes`, `updates`) are sent as they are.
- No consent banner or privacy page (decided 2026-12-29). No Tag Manager.

Check: in Chrome, with Google's collect requests intercepted, nothing sent holds the diagram. This cannot show that
reports fill in: look at GA4's Realtime view after publishing.
