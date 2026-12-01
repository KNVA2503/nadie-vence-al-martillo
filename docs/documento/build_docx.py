# -*- coding: utf-8 -*-
import re, glob, os
from docx import Document
from docx.shared import Pt, Cm, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_COLOR_INDEX
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.section import WD_SECTION
from docx.enum.style import WD_STYLE_TYPE
from docx.oxml.ns import qn
from docx.oxml import OxmlElement, parse_xml
from docx.opc.constants import RELATIONSHIP_TYPE as RT
from PIL import Image
from lxml import etree

BASE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(BASE, "Documento_Tecnico_Nadie_Vence_al_Martillo.docx")
XSL = r"C:\Program Files\Microsoft Office\root\Office16\MML2OMML.XSL"
try:
    import latex2mathml.converter as l2m
    xslt = etree.XSLT(etree.parse(XSL)) if os.path.exists(XSL) else None
except Exception:
    l2m = None
    xslt = None

doc = Document()
FONT = "Calibri"


def setfont(obj, name=FONT):
    obj.font.name = name
    el = obj.element
    rpr = el.get_or_add_rPr()
    rf = rpr.find(qn("w:rFonts"))
    if rf is None:
        rf = OxmlElement("w:rFonts")
        rpr.insert(0, rf)
    for a in ("w:ascii", "w:hAnsi", "w:cs", "w:eastAsia"):
        rf.set(qn(a), name)
    for a in ("w:asciiTheme", "w:hAnsiTheme", "w:cstheme", "w:eastAsiaTheme"):
        if rf.get(qn(a)) is not None:
            del rf.attrib[qn(a)]


sec = doc.sections[0]
sec.page_width, sec.page_height = Cm(21.59), Cm(27.94)
for m in ("left_margin", "right_margin", "top_margin", "bottom_margin"):
    setattr(sec, m, Cm(2.5))

st = doc.styles
n = st["Normal"]
setfont(n)
n.font.size = Pt(12)
pf = n.paragraph_format
pf.line_spacing = 1.5
pf.space_after = Pt(6)
pf.space_before = Pt(0)
pf.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
for name, size, before, after, pb in (("Heading 1", 16, 0, 12, True), ("Heading 2", 14, 12, 6, False), ("Heading 3", 12, 10, 4, False)):
    s = st[name]
    setfont(s)
    s.font.size = Pt(size)
    s.font.bold = True
    s.font.italic = False
    s.font.color.rgb = RGBColor(0, 0, 0)
    s.paragraph_format.space_before = Pt(before)
    s.paragraph_format.space_after = Pt(after)
    s.paragraph_format.line_spacing = 1.15
    s.paragraph_format.keep_with_next = True
    s.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.LEFT
    s.paragraph_format.page_break_before = pb
cap = st["Caption"]
setfont(cap)
cap.font.size = Pt(10)
cap.font.bold = True
cap.font.italic = False
cap.font.color.rgb = RGBColor(0, 0, 0)
cap.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.CENTER
cap.paragraph_format.line_spacing = 1.0
cap.paragraph_format.space_before = Pt(4)
cap.paragraph_format.space_after = Pt(10)


def newstyle(name, base="Normal"):
    s = st.add_style(name, WD_STYLE_TYPE.PARAGRAPH)
    s.base_style = st[base]
    return s


it = newstyle("Titulo Indice")
setfont(it)
it.font.size = Pt(16)
it.font.bold = True
it.paragraph_format.page_break_before = True
it.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.LEFT
it.paragraph_format.space_after = Pt(12)
code = newstyle("Codigo")
setfont(code, "Consolas")
code.font.size = Pt(9)
code.paragraph_format.line_spacing = 1.0
code.paragraph_format.space_after = Pt(0)
code.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.LEFT
ref = newstyle("Referencia")
ref.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.LEFT
ref.paragraph_format.left_indent = Cm(1.0)
ref.paragraph_format.first_line_indent = Cm(-1.0)
ref.paragraph_format.line_spacing = 1.15
for tn in ("TOC 1", "TOC 2", "TOC 3", "Table of Figures"):
    try:
        s = st[tn]
    except KeyError:
        s = st.add_style(tn, WD_STYLE_TYPE.PARAGRAPH)
        s.base_style = st["Normal"]
    s.paragraph_format.alignment = WD_ALIGN_PARAGRAPH.LEFT
    s.paragraph_format.line_spacing = 1.15
    s.paragraph_format.space_after = Pt(3)
st["TOC 2"].paragraph_format.left_indent = Cm(0.6)
st["TOC 3"].paragraph_format.left_indent = Cm(1.2)
st["List Bullet"].paragraph_format.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
st["List Bullet"].paragraph_format.space_after = Pt(3)


def shade(el_pr, fill):
    sh = OxmlElement("w:shd")
    sh.set(qn("w:val"), "clear")
    sh.set(qn("w:color"), "auto")
    sh.set(qn("w:fill"), fill)
    el_pr.append(sh)


def add_hyperlink(p, url, text):
    rid = doc.part.relate_to(url, RT.HYPERLINK, is_external=True)
    h = OxmlElement("w:hyperlink")
    h.set(qn("r:id"), rid)
    r = OxmlElement("w:r")
    rpr = OxmlElement("w:rPr")
    c = OxmlElement("w:color")
    c.set(qn("w:val"), "0563C1")
    rpr.append(c)
    u = OxmlElement("w:u")
    u.set(qn("w:val"), "single")
    rpr.append(u)
    r.append(rpr)
    t = OxmlElement("w:t")
    t.text = text
    t.set(qn("xml:space"), "preserve")
    r.append(t)
    h.append(r)
    p._p.append(h)


TOK = re.compile(r"(\*\*.+?\*\*(?!\*)|`[^`]+`|\[COMPLETAR[^\]]*\]|\[[^\]]+\]\([^)]+\)|(?<![\*\w])\*[^\*\s][^\*]*?\*(?![\*\w]))")


def inline(p, text, bold=False, italic=False, hl=False, size=None):
    pos = 0

    def run(t, **kw):
        r = p.add_run(t)
        r.bold = (kw.get("bold", bold)) or None
        r.italic = (kw.get("italic", italic)) or None
        if kw.get("code"):
            setfont(r, "Consolas")
            r.font.size = Pt((size or 12) - 1)
        elif size:
            r.font.size = Pt(size)
        if kw.get("hl", hl):
            r.font.highlight_color = WD_COLOR_INDEX.YELLOW
        return r

    for m in TOK.finditer(text):
        if m.start() > pos:
            run(text[pos:m.start()])
        tk = m.group(0)
        if tk.startswith("**"):
            inline(p, tk[2:-2], True, italic, hl, size)
        elif tk.startswith("`"):
            run(tk[1:-1], code=True)
        elif tk.startswith("[COMPLETAR"):
            run(tk, hl=True)
        elif tk.startswith("["):
            mm = re.match(r"\[([^\]]+)\]\(([^)]+)\)", tk)
            add_hyperlink(p, mm.group(2), mm.group(1))
        else:
            inline(p, tk[1:-1], bold, True, hl, size)
        pos = m.end()
    if pos < len(text):
        run(text[pos:])


def fld(p, instr, placeholder="1"):
    def mk(t):
        r = OxmlElement("w:r")
        fc = OxmlElement("w:fldChar")
        fc.set(qn("w:fldCharType"), t)
        r.append(fc)
        return r

    r0 = mk("begin")
    r1 = OxmlElement("w:r")
    it_ = OxmlElement("w:instrText")
    it_.set(qn("xml:space"), "preserve")
    it_.text = " %s " % instr
    r1.append(it_)
    r2 = mk("separate")
    r3 = OxmlElement("w:r")
    t = OxmlElement("w:t")
    t.text = placeholder
    r3.append(t)
    r4 = mk("end")
    for r in (r0, r1, r2, r3, r4):
        p._p.append(r)


def para(text="", style=None, **kw):
    p = doc.add_paragraph(style=style)
    if text:
        inline(p, text, **kw)
    return p


def caption(kind, text):
    p = doc.add_paragraph(style="Caption")
    p.add_run(kind + " ")
    fld(p, "SEQ %s \\* ARABIC" % kind, "1")
    p.add_run(". ")
    inline(p, text, size=10)
    return p


def add_figure(path, text):
    full = os.path.normpath(os.path.join(BASE, "capitulos", path))
    w, h = Image.open(full).size
    sc = min(16.0 / w, 11.0 / h)
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.keep_with_next = True
    p.paragraph_format.space_before = Pt(6)
    p.paragraph_format.space_after = Pt(0)
    p.paragraph_format.line_spacing = 1.0
    p.add_run().add_picture(full, width=Cm(w * sc))
    caption("Figura", text)


def set_borders(tbl, nil=False):
    b = OxmlElement("w:tblBorders")
    for e in ("top", "left", "bottom", "right", "insideH", "insideV"):
        x = OxmlElement("w:" + e)
        x.set(qn("w:val"), "nil" if nil else "single")
        if not nil:
            x.set(qn("w:sz"), "4")
            x.set(qn("w:space"), "0")
            x.set(qn("w:color"), "808080")
        b.append(x)
    tbl._tbl.tblPr.append(b)


def add_table(rows, aligns):
    nc = len(rows[0])
    t = doc.add_table(rows=len(rows), cols=nc)
    set_borders(t)
    t.alignment = WD_TABLE_ALIGNMENT.CENTER
    for i, row in enumerate(rows):
        for j in range(nc):
            c = t.cell(i, j)
            p = c.paragraphs[0]
            pp = p.paragraph_format
            pp.line_spacing = 1.0
            pp.space_after = Pt(2)
            pp.space_before = Pt(2)
            a = aligns[j] if j < len(aligns) else "l"
            p.alignment = {"l": WD_ALIGN_PARAGRAPH.LEFT, "r": WD_ALIGN_PARAGRAPH.RIGHT, "c": WD_ALIGN_PARAGRAPH.CENTER}[a]
            inline(p, row[j] if j < len(row) else "", bold=(i == 0), size=10)
            if i == 0:
                shade(c._tc.get_or_add_tcPr(), "D9E2F3")
    h = OxmlElement("w:tblHeader")
    h.set(qn("w:val"), "true")
    t.rows[0]._tr.get_or_add_trPr().append(h)
    for r in t.rows:
        r._tr.get_or_add_trPr().append(OxmlElement("w:cantSplit"))
    sp = doc.add_paragraph()
    sp.paragraph_format.space_after = Pt(6)
    sp.paragraph_format.line_spacing = 1.0


def add_code(lines):
    for k, ln in enumerate(lines):
        p = doc.add_paragraph(style="Codigo")
        shade(p._p.get_or_add_pPr(), "F2F2F2")
        if k == 0:
            p.paragraph_format.space_before = Pt(4)
        p.add_run(ln.replace("\t", "    ") if ln else " ")
    sp = doc.add_paragraph()
    sp.paragraph_format.space_after = Pt(4)
    sp.paragraph_format.line_spacing = 1.0


eqn = [0]


def add_equation(latex):
    eqn[0] += 1
    t = doc.add_table(rows=1, cols=2)
    set_borders(t, nil=True)
    t.autofit = False
    t.cell(0, 0).width = Cm(14.4)
    t.cell(0, 1).width = Cm(2.19)
    t.alignment = WD_TABLE_ALIGNMENT.CENTER
    p = t.cell(0, 0).paragraphs[0]
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.line_spacing = 1.0
    p.paragraph_format.space_before = Pt(4)
    p.paragraph_format.space_after = Pt(4)
    ok = False
    if l2m and xslt:
        try:
            om = xslt(etree.fromstring(l2m.convert(latex).encode("utf-8"))).getroot()
            p._p.append(parse_xml(etree.tostring(om)))
            ok = True
        except Exception as e:
            print("eq fallback:", latex, e)
    if not ok:
        r = p.add_run(latex)
        setfont(r, "Cambria Math")
    q = t.cell(0, 1).paragraphs[0]
    q.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    q.paragraph_format.line_spacing = 1.0
    q.paragraph_format.space_before = Pt(4)
    q.paragraph_format.space_after = Pt(4)
    q.add_run("(%d)" % eqn[0])
    for c in t.rows[0].cells:
        c.vertical_alignment = 1
    sp = doc.add_paragraph()
    sp.paragraph_format.space_after = Pt(2)
    sp.paragraph_format.line_spacing = 1.0


def render_md(lines, ref_mode=False):
    i = 0
    while i < len(lines):
        s = lines[i].strip()
        if not s:
            i += 1
            continue
        if s.startswith("```"):
            i += 1
            buf = []
            while i < len(lines) and not lines[i].strip().startswith("```"):
                buf.append(lines[i].rstrip())
                i += 1
            i += 1
            add_code(buf)
            continue
        if s.startswith("$$"):
            body = s[2:]
            if body.endswith("$$"):
                body = body[:-2]
            else:
                i += 1
                while i < len(lines) and "$$" not in lines[i]:
                    body += " " + lines[i].strip()
                    i += 1
                body += " " + lines[i].split("$$")[0]
            i += 1
            add_equation(body.strip())
            continue
        m = re.match(r"^(#{1,3}) (.*)", s)
        if m:
            doc.add_heading(m.group(2).strip(), level=len(m.group(1)))
            i += 1
            continue
        m = re.match(r"^!\[(.*)\]\((.*)\)\s*$", s)
        if m:
            add_figure(m.group(2), m.group(1))
            i += 1
            continue
        if s.startswith("Tabla:"):
            p = caption("Tabla", s[6:].strip())
            p.paragraph_format.keep_with_next = True
            p.paragraph_format.space_after = Pt(4)
            i += 1
            while i < len(lines) and not lines[i].strip():
                i += 1
            rows = []
            aligns = []
            while i < len(lines) and lines[i].strip().startswith("|"):
                cells = [c.strip().replace("\\|", "|") for c in re.split(r"(?<!\\)\|", lines[i].strip().strip("|"))]
                if all(re.match(r"^:?-+:?$", c) for c in cells):
                    aligns = ["c" if c.startswith(":") and c.endswith(":") else "r" if c.endswith(":") else "l" for c in cells]
                else:
                    rows.append(cells)
                i += 1
            add_table(rows, aligns)
            continue
        m = re.match(r"^[-*] (.*)", s)
        if m:
            para(m.group(1), style="List Bullet")
            i += 1
            continue
        m = re.match(r"^(\d+)[.)] (.*)", s)
        if m:
            p = para(m.group(1) + ".\t" + m.group(2))
            p.paragraph_format.left_indent = Cm(1.0)
            p.paragraph_format.first_line_indent = Cm(-0.6)
            p.paragraph_format.space_after = Pt(3)
            p.paragraph_format.tab_stops.add_tab_stop(Cm(1.0))
            i += 1
            continue
        buf = [s]
        i += 1
        while i < len(lines) and lines[i].strip() and not re.match(r"^(#|!\[|\||```|\$\$|[-*] |\d+[.)] |Tabla:)", lines[i].strip()):
            buf.append(lines[i].strip())
            i += 1
        text = " ".join(buf)
        if ref_mode and re.match(r"^\[\d+\]", text):
            para(text, style="Referencia")
        else:
            para(text)


def read(fn):
    return open(os.path.join(BASE, "capitulos", fn), encoding="utf-8").read().split("\n")


port = read("00_portada.md")
idx = [k for k, l in enumerate(port) if l.startswith("# ") and k > 0]
cover = [l for l in port[1:idx[0]] if l.strip()]
decl = port[idx[0]:]


def cp(text, size=12, bold=False, before=0, after=8):
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.line_spacing = 1.0
    p.paragraph_format.space_before = Pt(before)
    p.paragraph_format.space_after = Pt(after)
    inline(p, text, bold=bold, size=size)


cp(cover[0].replace("**", ""), 16, True, 0, 6)
cp(cover[1].replace("**", ""), 14, True, 0, 6)
for l in cover[2:]:
    if "Nadie Vence" in l and l.startswith("**"):
        cp("Documento técnico", 14, False, 60, 18)
        cp(l.replace("**", ""), 22, True, 0, 60)
    else:
        cp(l, 12, False, 0, 12)

ns = doc.add_section(WD_SECTION.NEW_PAGE)
ns.footer.is_linked_to_previous = False
fp = ns.footer.paragraphs[0]
fp.alignment = WD_ALIGN_PARAGRAPH.CENTER
fld(fp, "PAGE", "1")

render_md(decl)


def toc(title, instr, ph):
    doc.add_paragraph(title, style="Titulo Indice")
    p2 = doc.add_paragraph()
    p2.alignment = WD_ALIGN_PARAGRAPH.LEFT
    fld(p2, instr, ph)


toc("Índice general", 'TOC \\o "1-3" \\h \\z \\u', "Actualice los campos para generar el índice (F9).")
toc("Índice de figuras", 'TOC \\h \\z \\c "Figura"', "Actualice los campos para generar el índice de figuras.")
toc("Índice de tablas", 'TOC \\h \\z \\c "Tabla"', "Actualice los campos para generar el índice de tablas.")

for f in sorted(glob.glob(os.path.join(BASE, "capitulos", "*.md"))):
    b = os.path.basename(f)
    if b.startswith("00_"):
        continue
    render_md(read(b), ref_mode=b.startswith("15_"))

uf = OxmlElement("w:updateFields")
uf.set(qn("w:val"), "true")
doc.settings.element.append(uf)
doc.core_properties.title = "Nadie Vence al Martillo"
doc.save(OUT)
print("saved", OUT, "equations", eqn[0])
