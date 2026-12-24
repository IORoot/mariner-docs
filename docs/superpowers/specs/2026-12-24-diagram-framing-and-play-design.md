# Diagram framing, play buttons and mariner-js 0.4.2

Status: ready-for-agent

Agreed with the user on 2026-12-24. Points marked † were not discussed: they are defaults chosen while writing this, and are open to change. Terms are those of the Learn pages.

## Problem Statement

The site has 164 live diagrams, and many are hard to read:

- Most diagrams on the Syntax pages have the same fixed 2× zoom, whatever their size. Larger ones, such as Operators on the Links page, run off the edges.
- The animated ones are framed for the finished diagram, but the layout is worked out again as each word is typed. Objects jump about, and end up off centre or cut off, as on the Syntax overview.
- Only the first diagram on each Syntax page is animated. Those start by themselves and repeat for ever, so a reader who arrives midway sees a half-drawn diagram.

The docs are also behind the library. They use mariner-js 0.4.1, and 0.4.2 is released.

## Solution

Every live diagram is framed to fit: all of it is visible, centred and as large as sensible. Each one rests in its finished state with a play button. Pressing play clears the code and the diagram, types the code from the beginning, and stops at the finished diagram. Nothing already drawn moves while this happens.

The docs move to mariner-js 0.4.2 and cover what it adds.

## User Stories

### Framing

1. As a reader, I want to see the whole diagram, so that I can match every line of code to what it draws.
2. As a reader, I want labels, links and arrowheads kept in the frame as well as objects, so that nothing the text explains is cut off.
3. As a reader, I want each diagram centred, so that it doesn't look like a mistake.
4. As a reader, I want a small diagram drawn large, so that I can see its detail.
5. As a reader, I want a single object kept to a sensible size, so that one server doesn't fill the frame.
6. As a phone reader, I want diagrams to fit my narrower screen, so that I don't have to pan to read them.
7. As a reader who rotates or resizes the screen, I want an untouched diagram to fit again, so that it stays readable.
8. As a reader who has moved the camera, I want my view left alone, so that a resize doesn't undo it.
9. As a reader, I want the still picture and the live diagram framed alike, so that nothing jumps when one replaces the other.
10. As a reader without scripts, I want a well-framed still picture, so that the page still makes sense.
11. As a docs author, I want framing worked out for me, so that I don't choose a zoom for each new diagram.

### Playing

12. As a reader, I want every diagram to start finished and still, so that I see the result first.
13. As a reader, I want a play button on every diagram, so that I can watch any of them being written.
14. As a reader, I want play to start from an empty diagram and type to the end, so that I see what each line adds.
15. As a reader, I want it to stop at the finished diagram, so that it doesn't distract me from the text.
16. As a reader, I want to pause and carry on, so that I can study a step.
17. As a reader, I want to play it again once it ends, so that I can catch what I missed.
18. As a reader, I want each object to appear in its final place, so that I can follow what is new.
19. As a reader, I want the camera to stay still during typing, so that I keep my bearings.
20. As a reader, I want long examples to finish in about 12 seconds, so that I don't give up waiting.
21. As a reader, I want a diagram I scroll away from to go back to finished, so that I never return to a half-drawn one.
22. As a reader, I want several diagrams on a page to work independently, so that playing one doesn't disturb another.
23. As a reader who prefers reduced motion, I want nothing to move until I press play, so that the page is comfortable but nothing is withheld.
24. As a keyboard or screen reader user, I want a labelled button that says whether it plays or pauses, so that I can use it.
25. As a reader, I want the copy button to give me the whole example even mid-animation, so that I never paste half a diagram.
26. As a reader of a page with many diagrams, such as Entity types with 61, I want all of them to draw as I scroll, so that none are blank.

### mariner-js 0.4.2

27. As a developer, I want `exportPng()`'s options documented, so that I can save a PNG, JPEG, WebP or SVG of the area, scale and quality I need.
28. As a developer, I want to know when `exportPng()` rejects and how to stop it, so that I can handle it in my code.
29. As a developer, I want a Reference entry for each new export, so that I can look up what I import.
30. As a diagram author, I want a worked example of Text, so that I can add headings and notes.
31. As a diagram author, I want Text's limits explained, such as its size and what happens to words that don't fit, so that I'm not surprised.
32. As a playground user, I want SVG listed among the export formats, so that I know when to choose it.
33. As a phone user of the playground, I want its Diagram and Edit panes explained, so that I can find the editor.
34. As a reader, I want the quick starts to ask for 0.4.2, so that the features I read about are there.
35. As a reader, I want these changes in the changelog, so that I know what is new.

## Implementation Decisions

### Framing

- One shared framing function gives the camera for a Map and a frame size. The live diagrams and the still pictures both use it. It replaces the centring function and the picture builder's own zoom estimate.
- It measures nodes, link routes and labels. Labels keep their pixel size at any zoom, so they are allowed for separately from the scene.
- The diagram fills about 85% of the frame in its tighter direction. Zoom is capped so that a lone object is no larger than it is now.
- The `zoom` setting on a diagram's code fence goes, along with every use of it. The `height` setting stays.
- A camera saved in a diagram's own Header wins over the framing, since such examples are about the camera.†
- An untouched diagram is framed again when its frame changes size. One the reader has moved is not.†

### Playing

- Every live diagram gets the button, so the `animate` setting goes as well.
- The button stays in the bottom corner of the code panel, with its current look and labels.
- States: finished → playing ⇄ paused → finished. Play in the finished state starts from the beginning. There is no repeat.
- While typing, the diagram shows the statements typed so far, each object and link taking its position from the finished diagram. The renderer counts the camera's pan from the middle of what is drawn, so the pan is corrected at each step to keep the camera still.
- Typing keeps today's speed for short examples. Longer ones are sped up to finish in about 12 seconds.
- Scrolling out of view ends the animation, restores the whole code and releases the diagram, as still diagrams do now. This keeps the page within the browser's limit on live drawings.
- Reduced motion no longer hides the animation, because it only runs when asked for.
- The copy button always copies the whole example.†

### Still pictures

- Pictures are redrawn only where the new framing changes them. That may be most of them, this once. Later upgrades go back to drawing only missing or visibly changed ones.
- The Renderers gallery keeps its pictures unless the shared framing changes them.†

### Library changes

- The site and all four quick starts move to mariner-js 0.4.2.
- Reference gains `PictureOptions`, `PictureFormat`, `pictureSize`, `Size` and `isWordsType`, and the View entry explains `exportPng()` and `pictureLimit()`.
- Entity types gains a live `text` example, linked to Text in Learn.
- The playground guide gains SVG export and the phone layout.
- Changelog lines go under 2026-12-24, or the date of the merge if later.

### Delivery

- One pull request. The user merges it, which publishes the site.

## Testing Decisions

- A good test looks at what a reader sees: the drawn pixels, the code on the page and the button. It doesn't call the framing function and trust its answer.
- There is one seam, agreed with the user: the built pages in a real browser. A local command opens every page that has a live diagram, at desktop and phone widths, and checks that each diagram:
  - is drawn, starts finished, and shows its whole code;
  - has nothing touching the frame's edge, and is centred within a small tolerance;
  - clears when played, keeps the camera and drawn objects still, and stops with the same code and picture as before;
  - pauses, resumes, plays again, and resets when scrolled away.
- The command is kept beside the existing screenshot command and starts Chrome the same way. It needs Chrome, so it doesn't run in CI.
- To finish in about a minute, it checks pages in parallel, within what the computer can draw at once, and may shorten the typing delays. At least one long and one short example are timed at real speed.
- A script can't judge whether a diagram looks good, so the implementer also looks at screenshots of all of them.
- The existing docs checks, type check, format check and site build must pass. The coverage check already fails on the five undocumented 0.4.2 exports, so it proves that gap closed.

## Out of Scope

- Unreleased library work, including the security hardening on the local mariner branch.
- Changes to mariner.js itself, including its "Reset view" button and the playground.
- New renderers, new diagram styles, and a redesign of the code panel.
- A speed control, a progress bar, or stepping line by line.
- A play button in the Renderers gallery. Its 12 diagrams are live, and so are framed like the rest, but they have no code panel to type in or to hold the button.
- Running the browser check in CI.

## Further Notes

- "Reset view" is drawn by mariner.js. It returns to the library's own default camera rather than this framing, which is raised as an issue on mariner.js.
- The branch `diagram-framing-and-play` exists and already has the 0.4.2 upgrade for the site, uncommitted. The quick starts still ask for `^0.4.1`.
- Another session is changing the docs at the same time, on the branch `docs-api-guides-extend` in its own worktree. It owns the new API and Extend sections, new guides, their sidebar entries, the cross-link and learning-order checks, and prose corrections on several Syntax, Live data, Quick start and Reference pages. Everything in this spec stays here. Whichever branch merges second takes in the other first, and runs the browser check on any new diagrams.
- The Renderers gallery is made from the headings under Objects on the Entity types page. A `text` heading there changes all 12 gallery pictures, so either place the example outside that range or redraw them.
