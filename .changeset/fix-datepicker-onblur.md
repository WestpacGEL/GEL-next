---
'@westpac/ui': patch
---

Fix DatePicker onBlur overriding react-aria's focus-within handler so onBlur fires once when focus leaves the picker and onFocus and onFocusChange fire on every focus entry and exit.
