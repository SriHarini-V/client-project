// Strict allow-list: only these bare tags survive. Every other "<" or ">" is removed or escaped,
// so scripts, links, styles and event handlers cannot get through.
const ALLOWED = ['p', 'div', 'br', 'b', 'strong', 'i', 'em', 'u', 'ul', 'ol', 'li'];
const escape = (text) => text.replace(/</g, '&lt;').replace(/>/g, '&gt;');

function clean(html) {
  const input = String(html || '').replace(/<(script|style)\b[\s\S]*?(<\/\1\s*>|$)/gi, '');
  // split() with a capture group puts the tags at the odd positions
  return input.split(/(<\/?[a-zA-Z][^<>]*>)/).map((part, i) => {
    if (i % 2 === 0) return escape(part);
    const [, slash, name] = part.match(/^<(\/?)([a-zA-Z0-9]+)/);
    const tag = name.toLowerCase();
    return ALLOWED.includes(tag) ? `<${slash}${tag}>` : '';
  }).join('').trim();
}

const hasText = (html) => html.replace(/<[^>]*>|&nbsp;/g, ' ').trim().length > 0;

module.exports = { clean, hasText };
