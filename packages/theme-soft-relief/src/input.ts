import { ElInput } from 'element-plus/es/components/input/index.mjs'
import { themeComponent, type WithMotionEffect } from '@veyra-ui/core/vue'
import { enhanceSoftReliefInput } from './enhancers.js'

export interface SoftReliefInputExtraProps {
  /**
   * Controls Soft Relief's caret-tracking focus glow halo on VInput.
   * Defaults to `true`. Setting `false` disables only the caret-tracking
   * glow canvas while preserving input behavior and standard focus feedback.
   */
  caretGlow?: boolean
}

export type SoftReliefInputComponent = WithMotionEffect<typeof ElInput, 'VInput'> & {
  new (): { $props: SoftReliefInputExtraProps }
}

export const VInput: SoftReliefInputComponent = /*#__PURE__*/ themeComponent(
  ElInput,
  'VInput',
  enhanceSoftReliefInput,
) as SoftReliefInputComponent
