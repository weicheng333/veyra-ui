import { ElConfigProvider } from 'element-plus/es/components/config-provider/index.mjs'
import { themeComponent } from '@veyra-ui/core/vue'

export const VConfigProvider: typeof ElConfigProvider = /*#__PURE__*/ themeComponent(ElConfigProvider, 'VConfigProvider')
