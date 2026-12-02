type ParticlesShape = 'circle' | 'square' | 'ring' | 'sparkle';
type ParticlesHoverEffect = 'parallax' | 'repel' | 'attract';
type ParticlesDrift = 'none' | 'up' | 'down' | 'forward';

export interface ParticleFieldOptions {
  particleCount?: number;
  particleSpread?: number;
  speed?: number;
  particleColors?: string[];
  moveParticlesOnHover?: boolean;
  particleHoverFactor?: number;
  alphaParticles?: boolean;
  particleBaseSize?: number;
  sizeRandomness?: number;
  cameraDistance?: number;
  disableRotation?: boolean;
  pixelRatio?: number;
  shape?: ParticlesShape;
  glow?: number;
  twinkle?: number;
  depthOfField?: number;
  connections?: boolean;
  connectionDistance?: number;
  hoverEffect?: ParticlesHoverEffect;
  hoverRadius?: number;
  clickBurst?: boolean;
  drift?: ParticlesDrift;
  driftSpeed?: number;
  variation?: number;
  intro?: boolean;
  opacity?: number;
  lightMode?: boolean;
  paused?: boolean;

}

export interface ParticleFieldHandle {
  (): void;
  updateConfig(options: ParticleFieldOptions): void;
}
/** Mounts a WebGL2 background; call returned cleanup on unmount. */
export declare function attachParticleField(container: HTMLElement, options?: ParticleFieldOptions): ParticleFieldHandle;
