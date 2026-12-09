import { ElCollapse, ElCollapseItem } from 'element-plus/es/components/collapse/index.mjs'
import { themeComponent } from '@veyra-ui/core/vue'

export const VCollapse: typeof ElCollapse = /*#__PURE__*/ themeComponent(ElCollapse, 'VCollapse')
export const VCollapseItem: typeof ElCollapseItem = /*#__PURE__*/ themeComponent(ElCollapseItem, 'VCollapseItem')
