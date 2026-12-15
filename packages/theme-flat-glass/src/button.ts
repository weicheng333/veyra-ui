import { ElButton, ElButtonGroup } from 'element-plus/es/components/button/index.mjs'
import { themeComponent, type WithMotionEffect } from '@veyra-ui/core/vue'
import { enhanceFlatGlassButton } from './enhancers.js'

export type FlatGlassButtonComponent = WithMotionEffect<typeof ElButton, 'VButton'>

export const VButton: FlatGlassButtonComponent = /*#__PURE__*/ themeComponent(
  ElButton,
  'VButton',
  enhanceFlatGlassButton,
) as FlatGlassButtonComponent
export const VButtonGroup: typeof ElButtonGroup = /*#__PURE__*/ themeComponent(ElButtonGroup, 'VButtonGroup')
