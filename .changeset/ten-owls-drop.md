---
'@westpac/ui': minor
---

Add an optional `renderTriggerContent` callback to MultiSelect for custom selected-value content and display ordering without replacing the trigger button or changing the dropdown option order. Preserve default rendering when omitted, the empty-selection placeholder, and existing tooltip and screen-reader text.

Refresh selected labels when option data changes or loads later, while retaining cached labels for selections hidden by filtering.
