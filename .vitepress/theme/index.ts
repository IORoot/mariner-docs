/// <reference types="vite/client" />
/** Draws the live diagrams on each page as they come into view, in the browser only. */
import DefaultTheme from "vitepress/theme";
import "./custom.css";
import type { Theme } from "vitepress";
import { inBrowser } from "vitepress";
import { drawLive } from "./live.ts";

const theme: Theme = {
  extends: DefaultTheme,
  enhanceApp({ router }) {
    if (!inBrowser) return;
    const later = () => {
      setTimeout(drawLive, 0);
    };
    later();
    router.onAfterRouteChange = later;
  },
};

export default theme;
