// n8ao ships without types: the bit the chess short uses (ambient occlusion pass in a postprocessing composer)
declare module "n8ao" {
  import { Pass } from "postprocessing";
  import * as THREE from "three";
  export class N8AOPostPass extends Pass {
    constructor(scene: THREE.Scene, camera: THREE.Camera, width?: number, height?: number);
    configuration: {
      aoRadius: number; distanceFalloff: number; intensity: number; aoSamples: number; denoiseSamples: number; denoiseRadius: number;
      color: THREE.Color; halfRes: boolean; gammaCorrection: boolean; screenSpaceRadius: boolean; depthAwareUpsampling: boolean;
    };
  }
}
