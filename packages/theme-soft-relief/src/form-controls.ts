import { ElColorPicker } from 'element-plus/es/components/color-picker/index.mjs'
import { ElInputNumber } from 'element-plus/es/components/input-number/index.mjs'
import { ElSegmented } from 'element-plus/es/components/segmented/index.mjs'
import { ElOption, ElOptionGroup, ElSelect } from 'element-plus/es/components/select/index.mjs'
import { ElSlider } from 'element-plus/es/components/slider/index.mjs'
import { ElSwitch } from 'element-plus/es/components/switch/index.mjs'
import { themeComponent, type WithMotionEffect } from '@veyra-ui/core/vue'
import { enhanceSoftReliefSegmented } from './enhancers.js'

export type SoftReliefSegmentedComponent = WithMotionEffect<typeof ElSegmented, 'VSegmented'>

export const VColorPicker: typeof ElColorPicker = /*#__PURE__*/ themeComponent(ElColorPicker, 'VColorPicker')
export const VInputNumber: typeof ElInputNumber = /*#__PURE__*/ themeComponent(ElInputNumber, 'VInputNumber')
export const VOption: typeof ElOption = /*#__PURE__*/ themeComponent(ElOption, 'VOption')
export const VOptionGroup: typeof ElOptionGroup = /*#__PURE__*/ themeComponent(ElOptionGroup, 'VOptionGroup')
export const VSegmented: SoftReliefSegmentedComponent = /*#__PURE__*/ themeComponent(
  ElSegmented,
  'VSegmented',
  enhanceSoftReliefSegmented,
) as SoftReliefSegmentedComponent
export const VSelect: typeof ElSelect = /*#__PURE__*/ themeComponent(ElSelect, 'VSelect')
export const VSlider: typeof ElSlider = /*#__PURE__*/ themeComponent(ElSlider, 'VSlider')
export const VSwitch: typeof ElSwitch = /*#__PURE__*/ themeComponent(ElSwitch, 'VSwitch')
