#!/usr/bin/env python3
"""
Kontroll før publisering. Kjør ETTER `npm run build` og FØR git push:

    npm run build && python verktoy/kontroller.py && git push

Avslutter med feilkode 1 hvis noe er galt, så kommandoen over stopper.
Leser kildene i repoet og det bygde resultatet i dist/. Lanseringstesten
bygger en kopi i .lanseringstest/ (inne i prosjektet, så den finner
node_modules) og sletter den etterpå.

Kontrollerer:
  1. ingen metadata (EXIF/XMP) i bilder
  2. hver side: noindex i forhåndsvisning, ingen style-attributter eller
     inline-skript (blokkeres av CSP), bare kjente eksterne adresser
  3. alle interne lenker og ressurser finnes, og ?v=-hashene stemmer
  4. url() i CSS peker på filer som finnes
  5. CNAME, .nojekyll og robots.txt
  6. lanseringsbryteren: FORHANDSVISNING = false fjerner alle spor
"""

import hashlib
import re
import shutil
import subprocess
import sys
from pathlib import Path

from PIL import Image

ROT = Path(__file__).resolve().parent.parent
UT = ROT / "dist"
OFFENTLIG = ROT / "public"
BRYTER = ROT / "src" / "data" / "firma.mjs"
ASTRO = ROT / "node_modules" / "astro" / "bin" / "astro.mjs"
FORHANDSVISNING_DOMENE = "https://skbyggservice.ubicu.cloud"
PRODUKSJONSDOMENE = "https://skbyggservice.no"
KJENTE = (
    "https://schema.org",
    "https://www.facebook.com/SKbyggserviceas",
    "https://www.datatilsynet.no",
    "http://www.w3.org",
    "https://sgregister.dibk.no/enterprises/925496774",  # sentral godkjenning (DiBKs register)
    "https://dibk.no",                                  # utsteder av godkjenningen (JSON-LD)
    "https://ubicu.no",                                 # samarbeidspartner (søknader og tegninger)
)
feil = []


def f(melding):
    feil.append(melding)
    print("  FEIL:", melding)


def html_sider(rot):
    return sorted(rot.rglob("*.html"))


def main():
    if not (UT / "index.html").exists():
        sys.exit("Finner ikke dist/index.html – kjør `npm run build` først.")
    forhandsvisning = "export const FORHANDSVISNING = true;" in BRYTER.read_text(encoding="utf-8")
    domene = FORHANDSVISNING_DOMENE if forhandsvisning else PRODUKSJONSDOMENE

    print("1) Metadata i bilder")
    n = 0
    for fil in sorted(list((OFFENTLIG / "bilder").glob("*")) + list((OFFENTLIG / "merkevare").glob("*.jpg"))):
        if fil.suffix == ".mp4":
            continue
        with Image.open(fil) as im:
            n += 1
            if im.getexif() or any(k in im.info for k in ("exif", "xmp", "XML:com.adobe.xmp", "comment")):
                f(f"metadata i {fil.name}")
    print(f"  {n} rasterfiler")

    print("2-3) Sidene, lenker og versjonshasher")
    for side in html_sider(UT):
        t = side.read_text(encoding="utf-8")
        rel = side.relative_to(UT).as_posix()
        if forhandsvisning and '<meta name="robots" content="noindex, nofollow, noarchive">' not in t:
            f(f"mangler noindex: {rel}")
        if re.search(r'\sstyle="', t) or "<style" in t:
            f(f"inline stil (blokkeres av CSP): {rel}")
        if re.search(r"<script(?![^>]*(src=|application/ld\+json))", t):
            f(f"inline-skript (blokkeres av CSP): {rel}")
        if "localhost" in t:
            f(f"localhost i {rel}")
        for adr in re.findall(r'https?://[^"\s<>)]+', t):
            if not adr.startswith((domene,) + KJENTE):
                f(f"uventet adresse i {rel}: {adr}")
        refs = re.findall(r'(?:href|src)="(/[^"#]*)"', t)
        for s in re.findall(r'(?:srcset|imagesrcset)="([^"]+)"', t):
            refs += re.findall(r"(/\S+)\s+\d+w", s)
        for ref in refs:
            sti, _, query = ref.partition("?")
            mal = UT / sti.lstrip("/")
            if sti.endswith("/"):
                mal = mal / "index.html"
            if not mal.exists():
                f(f"død lenke i {rel}: {ref}")
            elif query.startswith("v="):
                riktig = hashlib.sha256(mal.read_bytes()).hexdigest()[:10]
                if query[2:] != riktig:
                    f(f"feil versjonshash i {rel}: {ref} (skal være {riktig})")
    print(f"  {len(html_sider(UT))} sider")

    print("4) CSS")
    css = (UT / "css/stil.css").read_text(encoding="utf-8")
    for url in re.findall(r'url\("?(/[^")]+)"?\)', css):
        if not (UT / url.lstrip("/")).exists():
            f(f"død url() i CSS: {url}")

    print("5) Faste filer")
    if (UT / "CNAME").read_text(encoding="utf-8").strip() != "skbyggservice.ubicu.cloud":
        f("CNAME er feil")
    if not (UT / ".nojekyll").exists():
        f(".nojekyll mangler")
    if forhandsvisning and (UT / "llms.txt").exists():
        f("llms.txt finnes i forhåndsvisningen – skal bare lages ved lansering")
    robots = (UT / "robots.txt").read_text(encoding="utf-8")
    if "Disallow" in robots:
        f("robots.txt har Disallow – da ser ikke Google noindex-merket")

    if forhandsvisning:
        print("6) Lanseringsbryteren (i midlertidig kopi)")
        test = ROT / ".lanseringstest"
        shutil.rmtree(test, ignore_errors=True)
        try:
            kopi = test / "kopi"
            shutil.copytree(ROT, kopi, ignore=shutil.ignore_patterns(
                ".git", "node_modules", "dist", ".astro", ".lanseringstest", "__pycache__"))
            b = (kopi / "src/data/firma.mjs").read_text(encoding="utf-8")
            (kopi / "src/data/firma.mjs").write_text(
                b.replace("export const FORHANDSVISNING = true;", "export const FORHANDSVISNING = false;"), encoding="utf-8")
            r = subprocess.run(["node", str(ASTRO), "build"], cwd=kopi, capture_output=True, text=True,
                               encoding="utf-8", errors="replace", env={**__import__("os").environ, "ASTRO_TELEMETRY_DISABLED": "1"})
            if r.returncode != 0:
                f("bygget med FORHANDSVISNING = false feilet:\n" + r.stdout[-1500:] + r.stderr[-1500:])
            else:
                ut = kopi / "dist"
                for side in html_sider(ut):
                    t = side.read_text(encoding="utf-8")
                    rel = side.relative_to(ut).as_posix()
                    for rest in ("noindex", "forhandsvisning", "ubicu.cloud", "Utkast"):
                        if rest in t:
                            f(f"etter lansering står «{rest}» igjen i {rel}")
                if f"Sitemap: {PRODUKSJONSDOMENE}/sitemap.xml" not in (ut / "robots.txt").read_text(encoding="utf-8"):
                    f("robots.txt ved lansering mangler sitemap")
                llms = ut / "llms.txt"
                if not llms.exists():
                    f("llms.txt mangler ved lansering")
                elif "ubicu.cloud" in llms.read_text(encoding="utf-8"):
                    f("llms.txt ved lansering peker til forhåndsvisningen")
        finally:
            shutil.rmtree(test, ignore_errors=True)

    print()
    if feil:
        print(f"RESULTAT: {len(feil)} feil – ikke publiser")
        sys.exit(1)
    print("RESULTAT: ingen feil")


if __name__ == "__main__":
    main()
