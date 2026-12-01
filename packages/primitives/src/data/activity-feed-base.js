import { html } from 'lit';
import { FocsdElement } from '../internal/focsd-element.js';

/**
 * Activity feed: a named list of `focsd-activity-item` events, newest first by convention (the
 * order is the markup's).
 *
 * Pattern: a list (`role="list"` and `role="listitem"`), not the APG feed pattern. The feed pattern
 * (`role="feed"` of `role="article"`) is for a scrolling stream that loads more articles as the
 * reader moves through it, with its own Page Up / Page Down keys and `aria-busy` while loading. An
 * activity log is short, one line per event and read like any list; a list gives screen readers
 * the item count and list navigation without keys of its own. An app that streams an endless
 * history can still wrap its own feed around it.
 *
 * @slot - The `focsd-activity-item` elements.
 * @csspart list - The list element.
 */
export class FocsdActivityFeedBase extends FocsdElement {
  /** @override @type {import('lit').PropertyDeclarations} */
  static properties = {
    label: {},
  };

  constructor() {
    super();
    /** The list's accessible name. Defaults to "Activity". */
    this.label = '';
  }

  /** @override */
  updated() {
    this.setAttribute('role', 'list');
    this.setAttribute('aria-label', this.label || this.localize.term('activity'));
  }

  /** @override */
  render() {
    return html`<div part="list"><slot></slot></div>`;
  }
}
