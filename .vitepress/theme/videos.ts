/** Plays each video while it is on screen. A reader who asked for less motion presses play instead. */
export const playVideos = () => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const watch = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        const video = target as HTMLVideoElement;
        if (isIntersecting) video.play().catch(() => {});
        else video.pause();
      }
    },
    { threshold: 0.5 },
  );
  for (const video of document.querySelectorAll<HTMLVideoElement>(".vp-doc video")) watch.observe(video);
};
