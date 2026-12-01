// Utilidades mínimas para dibujar diagramas SVG consistentes (fondo blanco, etiquetas en español).
export const FONT = "'Segoe UI', Arial, Helvetica, sans-serif";
export const C = {
  ink: '#1f2933', mute: '#5b6770', line: '#4a5560',
  blue: ['#e4eefb', '#2d5fa8'], teal: ['#e0f4f1', '#1f8a7d'], amber: ['#fff3d6', '#b9770e'],
  rose: ['#fde6ea', '#b3314f'], violet: ['#eee8fb', '#6a4fb3'], gray: ['#eef0f2', '#5b6770'], green: ['#e6f5e1', '#3f8a2e'],
};
export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export class Svg {
  constructor(w, h) {
    this.w = w; this.h = h; this.parts = []; this.back = [];
  }
  add(s) { this.parts.push(s); return this; }
  rect(x, y, w, h, { fill = '#fff', stroke = C.line, sw = 2, rx = 10, dash = null, op = 1 } = {}) {
    return this.add(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"${dash ? ` stroke-dasharray="${dash}"` : ''} opacity="${op}"/>`);
  }
  /** Texto en varias líneas: lines = string | string[]; anchor start|middle|end. */
  text(x, y, lines, { size = 20, weight = 400, anchor = 'start', fill = C.ink, lh = 1.25, italic = false } = {}) {
    const arr = Array.isArray(lines) ? lines : [lines];
    const tsp = arr.map((l, i) => `<tspan x="${x}" dy="${i === 0 ? 0 : size * lh}">${esc(l)}</tspan>`).join('');
    return this.add(`<text x="${x}" y="${y}" font-family="${FONT}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}"${italic ? ' font-style="italic"' : ''}>${tsp}</text>`);
  }
  /** Caja con título (y subtítulo opcional) centrados. */
  box(x, y, w, h, title, { sub = null, color = C.blue, size = 22, subSize = 16, dash = null, sw = 2.2, rx = 12, titleWeight = 700 } = {}) {
    this.rect(x, y, w, h, { fill: color[0], stroke: color[1], dash, sw, rx });
    const subs = sub ? (Array.isArray(sub) ? sub : [sub]) : [];
    const total = size + subs.length * subSize * 1.3;
    let ty = y + h / 2 - total / 2 + size * 0.82;
    this.text(x + w / 2, ty, title, { size, weight: titleWeight, anchor: 'middle', fill: C.ink });
    subs.forEach((s, i) => this.text(x + w / 2, ty + size * 0.35 + (i + 1) * subSize * 1.3, s, { size: subSize, anchor: 'middle', fill: C.mute }));
    return this;
  }
  /** Flecha por puntos [[x,y],...] con esquinas rectas; marcador al final. */
  arrow(pts, { color = C.line, sw = 2.2, dash = null, head = true, curve = false, marker = 'a', back = false } = {}) {
    let d;
    if (curve && pts.length === 3) d = `M${pts[0]} Q${pts[1]} ${pts[2]}`;
    else if (curve && pts.length === 4) d = `M${pts[0]} C${pts[1]} ${pts[2]} ${pts[3]}`;
    else d = 'M' + pts.map((p) => p.join(' ')).join(' L');
    const out = this.back_ = `<path d="${d}" fill="none" stroke="${color}" stroke-width="${sw}"${dash ? ` stroke-dasharray="${dash}"` : ''}${head ? ` marker-end="url(#${marker})"` : ''}/>`;
    (back ? this.back : this.parts).push(out);
    return this;
  }
  /** Etiqueta con fondo blanco semitransparente para que no se pierda sobre las líneas. */
  label(x, y, lines, { size = 16, anchor = 'middle', fill = C.ink, weight = 400, pad = 4, bg = '#ffffffee' } = {}) {
    const arr = Array.isArray(lines) ? lines : [lines];
    const w = Math.max(...arr.map((l) => l.length)) * size * 0.52 + pad * 2;
    const h = arr.length * size * 1.25 + pad * 2 - 2;
    const rx = anchor === 'middle' ? x - w / 2 : anchor === 'end' ? x - w : x;
    this.add(`<rect x="${rx}" y="${y - size * 0.95 - pad + 2}" width="${w}" height="${h}" rx="4" fill="${bg}"/>`);
    return this.text(x, y, arr, { size, anchor, fill, weight, lh: 1.25 });
  }
  render() {
    const defs = `<defs>
<marker id="a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="9" markerHeight="9" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="${C.line}"/></marker>
<marker id="r" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="9" markerHeight="9" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="#b3314f"/></marker>
<marker id="g" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="9" markerHeight="9" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="#8a949c"/></marker>
<marker id="o" viewBox="0 0 12 12" refX="11" refY="6" markerWidth="11" markerHeight="11" orient="auto-start-reverse"><path d="M1 1 L11 6 L1 11" fill="none" stroke="${C.line}" stroke-width="1.6"/></marker>
</defs>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${this.w}" height="${this.h}" viewBox="0 0 ${this.w} ${this.h}"><rect width="100%" height="100%" fill="#ffffff"/>${defs}${this.back.join('\n')}${this.parts.join('\n')}</svg>`;
  }
}
