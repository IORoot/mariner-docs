# Fix a problem

Find what you see, and try the fixes in order. A diagram that can't be read shows a red box with a message. Those are listed in [Errors](/syntax/errors).

## Nothing is drawn

**The space is empty, and there is no error box.**

1. Give the element a height. A diagram fills its element, and an empty `<div>` has no height. [`run`](/reference/mariner#run) sets one for you, and [`render`](/reference/mariner#render) does not.
2. Open the browser's console. If the script didn't load, the fault is there.
3. If the page changes without loading again, as many React, Astro and Docusaurus sites do, draw again after each change. See [In Astro](/quick-start/astro).

**The text of the diagram is on the page.** The block was not found. [`run`](/reference/mariner#run) looks for `<pre class="mariner">` and for code blocks marked `mariner`. In a Markdown site, check that the plugin is in the config: see [With remark](/quick-start/remark) or [With markdown-it](/quick-start/markdown-it). Docusaurus needs [its own set-up](/quick-start/docusaurus).

**Some diagrams on a long page go blank.** The page has more live drawings than the browser allows. See [Many diagrams on one page](/guides/speed-up-large-diagrams#many-diagrams-on-one-page).

**Every diagram is blank on one computer.** The browser may have WebGL turned off. Open another site that uses 3D to check, and turn on hardware acceleration in the browser's settings.

## The build stops

**`Can't resolve '../fonts/departure-mono-latin-400-normal.woff2'`.** mariner-js 0.4.2 leaves out this file. Next.js, Docusaurus and other sites built with webpack or Turbopack need a later version. If you have updated and still see it, clear the build cache: `npx docusaurus clear`, or delete `.next`.

**`No "exports" main defined` or `ERR_PACKAGE_PATH_NOT_EXPORTED`.** mariner-js can't be loaded with `require`. Use `import`, in a file that is a module.

## It looks wrong

**The names are missing from some things.** A [label](/learn/what-is-in-a-diagram#label) that would cover another is hidden until you move closer. Leave more space with [`gap`](/syntax/placement), or shorten the text.

**Two things are on top of each other, or a line takes a long way round.** Give the things more room, and place them by what they are next to and not by numbers. The attributes are in [Block language](/reference/block-language#right-of).

**A colour is not the one I wrote.** `iso-pixel` draws with a small set of colours, and uses the nearest it has. Other renderers use the colour as written. See [Colours](/syntax/colours).

**`Unknown entity type` or `Unknown renderer`, but only on one page.** The page has not registered your extension. The public playground hasn't either. See [What a diagram takes with it](/extend/#what-a-diagram-takes-with-it).

**An icon from a web address is missing.** The other site may refuse to share it, or the page may have [turned such icons off](/reference/mariner#setIconUrlLoading). Register your own: see [Add icons and colours](/extend/icons-and-colours).

**It is slow.** See [Speed up large diagrams](/guides/speed-up-large-diagrams).

## A click does nothing

**A label with `opens`.** In the playground, the name must match a [saved diagram](/learn/from-text-to-picture#saved-diagram) exactly. On your own page, you decide what happens: the code is in [the guide to linked diagrams](/guides/link-diagrams-together#_4-do-it-on-your-own-page).

**I can't drag anything.** A diagram can be edited only if you pass `editable: true`, and you must save the edits yourself. See [Let people edit](/api/javascript#let-people-edit).

## Live values don't show

Work along the path that a value takes.

1. **Did the server take it?** Read the reply. `401` is a wrong or missing token, and `400` is a batch that can't be read. The rest are in [Errors](/api/update-api#errors). A web page can't post at all: see [Browsers can't post](/api/update-api#browsers-can-t-post).
2. **Is the id right?** The reply lists the ids that it doesn't know. The id is the word after the type, not the label. See [Check the ids](/live-data/send-values#check-the-ids).
3. **Is the page connected?** The server only takes pages from the addresses in [`MARINER_ORIGINS`](/live-data/update-server#MARINER_ORIGINS). A page on any other address is refused with `403`, which the browser's console shows.
4. **Was the page open?** The server keeps nothing. A page that connects later sees the next value and not the last one.
5. **Is the metric on?** A new metric starts hidden. Select the thing and turn it on: see [Showing a metric](/live-data/values#showing-a-metric).

**The values are grey.** They are [stale](/live-data/values#stale): nothing new has come for a while. Check that your sender is running, and that [`stale-after`](/syntax/header#stale-after) is longer than the time between batches.

**The poller says that a target is down.** Its messages are explained in [Messages](/live-data/poller#messages).

## The AI can't reach the playground

**`No tab is connected`.** Open the playground that you run yourself, at the address that `pnpm dev` prints. The public one has no MCP server.

**The connection is refused.** Check the address and the token, which the playground shows on its MCP tab. The token changes if you replace it. See [Refused requests](/api/mcp#refused-requests).

**An edit is refused because the text has changed.** You typed while the AI was working. It has to read the text again and repeat its edit, and most do so by themselves.

## Ask for help

If none of this fits, [open an issue](https://github.com/IORoot/mariner.js/issues). Include the diagram's text, cut down to the smallest one that goes wrong, with the version of mariner-js and the name of your browser. A [share link](/learn/from-text-to-picture#share-link) is a quick way to send a diagram, but anyone who has it can read the whole diagram.
