/** Draws the live diagrams on each page, in the browser only. */
import DefaultTheme from "vitepress/theme";
import type { Theme } from "vitepress";
import { inBrowser } from "vitepress";
import { sampleIcons } from "../icons.ts";

const draw = async (): Promise<void> => {
  const { registerIcons, run } = await import("mariner");
  registerIcons(sampleIcons);
  await run();
};

const theme: Theme = {
  extends: DefaultTheme,
  enhanceApp({ router }) {
    if (!inBrowser) return;
    const draw_ = () => setTimeout(() => void draw(), 0);
    draw_();
    router.onAfterRouteChange = () => draw_();
  },
};

export default theme;
