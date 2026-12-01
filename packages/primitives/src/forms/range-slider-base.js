import { FocsdSliderBase } from './slider-base.js';

/**
 * Range slider: two thumbs that set a lower and an upper value, following the WAI-ARIA APG
 * multi-thumb slider pattern. Each thumb is `role="slider"`, named "Minimum {label}" and
 * "Maximum {label}"; a thumb's `aria-valuemin` / `aria-valuemax` stop at the other thumb, so the
 * thumbs cannot cross. In a form it submits two entries under its `name` (low, then high), as a
 * `focsd-slider[range]` does, so `formData.getAll(name)` reads `[low, high]`.
 *
 * It is the range mode of `focsd-slider` as its own element: `range` is always on, and `value`,
 * `valueAsNumber`, `stepUp()` and `stepDown()` (single-thumb API) do not apply.
 *
 * @fires input - Fired on every user edit of either value.
 * @fires change - Fired when the user commits a change: per key press, or once at the end of a drag.
 */
export class FocsdRangeSliderBase extends FocsdSliderBase {
  constructor() {
    super();
    /** Always on: the range slider has two thumbs. */
    this.range = true;
  }

  /** @override */
  willUpdate() {
    // The attribute cannot turn the second thumb off: a range slider always has two.
    this.range = true;
    super.willUpdate();
  }
}
