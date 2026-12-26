import math from './mathml.json'

// Store only the typeset output, so CI and readers need no math runtime or CDN.
export function formulas(md) {
  const render = md.renderer.rules.fence
  const seen = new WeakMap()
  md.renderer.rules.fence = (tokens, i, options, env, self) => {
    const match = /^math ([a-z0-9-]+)$/.exec(tokens[i].info.trim())
    if (!match) {
      if (/^math(?:\s|$)/.test(tokens[i].info.trim())) throw new Error('Expected: math <slug>')
      return render(tokens, i, options, env, self)
    }
    const tex = tokens[i].content.trim()
    if (env.indexing) return ''
    if (!seen.has(tokens)) seen.set(tokens, new Set())
    const ids = seen.get(tokens)
    const id = 'eq-' + match[1]
    if (ids.has(id)) throw new Error('Duplicate formula: ' + id)
    ids.add(id)
    const result = Object.hasOwn(math, tex) ? math[tex] : null
    if (!result && process.env.NODE_ENV === 'production') throw new Error('Missing MathML: ' + id)
    return '<div class="equation" id="' + id + '"><div class="notation">' +
      (result || md.utils.escapeHtml(tex)) + '</div><a title="公式链接" href="#' + id +
      '" aria-label="公式 ' + ids.size + '">(' + ids.size + ')</a></div>'
  }
}
