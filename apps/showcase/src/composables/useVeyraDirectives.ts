import { getCurrentInstance } from 'vue'
import {
  VInfiniteScroll,
  VLoadingDirective,
  VPopoverDirective,
} from '@veyra-ui/theme-flat-glass/directives'

const registeredApps = new WeakSet<object>()

export function ensureVeyraDirectives(): void {
  const app = getCurrentInstance()?.appContext.app
  if (!app || registeredApps.has(app)) return
  registeredApps.add(app)
  if (!app.directive('loading')) app.directive('loading', VLoadingDirective)
  if (!app.directive('infinite-scroll')) app.directive('infinite-scroll', VInfiniteScroll)
  if (!app.directive('popover')) app.directive('popover', VPopoverDirective)
}
