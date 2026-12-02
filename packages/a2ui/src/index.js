import '@focsd-dev/components/focsd-button.js';
import '@focsd-dev/components/focsd-text-field.js';
import '@focsd-dev/components/focsd-textarea.js';
import '@focsd-dev/components/focsd-number-field.js';
import '@focsd-dev/components/focsd-password-field.js';
import { MessageProcessor } from '@a2ui/web_core';
import {
  AudioPlayerApi,
  basicCatalog,
  ButtonApi,
  createBasicCatalogFunctions,
  CardApi,
  CheckBoxApi,
  ChoicePickerApi,
  ColumnApi,
  DateTimeInputApi,
  DividerApi,
  IconApi,
  ImageApi,
  ListApi,
  ModalApi,
  RowApi,
  SliderApi,
  TabsApi,
  TextApi,
  TextFieldApi,
  VideoApi,
} from '@a2ui/web_core/catalogs/basic/v1';
import { FocsdA2uiButton } from './basic/button.js';
import { FocsdA2uiAudioPlayer, FocsdA2uiCard, FocsdA2uiDivider, FocsdA2uiIcon, FocsdA2uiImage, FocsdA2uiVideo } from './basic/display.js';
import {
  FocsdA2uiCheckBox,
  FocsdA2uiChoicePicker,
  FocsdA2uiDateTimeInput,
  FocsdA2uiModal,
  FocsdA2uiSlider,
  FocsdA2uiTabs,
} from './basic/interactive.js';
import { FocsdA2uiColumn, FocsdA2uiList, FocsdA2uiRow } from './basic/layout.js';
import { FocsdA2uiText } from './basic/text.js';
import { FocsdA2uiTextField } from './basic/text-field.js';

export {
  FocsdA2uiAudioPlayer,
  FocsdA2uiButton,
  FocsdA2uiCard,
  FocsdA2uiCheckBox,
  FocsdA2uiChoicePicker,
  FocsdA2uiColumn,
  FocsdA2uiDateTimeInput,
  FocsdA2uiDivider,
  FocsdA2uiIcon,
  FocsdA2uiImage,
  FocsdA2uiList,
  FocsdA2uiModal,
  FocsdA2uiRow,
  FocsdA2uiSlider,
  FocsdA2uiTabs,
  FocsdA2uiText,
  FocsdA2uiTextField,
  FocsdA2uiVideo,
};

export { registerA2uiIcons, A2UI_ICON_LIBRARY } from './lib/icons.js';

/**
 * A catalog entry for an adapter: the A2UI component API plus the element that renders it.
 * Same shape as web_core's `toWebComponentImplementation` (not exported in 0.16.1).
 */
const entry = (element, api) => ({ ...api, tagName: element.tagName, element });

/** The Focsd adapters, keyed by A2UI component name: all 18 basic components. */
export const FOCSD_BASIC_COMPONENTS = Object.freeze({
  Text: entry(FocsdA2uiText, TextApi),
  Image: entry(FocsdA2uiImage, ImageApi),
  Icon: entry(FocsdA2uiIcon, IconApi),
  Video: entry(FocsdA2uiVideo, VideoApi),
  AudioPlayer: entry(FocsdA2uiAudioPlayer, AudioPlayerApi),
  Row: entry(FocsdA2uiRow, RowApi),
  Column: entry(FocsdA2uiColumn, ColumnApi),
  List: entry(FocsdA2uiList, ListApi),
  Card: entry(FocsdA2uiCard, CardApi),
  Tabs: entry(FocsdA2uiTabs, TabsApi),
  Modal: entry(FocsdA2uiModal, ModalApi),
  Divider: entry(FocsdA2uiDivider, DividerApi),
  Button: entry(FocsdA2uiButton, ButtonApi),
  TextField: entry(FocsdA2uiTextField, TextFieldApi),
  CheckBox: entry(FocsdA2uiCheckBox, CheckBoxApi),
  ChoicePicker: entry(FocsdA2uiChoicePicker, ChoicePickerApi),
  Slider: entry(FocsdA2uiSlider, SliderApi),
  DateTimeInput: entry(FocsdA2uiDateTimeInput, DateTimeInputApi),
});

/**
 * A2UI's basic catalog (same id, functions and schemas), rendered entirely by Focsd. It replaces
 * the stock basic catalog: register one or the other, not both (they share an id).
 */
export const focsdBasicCatalog = basicCatalog.copyWith({
  components: [...basicCatalog.components.values()].map((stock) => FOCSD_BASIC_COMPONENTS[stock.name] ?? stock),
});

/**
 * A `MessageProcessor` wired to the Focsd catalogs.
 *
 * @param {(action: unknown) => void} [onAction] Receives each `action` for the agent.
 * @param {ConstructorParameters<typeof MessageProcessor>[2] & { locale?: string }} [options]
 *   `locale` sets the locale of `formatNumber`, `formatCurrency`, `formatDate` and `pluralize`
 *   (the browser's locale when left out); the rest is passed to `MessageProcessor`.
 */
export function createFocsdProcessor(onAction, options = {}) {
  const { locale, ...processorOptions } = options;
  const catalog = locale ? focsdBasicCatalog.copyWith({ functions: createBasicCatalogFunctions({ locale }) }) : focsdBasicCatalog;

  return new MessageProcessor([catalog], onAction, { version: '1.0', ...processorOptions });
}
