import { createCommandPalette } from './command-palette.js'
export type { CommandPaletteItem } from './command-palette.js'
import { ElAffix } from 'element-plus/es/components/affix/index.mjs'
import { ElAlert } from 'element-plus/es/components/alert/index.mjs'
import { ElAnchor, ElAnchorLink } from 'element-plus/es/components/anchor/index.mjs'
import { ElAutocomplete } from 'element-plus/es/components/autocomplete/index.mjs'
import { ElAvatar, ElAvatarGroup } from 'element-plus/es/components/avatar/index.mjs'
import { ElBacktop } from 'element-plus/es/components/backtop/index.mjs'
import { ElBadge } from 'element-plus/es/components/badge/index.mjs'
import { ElBreadcrumb, ElBreadcrumbItem } from 'element-plus/es/components/breadcrumb/index.mjs'
import { ElButton, ElButtonGroup } from 'element-plus/es/components/button/index.mjs'
import { ElCalendar } from 'element-plus/es/components/calendar/index.mjs'
import { ElCard } from 'element-plus/es/components/card/index.mjs'
import { ElCarousel, ElCarouselItem } from 'element-plus/es/components/carousel/index.mjs'
import { ElCascader } from 'element-plus/es/components/cascader/index.mjs'
import { ElCascaderPanel } from 'element-plus/es/components/cascader-panel/index.mjs'
import { ElCheckTag } from 'element-plus/es/components/check-tag/index.mjs'
import { ElCheckbox, ElCheckboxButton, ElCheckboxGroup } from 'element-plus/es/components/checkbox/index.mjs'
import { ElCol } from 'element-plus/es/components/col/index.mjs'
import { ElCollapse, ElCollapseItem } from 'element-plus/es/components/collapse/index.mjs'
import { ElCollapseTransition } from 'element-plus/es/components/collapse-transition/index.mjs'
import { ElColorPicker } from 'element-plus/es/components/color-picker/index.mjs'
import { ElColorPickerPanel } from 'element-plus/es/components/color-picker-panel/index.mjs'
import { ElConfigProvider } from 'element-plus/es/components/config-provider/index.mjs'
import { ElAside, ElContainer, ElFooter, ElHeader, ElMain } from 'element-plus/es/components/container/index.mjs'
import { ElCountdown } from 'element-plus/es/components/countdown/index.mjs'
import { ElDatePicker } from 'element-plus/es/components/date-picker/index.mjs'
import { ElDatePickerPanel } from 'element-plus/es/components/date-picker-panel/index.mjs'
import { ElDescriptions, ElDescriptionsItem } from 'element-plus/es/components/descriptions/index.mjs'
import { ElDialog } from 'element-plus/es/components/dialog/index.mjs'
import { ElDivider } from 'element-plus/es/components/divider/index.mjs'
import { ElDrawer } from 'element-plus/es/components/drawer/index.mjs'
import { ElDropdown, ElDropdownItem, ElDropdownMenu } from 'element-plus/es/components/dropdown/index.mjs'
import { ElEmpty } from 'element-plus/es/components/empty/index.mjs'
import { ElForm, ElFormItem } from 'element-plus/es/components/form/index.mjs'
import { ElIcon } from 'element-plus/es/components/icon/index.mjs'
import { ElImage } from 'element-plus/es/components/image/index.mjs'
import { ElImageViewer } from 'element-plus/es/components/image-viewer/index.mjs'
import { ElInfiniteScroll } from 'element-plus/es/components/infinite-scroll/index.mjs'
import { ElInput } from 'element-plus/es/components/input/index.mjs'
import { ElInputNumber } from 'element-plus/es/components/input-number/index.mjs'
import { ElInputOtp } from 'element-plus/es/components/input-otp/index.mjs'
import { ElInputTag } from 'element-plus/es/components/input-tag/index.mjs'
import { ElLink } from 'element-plus/es/components/link/index.mjs'
import { ElLoading, ElLoadingDirective, ElLoadingService } from 'element-plus/es/components/loading/index.mjs'
import { ElMention } from 'element-plus/es/components/mention/index.mjs'
import { ElMenu, ElMenuItem, ElMenuItemGroup, ElSubMenu } from 'element-plus/es/components/menu/index.mjs'
import { ElMessage } from 'element-plus/es/components/message/index.mjs'
import { ElMessageBox } from 'element-plus/es/components/message-box/index.mjs'
import { ElNotification } from 'element-plus/es/components/notification/index.mjs'
import { ElOverlay } from 'element-plus/es/components/overlay/index.mjs'
import { ElPageHeader } from 'element-plus/es/components/page-header/index.mjs'
import { ElPagination } from 'element-plus/es/components/pagination/index.mjs'
import { ElPopconfirm } from 'element-plus/es/components/popconfirm/index.mjs'
import { ElPopover, ElPopoverDirective } from 'element-plus/es/components/popover/index.mjs'
import { ElPopper, ElPopperArrow, ElPopperContent, ElPopperTrigger } from 'element-plus/es/components/popper/index.mjs'
import { ElProgress } from 'element-plus/es/components/progress/index.mjs'
import { ElRadio, ElRadioButton, ElRadioGroup } from 'element-plus/es/components/radio/index.mjs'
import { ElRate } from 'element-plus/es/components/rate/index.mjs'
import { ElResult } from 'element-plus/es/components/result/index.mjs'
import { ElRow } from 'element-plus/es/components/row/index.mjs'
import { ElScrollbar } from 'element-plus/es/components/scrollbar/index.mjs'
import { ElSegmented } from 'element-plus/es/components/segmented/index.mjs'
import { ElOption, ElOptionGroup, ElSelect } from 'element-plus/es/components/select/index.mjs'
import { ElSelectV2 } from 'element-plus/es/components/select-v2/index.mjs'
import { ElSkeleton, ElSkeletonItem } from 'element-plus/es/components/skeleton/index.mjs'
import { ElSlider } from 'element-plus/es/components/slider/index.mjs'
import { ElSpace } from 'element-plus/es/components/space/index.mjs'
import { ElSplitter, ElSplitterPanel } from 'element-plus/es/components/splitter/index.mjs'
import { ElStatistic } from 'element-plus/es/components/statistic/index.mjs'
import { ElStep, ElSteps } from 'element-plus/es/components/steps/index.mjs'
import { ElSwitch } from 'element-plus/es/components/switch/index.mjs'
import { ElTable, ElTableColumn } from 'element-plus/es/components/table/index.mjs'
import { ElAutoResizer, ElTableV2 } from 'element-plus/es/components/table-v2/index.mjs'
import { ElTabPane, ElTabs } from 'element-plus/es/components/tabs/index.mjs'
import { ElTag } from 'element-plus/es/components/tag/index.mjs'
import { ElText } from 'element-plus/es/components/text/index.mjs'
import { ElTimePicker } from 'element-plus/es/components/time-picker/index.mjs'
import { ElTimeSelect } from 'element-plus/es/components/time-select/index.mjs'
import { ElTimeline, ElTimelineItem } from 'element-plus/es/components/timeline/index.mjs'
import { ElTooltip } from 'element-plus/es/components/tooltip/index.mjs'
import { ElTour, ElTourStep } from 'element-plus/es/components/tour/index.mjs'
import { ElTransfer } from 'element-plus/es/components/transfer/index.mjs'
import { ElTree } from 'element-plus/es/components/tree/index.mjs'
import { ElTreeSelect } from 'element-plus/es/components/tree-select/index.mjs'
import { ElTreeV2 } from 'element-plus/es/components/tree-v2/index.mjs'
import { ElUpload } from 'element-plus/es/components/upload/index.mjs'
import { ElWatermark } from 'element-plus/es/components/watermark/index.mjs'
import { createNavTabs, createThemePlugin, themeComponent } from '@veyra-ui/core/vue'
import {
  enhanceSoftReliefButton,
  enhanceSoftReliefCard,
  enhanceSoftReliefInput,
  enhanceSoftReliefSegmented,
} from './enhancers.js'

export interface SoftReliefInputExtraProps {
  /**
   * Controls Soft Relief's caret-tracking focus glow halo on VInput.
   * Defaults to `true`. Setting `false` disables only the caret-tracking
   * glow canvas while preserving input behavior and standard focus feedback.
   */
  caretGlow?: boolean
}

export type SoftReliefInputComponent = typeof ElInput & {
  new (): { $props: SoftReliefInputExtraProps }
}

export const VAffix: typeof ElAffix = /*#__PURE__*/ themeComponent(ElAffix, 'VAffix')
export const VAlert: typeof ElAlert = /*#__PURE__*/ themeComponent(ElAlert, 'VAlert')
export const VAnchor: typeof ElAnchor = /*#__PURE__*/ themeComponent(ElAnchor, 'VAnchor')
export const VAnchorLink: typeof ElAnchorLink = /*#__PURE__*/ themeComponent(ElAnchorLink, 'VAnchorLink')
export const VAside: typeof ElAside = /*#__PURE__*/ themeComponent(ElAside, 'VAside')
export const VAutoResizer: typeof ElAutoResizer = /*#__PURE__*/ themeComponent(ElAutoResizer, 'VAutoResizer')
export const VAutocomplete: typeof ElAutocomplete = /*#__PURE__*/ themeComponent(ElAutocomplete, 'VAutocomplete')
export const VAvatar: typeof ElAvatar = /*#__PURE__*/ themeComponent(ElAvatar, 'VAvatar')
export const VAvatarGroup: typeof ElAvatarGroup = /*#__PURE__*/ themeComponent(ElAvatarGroup, 'VAvatarGroup')
export const VBacktop: typeof ElBacktop = /*#__PURE__*/ themeComponent(ElBacktop, 'VBacktop')
export const VBadge: typeof ElBadge = /*#__PURE__*/ themeComponent(ElBadge, 'VBadge')
export const VBreadcrumb: typeof ElBreadcrumb = /*#__PURE__*/ themeComponent(ElBreadcrumb, 'VBreadcrumb')
export const VBreadcrumbItem: typeof ElBreadcrumbItem = /*#__PURE__*/ themeComponent(ElBreadcrumbItem, 'VBreadcrumbItem')
export const VButton: typeof ElButton = /*#__PURE__*/ themeComponent(ElButton, 'VButton', enhanceSoftReliefButton)
export const VButtonGroup: typeof ElButtonGroup = /*#__PURE__*/ themeComponent(ElButtonGroup, 'VButtonGroup')
export const VCalendar: typeof ElCalendar = /*#__PURE__*/ themeComponent(ElCalendar, 'VCalendar')
export const VCard: typeof ElCard = /*#__PURE__*/ themeComponent(ElCard, 'VCard', enhanceSoftReliefCard)
export const VCarousel: typeof ElCarousel = /*#__PURE__*/ themeComponent(ElCarousel, 'VCarousel')
export const VCarouselItem: typeof ElCarouselItem = /*#__PURE__*/ themeComponent(ElCarouselItem, 'VCarouselItem')
export const VCascader: typeof ElCascader = /*#__PURE__*/ themeComponent(ElCascader, 'VCascader')
export const VCascaderPanel: typeof ElCascaderPanel = /*#__PURE__*/ themeComponent(ElCascaderPanel, 'VCascaderPanel')
export const VCheckTag: typeof ElCheckTag = /*#__PURE__*/ themeComponent(ElCheckTag, 'VCheckTag')
export const VCheckbox: typeof ElCheckbox = /*#__PURE__*/ themeComponent(ElCheckbox, 'VCheckbox')
export const VCheckboxButton: typeof ElCheckboxButton = /*#__PURE__*/ themeComponent(ElCheckboxButton, 'VCheckboxButton')
export const VCheckboxGroup: typeof ElCheckboxGroup = /*#__PURE__*/ themeComponent(ElCheckboxGroup, 'VCheckboxGroup')
export const VCol: typeof ElCol = /*#__PURE__*/ themeComponent(ElCol, 'VCol')
export const VCollapse: typeof ElCollapse = /*#__PURE__*/ themeComponent(ElCollapse, 'VCollapse')
export const VCollapseItem: typeof ElCollapseItem = /*#__PURE__*/ themeComponent(ElCollapseItem, 'VCollapseItem')
export const VCollapseTransition: typeof ElCollapseTransition = /*#__PURE__*/ themeComponent(ElCollapseTransition, 'VCollapseTransition')
export const VColorPicker: typeof ElColorPicker = /*#__PURE__*/ themeComponent(ElColorPicker, 'VColorPicker')
export const VColorPickerPanel: typeof ElColorPickerPanel = /*#__PURE__*/ themeComponent(ElColorPickerPanel, 'VColorPickerPanel')
export const VConfigProvider: typeof ElConfigProvider = /*#__PURE__*/ themeComponent(ElConfigProvider, 'VConfigProvider')
export const VContainer: typeof ElContainer = /*#__PURE__*/ themeComponent(ElContainer, 'VContainer')
export const VCountdown: typeof ElCountdown = /*#__PURE__*/ themeComponent(ElCountdown, 'VCountdown')
export const VDatePicker: typeof ElDatePicker = /*#__PURE__*/ themeComponent(ElDatePicker, 'VDatePicker')
export const VDatePickerPanel: typeof ElDatePickerPanel = /*#__PURE__*/ themeComponent(ElDatePickerPanel, 'VDatePickerPanel')
export const VDescriptions: typeof ElDescriptions = /*#__PURE__*/ themeComponent(ElDescriptions, 'VDescriptions')
export const VDescriptionsItem: typeof ElDescriptionsItem = /*#__PURE__*/ themeComponent(ElDescriptionsItem, 'VDescriptionsItem')
export const VDialog: typeof ElDialog = /*#__PURE__*/ themeComponent(ElDialog, 'VDialog')
export const VDivider: typeof ElDivider = /*#__PURE__*/ themeComponent(ElDivider, 'VDivider')
export const VDrawer: typeof ElDrawer = /*#__PURE__*/ themeComponent(ElDrawer, 'VDrawer')
export const VDropdown: typeof ElDropdown = /*#__PURE__*/ themeComponent(ElDropdown, 'VDropdown')
export const VDropdownItem: typeof ElDropdownItem = /*#__PURE__*/ themeComponent(ElDropdownItem, 'VDropdownItem')
export const VDropdownMenu: typeof ElDropdownMenu = /*#__PURE__*/ themeComponent(ElDropdownMenu, 'VDropdownMenu')
export const VEmpty: typeof ElEmpty = /*#__PURE__*/ themeComponent(ElEmpty, 'VEmpty')
export const VFooter: typeof ElFooter = /*#__PURE__*/ themeComponent(ElFooter, 'VFooter')
export const VForm: typeof ElForm = /*#__PURE__*/ themeComponent(ElForm, 'VForm')
export const VFormItem: typeof ElFormItem = /*#__PURE__*/ themeComponent(ElFormItem, 'VFormItem')
export const VHeader: typeof ElHeader = /*#__PURE__*/ themeComponent(ElHeader, 'VHeader')
export const VIcon: typeof ElIcon = /*#__PURE__*/ themeComponent(ElIcon, 'VIcon')
export const VImage: typeof ElImage = /*#__PURE__*/ themeComponent(ElImage, 'VImage')
export const VImageViewer: typeof ElImageViewer = /*#__PURE__*/ themeComponent(ElImageViewer, 'VImageViewer')
export const VInput: SoftReliefInputComponent = /*#__PURE__*/ themeComponent(
  ElInput,
  'VInput',
  enhanceSoftReliefInput,
) as SoftReliefInputComponent
export const VInputNumber: typeof ElInputNumber = /*#__PURE__*/ themeComponent(ElInputNumber, 'VInputNumber')
export const VInputOtp: typeof ElInputOtp = /*#__PURE__*/ themeComponent(ElInputOtp, 'VInputOtp')
export const VInputTag: typeof ElInputTag = /*#__PURE__*/ themeComponent(ElInputTag, 'VInputTag')
export const VLink: typeof ElLink = /*#__PURE__*/ themeComponent(ElLink, 'VLink')
export const VMain: typeof ElMain = /*#__PURE__*/ themeComponent(ElMain, 'VMain')
export const VMention: typeof ElMention = /*#__PURE__*/ themeComponent(ElMention, 'VMention')
export const VMenu: typeof ElMenu = /*#__PURE__*/ themeComponent(ElMenu, 'VMenu')
export const VMenuItem: typeof ElMenuItem = /*#__PURE__*/ themeComponent(ElMenuItem, 'VMenuItem')
export const VMenuItemGroup: typeof ElMenuItemGroup = /*#__PURE__*/ themeComponent(ElMenuItemGroup, 'VMenuItemGroup')
export const VOption: typeof ElOption = /*#__PURE__*/ themeComponent(ElOption, 'VOption')
export const VOptionGroup: typeof ElOptionGroup = /*#__PURE__*/ themeComponent(ElOptionGroup, 'VOptionGroup')
export const VOverlay: typeof ElOverlay = /*#__PURE__*/ themeComponent(ElOverlay, 'VOverlay')
export const VPageHeader: typeof ElPageHeader = /*#__PURE__*/ themeComponent(ElPageHeader, 'VPageHeader')
export const VPagination: typeof ElPagination = /*#__PURE__*/ themeComponent(ElPagination, 'VPagination')
export const VPopconfirm: typeof ElPopconfirm = /*#__PURE__*/ themeComponent(ElPopconfirm, 'VPopconfirm')
export const VPopover: typeof ElPopover = /*#__PURE__*/ themeComponent(ElPopover, 'VPopover')
export const VPopper: typeof ElPopper = /*#__PURE__*/ themeComponent(ElPopper, 'VPopper')
export const VPopperArrow: typeof ElPopperArrow = /*#__PURE__*/ themeComponent(ElPopperArrow, 'VPopperArrow')
export const VPopperContent: typeof ElPopperContent = /*#__PURE__*/ themeComponent(ElPopperContent, 'VPopperContent')
export const VPopperTrigger: typeof ElPopperTrigger = /*#__PURE__*/ themeComponent(ElPopperTrigger, 'VPopperTrigger')
export const VProgress: typeof ElProgress = /*#__PURE__*/ themeComponent(ElProgress, 'VProgress')
export const VRadio: typeof ElRadio = /*#__PURE__*/ themeComponent(ElRadio, 'VRadio')
export const VRadioButton: typeof ElRadioButton = /*#__PURE__*/ themeComponent(ElRadioButton, 'VRadioButton')
export const VRadioGroup: typeof ElRadioGroup = /*#__PURE__*/ themeComponent(ElRadioGroup, 'VRadioGroup')
export const VRate: typeof ElRate = /*#__PURE__*/ themeComponent(ElRate, 'VRate')
export const VResult: typeof ElResult = /*#__PURE__*/ themeComponent(ElResult, 'VResult')
export const VRow: typeof ElRow = /*#__PURE__*/ themeComponent(ElRow, 'VRow')
export const VScrollbar: typeof ElScrollbar = /*#__PURE__*/ themeComponent(ElScrollbar, 'VScrollbar')
export const VSegmented: typeof ElSegmented = /*#__PURE__*/ themeComponent(ElSegmented, 'VSegmented', enhanceSoftReliefSegmented)
export const VSelect: typeof ElSelect = /*#__PURE__*/ themeComponent(ElSelect, 'VSelect')
export const VSelectV2: typeof ElSelectV2 = /*#__PURE__*/ themeComponent(ElSelectV2, 'VSelectV2')
export const VSkeleton: typeof ElSkeleton = /*#__PURE__*/ themeComponent(ElSkeleton, 'VSkeleton')
export const VSkeletonItem: typeof ElSkeletonItem = /*#__PURE__*/ themeComponent(ElSkeletonItem, 'VSkeletonItem')
export const VSlider: typeof ElSlider = /*#__PURE__*/ themeComponent(ElSlider, 'VSlider')
export const VSpace: typeof ElSpace = /*#__PURE__*/ themeComponent(ElSpace, 'VSpace')
export const VSplitter: typeof ElSplitter = /*#__PURE__*/ themeComponent(ElSplitter, 'VSplitter')
export const VSplitterPanel: typeof ElSplitterPanel = /*#__PURE__*/ themeComponent(ElSplitterPanel, 'VSplitterPanel')
export const VStatistic: typeof ElStatistic = /*#__PURE__*/ themeComponent(ElStatistic, 'VStatistic')
export const VStep: typeof ElStep = /*#__PURE__*/ themeComponent(ElStep, 'VStep')
export const VSteps: typeof ElSteps = /*#__PURE__*/ themeComponent(ElSteps, 'VSteps')
export const VSubMenu: typeof ElSubMenu = /*#__PURE__*/ themeComponent(ElSubMenu, 'VSubMenu')
export const VSwitch: typeof ElSwitch = /*#__PURE__*/ themeComponent(ElSwitch, 'VSwitch')
export const VTabPane: typeof ElTabPane = /*#__PURE__*/ themeComponent(ElTabPane, 'VTabPane')
export const VTable: typeof ElTable = /*#__PURE__*/ themeComponent(ElTable, 'VTable')
export const VTableColumn: typeof ElTableColumn = /*#__PURE__*/ themeComponent(ElTableColumn, 'VTableColumn')
export const VTableV2: typeof ElTableV2 = /*#__PURE__*/ themeComponent(ElTableV2, 'VTableV2')
export const VTabs: typeof ElTabs = /*#__PURE__*/ themeComponent(ElTabs, 'VTabs')
export const VTag: typeof ElTag = /*#__PURE__*/ themeComponent(ElTag, 'VTag')
export const VText: typeof ElText = /*#__PURE__*/ themeComponent(ElText, 'VText')
export const VTimePicker: typeof ElTimePicker = /*#__PURE__*/ themeComponent(ElTimePicker, 'VTimePicker')
export const VTimeSelect: typeof ElTimeSelect = /*#__PURE__*/ themeComponent(ElTimeSelect, 'VTimeSelect')
export const VTimeline: typeof ElTimeline = /*#__PURE__*/ themeComponent(ElTimeline, 'VTimeline')
export const VTimelineItem: typeof ElTimelineItem = /*#__PURE__*/ themeComponent(ElTimelineItem, 'VTimelineItem')
export const VTooltip: typeof ElTooltip = /*#__PURE__*/ themeComponent(ElTooltip, 'VTooltip')
export const VTour: typeof ElTour = /*#__PURE__*/ themeComponent(ElTour, 'VTour')
export const VTourStep: typeof ElTourStep = /*#__PURE__*/ themeComponent(ElTourStep, 'VTourStep')
export const VTransfer: typeof ElTransfer = /*#__PURE__*/ themeComponent(ElTransfer, 'VTransfer')
export const VTree: typeof ElTree = /*#__PURE__*/ themeComponent(ElTree, 'VTree')
export const VTreeSelect: typeof ElTreeSelect = /*#__PURE__*/ themeComponent(ElTreeSelect, 'VTreeSelect')
export const VTreeV2: typeof ElTreeV2 = /*#__PURE__*/ themeComponent(ElTreeV2, 'VTreeV2')
export const VUpload: typeof ElUpload = /*#__PURE__*/ themeComponent(ElUpload, 'VUpload')
export const VWatermark: typeof ElWatermark = /*#__PURE__*/ themeComponent(ElWatermark, 'VWatermark')

export {
  ElInfiniteScroll as VInfiniteScroll,
  ElLoading as VLoading,
  ElLoadingDirective as VLoadingDirective,
  ElLoadingService as VLoadingService,
  ElMessage as VMessage,
  ElMessageBox as VMessageBox,
  ElNotification as VNotification,
  ElPopoverDirective as VPopoverDirective,
}

export { attachSoftReliefCaretField } from './lumen-caret.js'

export type { NavTabItem } from '@veyra-ui/core/vue'
export const VNavTabs = /*#__PURE__*/ createNavTabs('soft-relief')
export const VCommandPalette = /*#__PURE__*/ createCommandPalette(VInput, VIcon)

const plugin = /*#__PURE__*/ createThemePlugin(
  {
    VCommandPalette,
    VNavTabs,
    VAffix,
    VAlert,
    VAnchor,
    VAnchorLink,
    VAside,
    VAutoResizer,
    VAutocomplete,
    VAvatar,
    VAvatarGroup,
    VBacktop,
    VBadge,
    VBreadcrumb,
    VBreadcrumbItem,
    VButton,
    VButtonGroup,
    VCalendar,
    VCard,
    VCarousel,
    VCarouselItem,
    VCascader,
    VCascaderPanel,
    VCheckTag,
    VCheckbox,
    VCheckboxButton,
    VCheckboxGroup,
    VCol,
    VCollapse,
    VCollapseItem,
    VCollapseTransition,
    VColorPicker,
    VColorPickerPanel,
    VConfigProvider,
    VContainer,
    VCountdown,
    VDatePicker,
    VDatePickerPanel,
    VDescriptions,
    VDescriptionsItem,
    VDialog,
    VDivider,
    VDrawer,
    VDropdown,
    VDropdownItem,
    VDropdownMenu,
    VEmpty,
    VFooter,
    VForm,
    VFormItem,
    VHeader,
    VIcon,
    VImage,
    VImageViewer,
    VInput,
    VInputNumber,
    VInputOtp,
    VInputTag,
    VLink,
    VMain,
    VMention,
    VMenu,
    VMenuItem,
    VMenuItemGroup,
    VOption,
    VOptionGroup,
    VOverlay,
    VPageHeader,
    VPagination,
    VPopconfirm,
    VPopover,
    VPopper,
    VPopperArrow,
    VPopperContent,
    VPopperTrigger,
    VProgress,
    VRadio,
    VRadioButton,
    VRadioGroup,
    VRate,
    VResult,
    VRow,
    VScrollbar,
    VSegmented,
    VSelect,
    VSelectV2,
    VSkeleton,
    VSkeletonItem,
    VSlider,
    VSpace,
    VSplitter,
    VSplitterPanel,
    VStatistic,
    VStep,
    VSteps,
    VSubMenu,
    VSwitch,
    VTabPane,
    VTable,
    VTableColumn,
    VTableV2,
    VTabs,
    VTag,
    VText,
    VTimePicker,
    VTimeSelect,
    VTimeline,
    VTimelineItem,
    VTooltip,
    VTour,
    VTourStep,
    VTransfer,
    VTree,
    VTreeSelect,
    VTreeV2,
    VUpload,
    VWatermark,
  },
  {
    loading: ElLoadingDirective,
    'infinite-scroll': ElInfiniteScroll,
    popover: ElPopoverDirective,
  },
)

export default plugin
