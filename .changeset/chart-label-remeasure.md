---
'@focsd-dev/charts': patch
---

`focsd-chart` measures its value labels again when they change size after a render, as when a web font swaps in late. In WebKit a label could stay a couple of pixels past the chart's left edge.
