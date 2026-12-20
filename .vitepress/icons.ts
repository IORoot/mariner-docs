/**
 * The icons the docs register, in the live diagrams and in the pictures alike, so that
 * an example with `icon:` looks the same in both. Each is an SVG, as `registerIcons` takes it.
 */
export const sampleIcons: Readonly<Record<string, string>> = {
  star: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="#222" d="M12 2l3 7h7l-5.5 4.5L18 21l-6-4.5L6 21l1.5-7.5L2 9h7z"/></svg>`,
  lock: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="#222" d="M6 10V8a6 6 0 0 1 12 0v2h1v12H5V10zm2 0h8V8a4 4 0 0 0-8 0z"/></svg>`,
  bolt: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="#222" d="M13 2L4 14h6l-1 8 9-12h-6z"/></svg>`,
  cloud: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="#222" d="M7 18a5 5 0 0 1 0-10 6 6 0 0 1 11.5 1.5A4 4 0 0 1 18 18z"/></svg>`,
};
