import { ElButton, ElButtonGroup } from 'element-plus/es/components/button/index.mjs'
import { themeComponent, type WithMotionEffect } from '@veyra-ui/core/vue'
import { enhanceSoftReliefButton } from './enhancers.js'

export type SoftReliefButtonComponent = WithMotionEffect<typeof ElButton, 'VButton'>

export const VButton: SoftReliefButtonComponent = /*#__PURE__*/ themeComponent(
  ElButton,
  'VButton',
  enhanceSoftReliefButton,
) as SoftReliefButtonComponent
export const VButtonGroup: typeof ElButtonGroup = /*#__PURE__*/ themeComponent(ElButtonGroup, 'VButtonGroup')
