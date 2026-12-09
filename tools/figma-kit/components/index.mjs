/**
 * The components the Figma kit draws, in page order. Each is plain data: a name, a description,
 * variant properties, and a layer tree per variant whose values are variable names from the plan.
 */
import { accordion, accordionItem } from './accordion.mjs';
import { activityFeed, activityItem } from './activity-feed.mjs';
import { attachmentTile } from './ai-attachment-tile.mjs';
import { chatMessage } from './ai-chat-message.mjs';
import { chatThread } from './ai-chat-thread.mjs';
import { composer } from './ai-composer.mjs';
import { fileChanges } from './ai-file-changes.mjs';
import { messageActions } from './ai-message-actions.mjs';
import { promptSuggestions } from './ai-prompt-suggestions.mjs';
import { reasoning } from './ai-reasoning.mjs';
import { sourceChip } from './ai-source-chip.mjs';
import { streamingText } from './ai-streaming-text.mjs';
import { toolCall } from './ai-tool-call.mjs';
import { alert } from './alert.mjs';
import { alertDialog } from './alert-dialog.mjs';
import { appShell } from './app-shell.mjs';
import { avatar } from './avatar.mjs';
import { avatarGroup } from './avatar-group.mjs';
import { badge } from './badge.mjs';
import { banner } from './banner.mjs';
import { bottomNav, bottomNavItem } from './bottom-nav.mjs';
import { bottomSheet } from './bottom-sheet.mjs';
import { breadcrumb } from './breadcrumb.mjs';
import { button } from './button.mjs';
import { buttonGroup } from './button-group.mjs';
import { calendar } from './calendar.mjs';
import { card } from './card.mjs';
import { carousel, carouselSlide } from './carousel.mjs';
import { chart } from './chart.mjs';
import { checkbox } from './checkbox.mjs';
import { checkboxGroup } from './checkbox-group.mjs';
import { code } from './code.mjs';
import { colorPicker } from './color-picker.mjs';
import { combobox } from './combobox.mjs';
import { command, commandItem } from './command.mjs';
import { contextMenu } from './context-menu.mjs';
import { copyButton } from './copy-button.mjs';
import { countdown } from './countdown.mjs';
import { currencyField } from './currency-field.mjs';
import { dataGrid } from './data-grid.mjs';
import { dateField } from './date-field.mjs';
import { datePicker } from './date-picker.mjs';
import { dateRangePicker } from './date-range-picker.mjs';
import { dateTimePicker } from './date-time-picker.mjs';
import { descriptionItem, descriptionList } from './description-list.mjs';
import { dialog } from './dialog.mjs';
import { disclosure } from './disclosure.mjs';
import { dock, dockItem } from './dock.mjs';
import { drawer } from './drawer.mjs';
import { editable } from './editable.mjs';
import { emptyState } from './empty-state.mjs';
import { errorSummary } from './error-summary.mjs';
import { field } from './field.mjs';
import { fieldset } from './fieldset.mjs';
import { fileUpload } from './file-upload.mjs';
import { floatingPanel } from './floating-panel.mjs';
import { footer, footerSection } from './footer.mjs';
import { gauge } from './gauge.mjs';
import { header } from './header.mjs';
import { hoverCard } from './hover-card.mjs';
import { icon } from './icon.mjs';
import { iconButton } from './icon-button.mjs';
import { image } from './image.mjs';
import { imageCompare } from './image-compare.mjs';
import { kbd } from './kbd.mjs';
import { lightbox } from './lightbox.mjs';
import { link } from './link.mjs';
import { list, listItem } from './list.mjs';
import { listbox, option, optionGroup } from './listbox.mjs';
import { loadingOverlay } from './loading-overlay.mjs';
import { menu, menuItem } from './menu.mjs';
import { menubar, menubarItem } from './menubar.mjs';
import { meter } from './meter.mjs';
import { multiSelect } from './multi-select.mjs';
import { navItem, navMenu } from './nav-menu.mjs';
import { notification } from './notification.mjs';
import { notificationCenter } from './notification-center.mjs';
import { numberField } from './number-field.mjs';
import { otpField } from './otp-field.mjs';
import { pagination } from './pagination.mjs';
import { passwordField } from './password-field.mjs';
import { phoneField } from './phone-field.mjs';
import { popover } from './popover.mjs';
import { progress } from './progress.mjs';
import { qrCode } from './qr-code.mjs';
import { radioGroup } from './radio-group.mjs';
import { rating } from './rating.mjs';
import { richText } from './rich-text.mjs';
import { searchField } from './search-field.mjs';
import { segment, segmentedControl } from './segmented-control.mjs';
import { select } from './select.mjs';
import { separator } from './separator.mjs';
import { sidebar, sidebarItem } from './sidebar.mjs';
import { signaturePad } from './signature-pad.mjs';
import { skeleton } from './skeleton.mjs';
import { skipLink } from './skip-link.mjs';
import { rangeSlider, slider } from './slider.mjs';
import { sparkline } from './sparkline.mjs';
import { spinner } from './spinner.mjs';
import { splitButton } from './split-button.mjs';
import { splitter } from './splitter.mjs';
import { stat } from './stat.mjs';
import { statusDot } from './status-dot.mjs';
import { step, stepper } from './stepper.mjs';
import { swatchPicker } from './swatch-picker.mjs';
import { switchControl } from './switch.mjs';
import { table } from './table.mjs';
import { tableOfContents } from './table-of-contents.mjs';
import { tab, tabs } from './tabs.mjs';
import { tag } from './tag.mjs';
import { tagInput } from './tag-input.mjs';
import { textField } from './text-field.mjs';
import { textarea } from './textarea.mjs';
import { themePicker } from './theme-picker.mjs';
import { themeToggle } from './theme-toggle.mjs';
import { timeField } from './time-field.mjs';
import { timeline, timelineItem } from './timeline.mjs';
import { toast } from './toast.mjs';
import { toggle } from './toggle.mjs';
import { toggleGroup } from './toggle-group.mjs';
import { toggletip } from './toggletip.mjs';
import { toolbar } from './toolbar.mjs';
import { tooltip } from './tooltip.mjs';
import { tour } from './tour.mjs';
import { tree, treeItem } from './tree.mjs';

// Order matters: a component that holds instances of another (Card holds Buttons) comes after it.
const GROUPS = {
  Actions: [button, iconButton, buttonGroup, splitButton, copyButton, toggle, toggleGroup, segment, segmentedControl, themeToggle, link],
  Forms: [
    textField,
    textarea,
    select,
    checkbox,
    radioGroup,
    switchControl,
    field,
    fieldset,
    numberField,
    passwordField,
    searchField,
    phoneField,
    currencyField,
    otpField,
    dateField,
    timeField,
    tagInput,
    richText,
  ],
  'Choice and pickers': [
    option,
    optionGroup,
    listbox,
    combobox,
    multiSelect,
    checkboxGroup,
    slider,
    rangeSlider,
    rating,
    fileUpload,
    colorPicker,
    swatchPicker,
    themePicker,
    editable,
    signaturePad,
  ],
  Display: [
    badge,
    tag,
    kbd,
    avatar,
    avatarGroup,
    card,
    separator,
    code,
    stat,
    image,
    qrCode,
    countdown,
    descriptionItem,
    descriptionList,
    listItem,
    list,
    timelineItem,
    timeline,
    activityItem,
    activityFeed,
    imageCompare,
    carouselSlide,
    carousel,
  ],
  Feedback: [
    alert,
    banner,
    notification,
    toast,
    progress,
    meter,
    spinner,
    skeleton,
    statusDot,
    errorSummary,
    emptyState,
    loadingOverlay,
    tooltip,
    toggletip,
  ],
  Navigation: [
    tab,
    tabs,
    menuItem,
    menu,
    breadcrumb,
    pagination,
    navItem,
    navMenu,
    sidebarItem,
    sidebar,
    bottomNavItem,
    bottomNav,
    menubarItem,
    menubar,
    contextMenu,
    commandItem,
    command,
    step,
    stepper,
    tableOfContents,
    treeItem,
    tree,
    toolbar,
    skipLink,
  ],
  'Overlays and layout': [
    dialog,
    popover,
    hoverCard,
    drawer,
    bottomSheet,
    alertDialog,
    lightbox,
    tour,
    floatingPanel,
    notificationCenter,
    accordionItem,
    accordion,
    disclosure,
    splitter,
    header,
    footerSection,
    footer,
    appShell,
    dockItem,
    dock,
  ],
  'Data and dates': [table, calendar, datePicker, dateRangePicker, dateTimePicker, dataGrid],
  Charts: [chart, gauge, sparkline],
  'AI kit': [
    sourceChip,
    attachmentTile,
    promptSuggestions,
    messageActions,
    reasoning,
    toolCall,
    streamingText,
    fileChanges,
    composer,
    chatMessage,
    chatThread,
  ],
  Foundations: [icon],
};

/** Every component with its group: one column per group on the Components page. */
export const COMPONENTS = Object.entries(GROUPS).flatMap(([group, members]) => members.map((component) => ({ ...component, group })));

/**
 * Every variable name a layer tree uses, for checking against the plan.
 * @param {object} node
 * @returns {string[]}
 */
export function variablesUsed(node) {
  const values = [
    node.gap,
    node.padX,
    node.padY,
    ...Object.values(node.padding ?? {}),
    node.minHeight,
    node.minWidth,
    node.width,
    node.height,
    node.size,
    node.radius,
    node.fill,
    node.color,
    node.hatch,
    node.stroke?.color,
    node.stroke?.width,
    ...(node.rings ?? []).map((ring) => ring.color),
    ...Object.values(node.font ?? {}),
  ];

  // Plain numbers are pixels; only strings name variables.
  const own = values.filter((value) => String(value) === value);

  return [...own, ...(node.children ?? []).flatMap((child) => variablesUsed(child))];
}
