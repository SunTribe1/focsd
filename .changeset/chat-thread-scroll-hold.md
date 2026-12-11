---
'@focsd-dev/ai': patch
---

`focsd-chat-thread` keeps the reader where they scrolled: a wheel or touch scroll up stops following at once, a late scroll event from an earlier auto-scroll no longer pulls the view back down (WebKit), and "Jump to latest" no longer scrolls a tall reply back to its top when it moves focus there.
