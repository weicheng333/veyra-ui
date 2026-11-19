import type { SceneSkin } from './schemas'
import { musicSkin } from './skins/music'
import { videoSkin } from './skins/video'

/**
 * Skin registry. Adding a skin means adding one file here and one entry in
 * scene.ts — it must never require touching the scene skeleton.
 */
export const SKINS: Record<string, SceneSkin> = {
  music: musicSkin,
  video: videoSkin,
}

export type SkinId = keyof typeof SKINS
