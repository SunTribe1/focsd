import { css, html, nothing } from 'lit';
import { repeat } from 'lit/directives/repeat.js';
import { FocsdA2uiElement } from '../lib/base.js';

const JUSTIFY = {
  start: 'flex-start',
  center: 'center',
  end: 'flex-end',
  spaceBetween: 'space-between',
  spaceAround: 'space-around',
  spaceEvenly: 'space-evenly',
  stretch: 'stretch',
};

const ALIGN = { start: 'flex-start', center: 'center', end: 'flex-end', stretch: 'stretch' };

const childKey = (child) => (typeof child === 'object' && child ? `${child.basePath ?? ''}/${child.id}` : String(child));

/**
 * A2UI `Row` and `Column`. Focsd has no layout element for these, so the adapter host is the
 * flex box: zero padding (A2UI's leaf-margin rule), Focsd spacing tokens for the gap, and
 * logical alignment so right-to-left pages lay out correctly. It is a group only when labelled.
 */
class FocsdA2uiFlex extends FocsdA2uiElement {
  static styles = css`
    :host {
      display: flex;
      gap: var(--focsd-a2ui-gap, var(--focsd-space-3));
      inline-size: 100%;
      min-inline-size: 0;
    }
    /* Inside a Row, a Row or Column is one item along the line: as wide as its content (or its
       weight), not the full line, or every sibling would wrap onto a line of its own. */
    :host([in-row]) {
      inline-size: auto;
    }
  `;

  /** A container labels itself (role=group) rather than a child. */
  accessibilityTarget() {
    return null;
  }

  updated(changed) {
    super.updated(changed);
    const props = this.controller.props;
    this.style.justifyContent = JUSTIFY[props?.justify] ?? '';
    this.style.alignItems = ALIGN[props?.align] ?? '';
  }

  render() {
    const props = this.controller.props;

    if (!props) return nothing;
    const children = Array.isArray(props.children) ? props.children : [];

    return html`${repeat(children, childKey, (child) => this.renderNode(child))}`;
  }
}

export class FocsdA2uiRow extends FocsdA2uiFlex {
  static tagName = 'focsd-a2ui-row';
  // One line, as A2UI's own Row: items shrink and their text wraps; they never drop to a new line.
  static styles = [
    FocsdA2uiFlex.styles,
    css`
      :host {
        flex-direction: row;
        flex-wrap: nowrap;
      }
    `,
  ];
}

export class FocsdA2uiColumn extends FocsdA2uiFlex {
  static tagName = 'focsd-a2ui-column';
  static styles = [FocsdA2uiFlex.styles, css`:host { flex-direction: column; }`];
}

/**
 * A2UI `List`: a scrolling list container (`role=list`, each child a `listitem`). Vertical or
 * horizontal; a horizontal list scrolls inline and keeps its items from stretching.
 */
export class FocsdA2uiList extends FocsdA2uiElement {
  static tagName = 'focsd-a2ui-list';
  static styles = css`
    :host {
      display: block;
      inline-size: 100%;
      min-inline-size: 0;
    }
    :host .list {
      display: flex;
      flex-direction: column;
      gap: var(--focsd-a2ui-gap, var(--focsd-space-3));
      margin: 0;
      padding: 0;
    }
    :host([direction='horizontal']) .list {
      flex-direction: row;
      overflow-x: auto;
      overscroll-behavior-inline: contain;
      scroll-snap-type: inline proximity;
    }
    :host([direction='horizontal']) .item {
      flex: 0 0 auto;
      max-inline-size: 80%;
      scroll-snap-align: start;
    }
  `;

  accessibilityTarget() {
    return this.querySelector('.list');
  }

  updated(changed) {
    super.updated(changed);
    const props = this.controller.props;
    this.setAttribute('direction', props?.direction === 'horizontal' ? 'horizontal' : 'vertical');
    const list = this.querySelector('.list');

    if (list) list.style.alignItems = ALIGN[props?.align] ?? '';
  }

  render() {
    const props = this.controller.props;

    if (!props) return nothing;
    const children = Array.isArray(props.children) ? props.children : [];
    const horizontal = props.direction === 'horizontal';

    return html`<div class="list" role="list" tabindex=${horizontal ? '0' : nothing}>
      ${repeat(
        children.filter((child) => this.isChildResolved(child)),
        childKey,
        (child) => html`<div class="item" role="listitem">${this.renderNode(child)}</div>`,
      )}
    </div>`;
  }
}
