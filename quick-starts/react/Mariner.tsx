import type { View } from "mariner-js";
import { useEffect, useRef } from "react";

interface Props {
  readonly source: string;
  /** What the diagram shows, for someone who can't see it. */
  readonly label: string;
  readonly height?: string;
}

export function Mariner({ source, label, height = "400px" }: Props) {
  const figure = useRef<HTMLElement>(null);

  useEffect(() => {
    // An element for each drawing, so that an old one can't draw over a new one.
    const element = document.createElement("div");
    element.style.height = "100%";
    figure.current?.append(element);

    let removed = false;
    let view: View | undefined;
    const draw = async () => {
      // Loaded here, so that a server never runs it and other pages don't fetch it.
      const { render } = await import("mariner-js");
      if (removed) return;
      view = await render(source, element);
      if (removed) view?.dispose();
    };
    void draw();

    return () => {
      removed = true;
      view?.dispose();
      element.remove();
    };
  }, [source]);

  return <figure ref={figure} aria-label={label} style={{ height, margin: 0 }} />;
}
