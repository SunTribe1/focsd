import { html, nothing } from 'lit';
import { FocsdElement } from '../internal/focsd-element.js';
import { iconSlotStyles, leadingIcon } from '../internal/icon-slot.js';

/** @typedef {import('../internal/types.js').Tone} Tone */

/**
 * Activity item: one event in a `focsd-activity-feed` (`role="listitem"`). It reads as a sentence:
 * the actor's name, then the slotted action and target ("commented on Invoice 1042"), then when it
 * happened. The actor's avatar is a `focsd-avatar` (decorative, since the name is in the text) and
 * the time is a `focsd-relative-time` (`format="auto"`), so both behave as they do on their own.
 * An optional icon marks the kind of event; it is decorative.
 *
 * @slot - The action and its target, such as `commented on <a href="…">Invoice 1042</a>`.
 * @slot icon - Any icon markup (an SVG, an icon component, an icon-font element) instead of `icon`.
 * @csspart media - The avatar and the icon.
 * @csspart avatar - The actor's `focsd-avatar`.
 * @csspart icon - The event's icon (decorative).
 * @csspart content - The text and the time.
 * @csspart text - The sentence: actor, action and target.
 * @csspart actor - The actor's name.
 * @csspart time - The `focsd-relative-time`.
 */
export class FocsdActivityItemBase extends FocsdElement {
  /** @override @type {import('lit').CSSResultGroup} */
  static styles = [FocsdElement.styles, iconSlotStyles];

  /** @override @type {import('lit').PropertyDeclarations} */
  static properties = {
    actor: {},
    avatar: {},
    datetime: {},
    icon: {},
    iconLibrary: { attribute: 'icon-library' },
    tone: { reflect: true },
  };

  constructor() {
    super();
    /** Who did it: a person's or a system's name, shown first and used for the avatar's initials. */
    this.actor = '';
    /** The actor's picture, as an image URL; without it the avatar shows initials. */
    this.avatar = '';
    /** When it happened, as an ISO 8601 date or date-time; shown as relative time. */
    this.datetime = '';
    /** An icon for the kind of event: a name from the default icon library (or `icon-library`). For any other icon kit, put it in `slot="icon"`. */
    this.icon = '';
    /** The registered icon library `icon` comes from; empty for the default. */
    this.iconLibrary = '';
    /** @type {Tone} The icon's tone. */
    this.tone = 'neutral';
  }

  /** @override */
  updated() {
    this.setAttribute('role', 'listitem');
  }

  /** @override */
  render() {
    return html`<div part="media">
        ${this.actor ? html`<focsd-avatar part="avatar" name=${this.actor} src=${this.avatar || nothing} size="s" decorative></focsd-avatar>` : nothing}
        ${leadingIcon(this)}
      </div>
      <div part="content">
        <p part="text">${this.actor ? html`<strong part="actor">${this.actor}</strong> ` : nothing}<slot></slot></p>
        ${this.datetime ? html`<focsd-relative-time part="time" datetime=${this.datetime} format="auto"></focsd-relative-time>` : nothing}
      </div>`;
  }
}
