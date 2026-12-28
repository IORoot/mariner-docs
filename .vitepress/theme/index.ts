/// <reference types="vite/client" />
/** Draws the live diagrams on each page as they come into view, in the browser only. */
import DefaultTheme from "vitepress/theme";
import "./custom.css";
import type { Theme } from "vitepress";
import { inBrowser, useData } from "vitepress";
import { h } from "vue";
import { drawLive } from "./live.ts";
import { playVideos } from "./videos.ts";

/** The mariner-js version, from the installed package at build time (see `vite.define` in the config). */
declare const __MARINER_VERSION__: string;

/** A small pill with the npm version of mariner-js, linking to its package page. */
const versionPill = (className: string) =>
  h(
    "a",
    {
      class: className,
      href: "https://www.npmjs.com/package/mariner-js",
      target: "_blank",
      rel: "noopener",
      title: "mariner-js on npm",
    },
    `v${__MARINER_VERSION__}`,
  );

const theme: Theme = {
  extends: DefaultTheme,
  Layout: () =>
    h(DefaultTheme.Layout, null, {
      // The hero's name, with the version beside it. Mirrors the default markup of this slot.
      "home-hero-info": () => {
        const { frontmatter } = useData();
        const hero = frontmatter.value["hero"] ?? {};
        return h("h1", { class: "heading" }, [
          h("span", { class: "hero-name-row" }, [
            h("span", { class: "name clip" }, hero.name),
            versionPill("version-pill version-pill--hero"),
          ]),
          hero.text ? h("span", { class: "text" }, hero.text) : null,
        ]);
      },
      "nav-bar-title-after": () => versionPill("version-pill version-pill--nav"),
    }),
  enhanceApp({ router }) {
    if (!inBrowser) return;
    const later = () => {
      setTimeout(() => {
        drawLive();
        playVideos();
      }, 0);
    };
    later();
    router.onAfterRouteChange = later;
  },
};

export default theme;
