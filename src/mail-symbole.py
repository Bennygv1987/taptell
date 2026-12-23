#!/usr/bin/env python3
"""Status-Symbole für die Mails (assets/mail/st-*.png), gleiche Formen wie stIcon in src/app/12-leadscore.js.
Nur nötig, wenn sich Form oder Farbe ändert: python3 src/mail-symbole.py"""
import math, pathlib, struct, zlib
OUT = pathlib.Path(__file__).resolve().parent.parent/'assets/mail'
N, SS, DIM = 60, 5, 'a1a1aa'
FARBE = {'neu': '5b3df5', 'kontaktiert': '3b8df5', 'angebot': 'f59a3c', 'gewonnen': '14a874', 'verloren': '71717a'}
STRICH = {'gewonnen': [(5, 8.2, 7.1, 10.3), (7.1, 10.3, 11, 6.3)], 'verloren': [(5.8, 5.8, 10.2, 10.2), (10.2, 5.8, 5.8, 10.2)]}

def nah(x, y, a, b, c, d):
    t = max(0, min(1, ((x-a)*(c-a) + (y-b)*(d-b)) / ((c-a)**2 + (d-b)**2)))
    return math.hypot(x-a-t*(c-a), y-b-t*(d-b))

def punkt(id, x, y):
    """0 = leer, 1 = Statusfarbe, 2 = weiß"""
    if id == 'schloss': # Angebots-Mail: gefüllter Körper, Bügel als Strich
        kx, ky = max(0, abs(x-8)-3.5), max(0, abs(y-10.3)-2.2)
        return int(math.hypot(kx, ky) <= 1.3 or (y <= 7 and abs((math.hypot(x-8, y-5) if y < 5 else abs(x-8))-2.7) <= .75))
    dx, dy = x-8, y-8; r = math.hypot(dx, dy)
    if id in STRICH:
        return 0 if r > 7 else 2 if min(nah(x, y, *s) for s in STRICH[id]) <= .8 else 1
    if abs(r-6.25) <= .75:
        return 1 if id != 'neu' or (math.atan2(dy, dx) % math.tau) * 6.25 % 3.93 < 2.2 else 0
    return int(r <= 4 and dx >= 0 and (id == 'angebot' or id == 'kontaktiert' and dy <= 0))

def png(id, hexf):
    f = [int(hexf[i:i+2], 16) for i in (0, 2, 4)]; roh = b''
    for py in range(N):
        roh += b'\0'
        for px in range(N):
            z = [0, 0, 0]
            for i in range(SS*SS):
                z[punkt(id, (px+(i % SS+.5)/SS)*16/N, (py+(i//SS+.5)/SS)*16/N)] += 1
            n = z[1]+z[2]
            roh += bytes([round((c*z[1]+255*z[2])/n) for c in f]+[round(255*n/SS**2)]) if n else b'\0\0\0\0'
    teil = lambda t, b: struct.pack('>I', len(b)) + t + b + struct.pack('>I', zlib.crc32(t+b))
    return b'\x89PNG\r\n\x1a\n' + teil(b'IHDR', struct.pack('>IIBBBBB', N, N, 8, 6, 0, 0, 0)) + teil(b'IDAT', zlib.compress(roh, 9)) + teil(b'IEND', b'')

(OUT/'lock.png').write_bytes(png('schloss', '16161a'))
for id, farbe in FARBE.items():
    (OUT/f'st-{id}.png').write_bytes(png(id, DIM)); (OUT/f'st-{id}-an.png').write_bytes(png(id, farbe))
