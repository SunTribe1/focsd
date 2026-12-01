---
'@focsd-dev/primitives': patch
---

Fix three edge cases found by property tests: currency fields no longer give the form value "NaN" for very small or very large amounts (`0.0000001`, `1e21`); byte sizes just under a unit boundary print in the next unit ("1 MB", not "1,000 kB"); and a phone number whose national part starts with "00" or the trunk prefix is shown with its dial code so it reads back as the same number.
