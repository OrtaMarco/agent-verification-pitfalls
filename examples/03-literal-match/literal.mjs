// --- 1. "Is this element present?" ------------------------------------------------------

// Naive: look for the class name anywhere in the rendered HTML.
// Fails because the artifact contains both the DEFINITION (a <style> rule) and the USE.
export function naiveHasClass(html, name) {
  return html.includes(name);
}

// Robust: only look at what is rendered -- class attributes of real tags -- after removing
// the inert regions (style, script, comments) that merely *mention* the name.
export function hasClass(html, name) {
  const rendered = html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<style\b[\s\S]*?<\/style>/gi, '')
    .replace(/<script\b[\s\S]*?<\/script>/gi, '');
  for (const m of rendered.matchAll(/(?<![\w-])class\s*=\s*("([^"]*)"|'([^']*)')/gi)) {
    const tokens = (m[2] ?? m[3]).split(/\s+/);
    if (tokens.includes(name)) return true; // token match: `data-x-skin` or `skin-night-2` do not count
  }
  return false;
}

// --- 2. "Is this passage literally in the source?" ---------------------------------------

// Naive: raw substring.
export function naiveQuoted(source, passage) {
  return source.includes(passage);
}

// Robust: compare normalized text. Links reduced to their text, URLs gone, typographic
// quotes and dashes folded, accents and punctuation set aside, whitespace collapsed.
export function normalize(text) {
  return text
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1') // [text](url) -> text
    .replace(/https?:\/\/\S+/g, ' ')
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[–—]/g, '-')
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function isQuoted(source, passage) {
  const p = normalize(passage);
  return p.length > 0 && normalize(source).includes(p);
}
