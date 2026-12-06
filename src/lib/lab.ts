/** The /lab/<name>/ route name for a mock component file: "ChatSwitch.astro" is "chat-switch". */
export function labName(file: string): string {
  const base = file.split('/').pop()!.replace(/\.astro$/, '');
  return base.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
}
