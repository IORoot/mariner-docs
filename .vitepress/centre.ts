/**
 * The pan that brings a diagram's bulk to the middle of the frame. The camera looks at the diagram's
 * middle on the ground, so tall nodes sit high in the frame. At the default isometric view (yaw 0,
 * pitch about 35.26°), a point raised by `h` appears `h * cos(pitch)` higher on screen, and moving the
 * target `h` along each ground axis, away from the camera, lowers it by the same amount. So a pan of
 * half the tallest node's height on each axis centres the bulk of the diagram.
 */
export const centringPan = (
  nodes: readonly { position: { z: number }; size: { height: number } }[],
): {
  panX: number;
  panY: number;
} => {
  const tallest = Math.max(0, ...nodes.map((node) => node.position.z + node.size.height));
  return { panX: -tallest / 2, panY: -tallest / 2 };
};
