import { ElInput } from 'element-plus/es/components/input/index.mjs'
import { themeComponent, type WithMotionEffect } from '@veyra-ui/core/vue'
import { enhanceFlatGlassInput } from './enhancers.js'

export type FlatGlassInputComponent = WithMotionEffect<typeof ElInput, 'VInput'>

export const VInput: FlatGlassInputComponent = /*#__PURE__*/ themeComponent(
  ElInput,
  'VInput',
  enhanceFlatGlassInput,
) as FlatGlassInputComponent
