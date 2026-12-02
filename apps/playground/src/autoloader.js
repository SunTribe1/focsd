// The autoloader page: no element module is imported here. @focsd-dev/components/autoloader.js defines each
// focsd-* element on demand (e2e/autoloader.spec.js).
import './base.js';
import { discover, preload } from '@focsd-dev/components/autoloader.js';

/** A host with a shadow root, which the autoloader does not watch: the spec calls `discover()` on it. */
class PgShadowHost extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' }).innerHTML = '<focsd-badge>New</focsd-badge>';
  }
}

customElements.define('pg-shadow-host', PgShadowHost);

window.__discover = discover;

window.__preload = preload;
