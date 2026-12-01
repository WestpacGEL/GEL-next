## Avatar

**Import:** `import { Avatar, type AvatarProps } from '@westpac/ui/avatar';`

Circular avatar built from GEL Circle and PersonIcon. Supports an image, explicit initials or a generic person icon.

| Prop         | Type                                                 | Default    | Description                                                    |
| ------------ | ---------------------------------------------------- | ---------- | -------------------------------------------------------------- |
| `name`       | `string`                                             | Required   | Accessible name of the person or assistant                     |
| `src`        | `string`                                             | —          | Image URL; failed images fall back to initials or PersonIcon   |
| `initials`   | `string`                                             | —          | Short initials displayed when no image is available            |
| `size`       | `ResponsiveVariants<'small' \| 'medium' \| 'large'>` | `'medium'` | Avatar size                                                    |
| `decorative` | `boolean`                                            | `false`    | Hide from assistive technology when the name is already nearby |

Accepts span HTML attributes. `className` merges into the outer Circle. The avatar is not interactive; wrap it in an appropriately labelled GEL Button if it triggers an action.

```tsx
<Avatar name="Chat assistant" initials="CA" size={{ initial: 'small', md: 'medium' }} />

// Hide duplicate information when the sender is already visible.
<Avatar name="Chat assistant" decorative />
```

Use application-approved image sources. Images have empty alt text because the containing avatar carries the accessible name.
