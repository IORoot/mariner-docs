// Google Analytics 4, on the live site only. The docs load this from their head; publish.yml adds it to the playground.
if (location.hostname === "marinerjs.com") {
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () {
    window.dataLayer.push(arguments);
  };
  gtag("js", new Date());
  // The playground keeps diagrams after the `#`, which GA4 leaves out of the address it records.
  gtag("config", "G-3K639NMXNK");
  const script = document.createElement("script");
  script.async = true;
  script.src = "https://www.googletagmanager.com/gtag/js?id=G-3K639NMXNK";
  document.head.append(script);
}
