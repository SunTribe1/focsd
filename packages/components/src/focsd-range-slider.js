import { FocsdRangeSliderBase } from '@focsd-dev/primitives';
import { defineElement } from '@focsd-dev/primitives/internal';
import { FocsdSlider } from './focsd-slider.js';

/**
 * Range slider: two thumbs on one track for a lower and an upper value. It looks and behaves like
 * `focsd-slider` with `range`, and shares its styles and parts.
 */
export class FocsdRangeSlider extends FocsdRangeSliderBase {
  /** @override @type {import('lit').CSSResultGroup} */
  static styles = FocsdSlider.styles;
}

defineElement('focsd-range-slider', FocsdRangeSlider);
