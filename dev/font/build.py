"""
สร้างไฟล์ฟอนต์ TH SarabunPSK ที่เว็บและไฟล์ PDF ใช้  (ต้องมี fonttools brotli และ pillow)
    pip install fonttools brotli pillow
    python3 dev/font/build.py

ได้  assets/fonts/thsarabunpsk-400.woff2, -700.woff2   ใช้ตอนพิมพ์จากเว็บ
     assets/fonts/THSarabunPSK-OFL.txt                 สัญญาอนุญาตของฟอนต์
     apps-script/PdfData.gs                            ฟอนต์และตราโรงเรียนสำหรับไฟล์ PDF ที่แนบไปกับอีเมล
ฟอนต์ใช้สัญญาอนุญาต SIL OFL 1.1 ดู assets/fonts/THSarabunPSK-OFL.txt
"""
import base64, io, os, zlib
from fontTools import subset
from fontTools.ttLib import TTFont

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '..', '..')
TEXT = list(range(0x20, 0x7F)) + [0xA0, 0xB7, 0xD7, 0x2013, 0x2014, 0x2018, 0x2019, 0x201C, 0x201D, 0x2022, 0x2026] + list(range(0xE01, 0xE3B)) + list(range(0xE3F, 0xE5C))
WEIGHT = {'Regular': 400, 'Bold': 700}


def source(w):
    return TTFont(os.path.join(HERE, 'THSarabunPSK-%s.ttf' % w))


def web(w):
    """แปลงเป็น WOFF2 ทั้งไฟล์โดยไม่ตัดอักษรออก เพราะการตัดทำให้กติกาเลื่อนสระและวรรณยุกต์ของต้นฉบับหาย (เบราว์เซอร์โหลดเฉพาะตอนสั่งพิมพ์)"""
    f = source(w); f.flavor = 'woff2'; p = os.path.join(ROOT, 'assets/fonts/thsarabunpsk-%d.woff2' % WEIGHT[w]); f.save(p); print(os.path.relpath(p, ROOT), os.path.getsize(p))


def licence():
    """ข้อความลิขสิทธิ์และสัญญาอนุญาตจากในตัวฟอนต์"""
    n = source('Regular')['name']; g = lambda i: n.getDebugName(i).replace('\r\n', '\n').replace('\r', '\n').strip()
    with open(os.path.join(ROOT, 'assets/fonts/THSarabunPSK-OFL.txt'), 'w', encoding='utf-8') as o:
        o.write(g(0) + '\n\n' + g(13) + '\n')


def a85(b):
    """ตัวอักษรล้วน (ASCII85) เพื่อให้ไฟล์ PDF ทั้งไฟล์เป็นข้อความ ประกอบใน Apps Script ได้เร็ว"""
    return base64.a85encode(b).decode().replace('\\', '\\\\').replace("'", "\\'")


def glyphs(f):
    """รายการอักษรที่ใส่ใน PDF: รหัสอักษร หรือ รหัสอักษร.แบบ (แบบ 1-3 คือรูปที่เลื่อนตำแหน่งแล้ว)"""
    cm = f.getBestCmap(); names = set(f.getGlyphOrder()); out = []
    for u in TEXT:
        if u in cm and u != 0xA0:
            out.append(('%x' % u, cm[u]))
    for u in range(0xE01, 0xE4F):
        for a in (1, 2, 3):
            n = 'uni%04X.alt%d' % (u, a)
            if n in names:
                out.append(('%x.%d' % (u, a), n))
    return out


def pdf_font(w, keys):
    f = source(w); o = subset.Options(); o.layout_features = []; o.hinting = False; o.notdef_outline = True; o.glyph_names = True
    o.drop_tables += ['GSUB', 'GPOS', 'GDEF', 'kern', 'DSIG', 'PCLT', 'gasp', 'feat', 'morx']
    s = subset.Subsetter(o); s.populate(glyphs=[n for _, n in keys]); s.subset(f)
    order = f.getGlyphOrder(); gid = {n: i for i, n in enumerate(order)}
    hm = f['hmtx'].metrics; head = f['head']; os2 = f['OS/2']; bbox = [head.xMin, head.yMin, head.xMax, head.yMax]
    widths = [hm[n][0] for n in order]
    for t in list(f.keys()):
        if t not in ('GlyphOrder', 'head', 'hhea', 'maxp', 'hmtx', 'loca', 'glyf'):
            del f[t]
    b = io.BytesIO(); f.save(b); raw = b.getvalue(); z = zlib.compress(raw, 9)
    return {'gid': [gid[n] for _, n in keys], 'w': widths, 'len': len(raw), 'z': a85(z), 'bbox': bbox, 'cap': getattr(os2, 'sCapHeight', 0) or 480}


def crest():
    from PIL import Image
    im = Image.open(os.path.join(ROOT, 'assets/img/crest.webp')).convert('RGBA'); w = 180; h = round(im.height * w / im.width); im = im.resize((w, h), Image.LANCZOS)
    bg = Image.new('RGB', im.size, (255, 255, 255)); bg.paste(im, mask=im.split()[3]); b = io.BytesIO(); bg.save(b, 'JPEG', quality=88, subsampling=0, optimize=True)
    return w, h, a85(b.getvalue())


def main():
    for w in WEIGHT:
        web(w)
    licence()
    k = glyphs(source('Regular')); assert k == glyphs(source('Bold')); R, B = pdf_font('Regular', k), pdf_font('Bold', k); assert R['gid'] == B['gid']
    w, h, jpg = crest(); lit = lambda F: "{ len: %d, bbox: %s, cap: %d, w: '%s',\n    z: '%s' }" % (F['len'], F['bbox'], F['cap'], ' '.join(map(str, F['w'])), F['z'])
    p = os.path.join(ROOT, 'apps-script/PdfData.gs')
    with open(p, 'w', encoding='utf-8') as o:
        o.write('/**\n * ฟอนต์ TH SarabunPSK และตราโรงเรียน สำหรับไฟล์ใบสมัคร PDF (Mail.gs เป็นผู้ใช้) ไฟล์นี้สร้างจาก dev/font/build.py ไม่ต้องแก้ด้วยมือ\n * Copyright (c) 2006-2016 Department of Intellectual Property and SIPA, created by Suppakit Chalermlarp. SIL Open Font License 1.1\n */\nvar PDF_DATA = {\n')
        o.write("  keys: '%s',\n  gid: '%s',\n  r: %s,\n  b: %s,\n" % (' '.join(a for a, _ in k), ' '.join(map(str, R['gid'])), lit(R), lit(B)))
        o.write("  crest: { w: %d, h: %d, jpg: '%s' }\n};\n" % (w, h, jpg))
    print(os.path.relpath(p, ROOT), os.path.getsize(p), 'glyphs', len(k))


main()
