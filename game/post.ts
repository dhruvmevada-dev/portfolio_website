import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { SMAAPass } from "three/examples/jsm/postprocessing/SMAAPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { N8AOPass } from "n8ao";

// Slightly richer colour, a touch of contrast and darker corners.
const grade = {
  uniforms: { tDiffuse: { value: null } },
  vertexShader: "varying vec2 v; void main() { v = uv; gl_Position = vec4(position, 1.); }",
  fragmentShader: `uniform sampler2D tDiffuse; varying vec2 v;
    void main() {
      vec3 c = texture2D(tDiffuse, v).rgb;
      c = mix(vec3(dot(c, vec3(.3, .59, .11))), c, 1.12);
      c = mix(c, c * c * (3. - 2. * c), .16);
      vec2 p = v - .5;
      gl_FragColor = vec4(c * (1. - dot(p, p) * .34), 1.);
    }`,
};

function contactShading(scene: THREE.Scene, camera: THREE.Camera) {
  // n8ao reads internals that its own types do not describe.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const ao: any = new N8AOPass(scene, camera, 4, 4);
  Object.assign(ao.configuration, {
    aoRadius: 1.5,
    distanceFalloff: 1.2,
    intensity: 2.6,
    halfRes: true,
    gammaCorrection: false,
  });
  ao.configuration.color = new THREE.Color("#1a1030");
  // Soft light glows are see-through squares. With this on, they show up as pale boxes and the scene
  // is drawn extra times. The pass may already have turned it on while being created, so set both.
  ao.autoDetectTransparency = false;
  ao.configuration.transparencyAware = false;
  // At half resolution n8ao shades empty sky fully black, so treat sky as unshaded.
  const configure = ao.configureEffectCompositer;
  ao.configureEffectCompositer = function (...args: unknown[]) {
    configure.apply(this, args);
    const material = this.effectCompositerQuad.material;
    material.fragmentShader = material.fragmentShader.replace(
      "texel = vec4(0.0, 0.0, 0.0, 1.0)",
      "texel = vec4(1.0, 0.0, 0.0, 1.0)",
    );
    material.needsUpdate = true;
  };
  ao.setQualityMode("Medium");
  ao.configureEffectCompositer(ao.configuration.depthBufferType);
  return ao;
}

/** Contact shading, glow, tone and edge smoothing. Phones skip the two most expensive steps. */
export function createComposer(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  camera: THREE.Camera,
  lite: boolean,
) {
  const composer = new EffectComposer(
    renderer,
    new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: lite ? 2 : 0 }),
  );
  composer.addPass(lite ? new RenderPass(scene, camera) : contactShading(scene, camera));
  composer.addPass(new UnrealBloomPass(new THREE.Vector2(4, 4), 0.42, 0.75, 1.05));
  composer.addPass(new OutputPass());
  if (!lite) composer.addPass(new SMAAPass());
  composer.addPass(new ShaderPass(grade));
  return composer;
}
