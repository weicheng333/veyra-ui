export interface SoftReliefLumenOptions {
  /** Whether to auto-delegate interactive contour rim lighting to @veyra-ui/effects/lumen-rim (default: true). Set false for pure theme interpolation & static components. */
  interactiveRim?: boolean
}

export interface SoftReliefLumenHandle {
  theme(progress: number): void
  refresh(): void
  getActiveCount(): number
  isLive(el: Element): boolean
  destroy(): void
}

export declare function mountSoftReliefLumen(root: HTMLElement, options?: SoftReliefLumenOptions): SoftReliefLumenHandle
export declare const mountMarginLumen: typeof mountSoftReliefLumen
export type MarginLumenOptions = SoftReliefLumenOptions
export type MarginLumenHandle = SoftReliefLumenHandle
