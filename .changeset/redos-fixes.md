---
'@focsd-dev/primitives': patch
---

Security: remove two regular expressions that could take very long on crafted input (ReDoS). Parsing a CSS color number, and checking that a fetched icon file is an SVG document, now run in linear time.
