import type { WebGLRenderer } from "three";

/**
 * Calls back when the graphics driver gives up, usually because it ran out of memory. That shows up as
 * a lost context, or as a shader that fails without any explanation. A real mistake in a shader always
 * comes with a log, and is reported as an error.
 */
export function watchGpu(renderer: WebGLRenderer, signal: AbortSignal, onLost: () => void) {
  // The failure can surface in the middle of a draw, so let that finish first.
  const lost = () => setTimeout(() => !signal.aborted && onLost(), 0);
  renderer.domElement.addEventListener("webglcontextlost", lost, { signal });
  renderer.debug.onShaderError = (gl, program, vertex, fragment) => {
    const log = [gl.getProgramInfoLog(program), gl.getShaderInfoLog(vertex), gl.getShaderInfoLog(fragment)]
      .filter((text) => text?.replace(/\0/g, "").trim())
      .join("\n");
    if (log) console.error(`Shader error: ${log}`);
    else lost();
  };
}

/** Browsers free a dropped 3D canvas late, and allow only a few, so hand its memory back at once. */
export function releaseGpu(renderer: WebGLRenderer) {
  renderer.dispose();
  if (!renderer.getContext().isContextLost()) renderer.forceContextLoss();
  renderer.domElement.remove();
}
