import { ArrowRight } from '@element-plus/icons-vue'
import { createCatalogFilter } from '@veyra-ui/core/vue'
import { VCollapse, VCollapseItem } from './collapse.js'
import { VIcon } from './icon.js'

export type { CatalogFilterItem, CatalogFilterGroup } from '@veyra-ui/core/vue'

export const VCatalogFilter = /*#__PURE__*/ createCatalogFilter('soft-relief', {
  Collapse: VCollapse,
  CollapseItem: VCollapseItem,
  Icon: VIcon,
  ChevronIcon: ArrowRight,
})
