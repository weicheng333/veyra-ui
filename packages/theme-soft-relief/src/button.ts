import { ElButton, ElButtonGroup } from 'element-plus/es/components/button/index.mjs'
import { themeComponent } from '@veyra-ui/core/vue'
import { enhanceSoftReliefButton } from './enhancers.js'

export const VButton: typeof ElButton = /*#__PURE__*/ themeComponent(ElButton, 'VButton', enhanceSoftReliefButton)
export const VButtonGroup: typeof ElButtonGroup = /*#__PURE__*/ themeComponent(ElButtonGroup, 'VButtonGroup')
