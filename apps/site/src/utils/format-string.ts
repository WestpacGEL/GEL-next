export function pascalToKebab(str: string) {
  // Insert a hyphen before each capital letter, then convert to lowercase
  return str.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase();
}

export function iconAnchorId(iconName: string) {
  const name = iconName.endsWith('Icon') ? iconName.slice(0, -4) : iconName;
  return `icon-${pascalToKebab(name)}`;
}
