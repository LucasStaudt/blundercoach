"""Weekly server-side import of active classical players. No writes without --publish."""
import argparse
import io
import json
import os
import re
import xml.etree.ElementTree as ET
import zipfile
from datetime import datetime, timezone
from email.utils import parsedate_to_datetime
from urllib.error import HTTPError
from urllib.request import Request, urlopen

URL = "https://ratings.fide.com/download/players_list_xml.zip"
# Federation codes differ from ISO. The travel map groups UK federations.
CODES = dict(pair.split(":") for pair in """
AFG:AF ALB:AL ALG:DZ AND:AD ANG:AO ANT:AG ARG:AR ARM:AM AUS:AU AUT:AT AZE:AZ
BAH:BS BRN:BH BAN:BD BAR:BB BLR:BY BEL:BE BIZ:BZ BEN:BJ BHU:BT BOL:BO BIH:BA
BOT:BW BRA:BR BRU:BN BUL:BG BUR:BF BDI:BI CAM:KH CMR:CM CAN:CA CPV:CV CAF:CF
CHA:TD CHI:CL CHN:CN COL:CO COM:KM CGO:CG COD:CD CRC:CR CIV:CI CRO:HR CUB:CU
CYP:CY CZE:CZ DEN:DK DJI:DJ DMA:DM DOM:DO ECU:EC EGY:EG ESA:SV GEQ:GQ ERI:ER
EST:EE SWZ:SZ ETH:ET FIJ:FJ FIN:FI FRA:FR GAB:GA GAM:GM GEO:GE GER:DE GHA:GH
GRE:GR GRN:GD GUA:GT GUI:GN GBS:GW GUY:GY HAI:HT HON:HN HUN:HU ISL:IS IND:IN
INA:ID IRI:IR IRQ:IQ IRL:IE ISR:IL ITA:IT JAM:JM JPN:JP JOR:JO KAZ:KZ KEN:KE
KIR:KI PRK:KP KOR:KR KUW:KW KGZ:KG LAO:LA LAT:LV LBN:LB LES:LS LBR:LR LBA:LY
LIE:LI LTU:LT LUX:LU MAD:MG MAW:MW MAS:MY MDV:MV MLI:ML MLT:MT MHL:MH MTN:MR
MRI:MU MEX:MX FSM:FM MDA:MD MON:MC MGL:MN MNE:ME MAR:MA MOZ:MZ MYA:MM NAM:NA
NRU:NR NEP:NP NED:NL NZL:NZ NCA:NI NIG:NE NGR:NG MKD:MK NOR:NO OMA:OM PAK:PK
PLW:PW PAN:PA PNG:PG PAR:PY PER:PE PHI:PH POL:PL POR:PT QAT:QA ROU:RO RUS:RU
RWA:RW SKN:KN LCA:LC VIN:VC SAM:WS SMR:SM STP:ST KSA:SA SEN:SN SRB:RS SEY:SC
SLE:SL SGP:SG SIN:SG SVK:SK SLO:SI SOL:SB SOM:SO RSA:ZA SSD:SS ESP:ES SRI:LK
SUD:SD SUR:SR SWE:SE SUI:CH SYR:SY TJK:TJ TAN:TZ THA:TH TLS:TL TOG:TG TGA:TO
TTO:TT TUN:TN TUR:TR TKM:TM TUV:TV UGA:UG UKR:UA UAE:AE ENG:GB SCO:GB WLS:GB
USA:US URU:UY UZB:UZ VAN:VU VEN:VE VIE:VN YEM:YE ZAM:ZM ZIM:ZW
""".split())


def parse(stream):
    rows = []
    seen = set()
    events = ET.iterparse(stream, events=("start", "end"))
    _, root = next(events)
    for event, node in events:
        if event != "end" or node.tag != "player":
            continue
        fields = {child.tag: (child.text or "").strip() for child in node}
        root.clear()
        if "i" in fields.get("flag", "").lower():
            continue
        rating = int(fields.get("rating") or 0)
        if rating < 1400:
            continue
        pid, fed, name = fields["fideid"], fields["country"], fields["name"]
        if not pid.isdigit() or not name or rating > 3000 or pid in seen:
            raise ValueError("Invalid or duplicate rated player")
        seen.add(pid)
        if not re.fullmatch("[A-Z]{3}", fed):
            continue
        family, _, given = name.partition(",")
        parts = (family, given) if fed in ("CHN", "VIE", "KOR") else (given, family)
        name = " ".join(part.strip() for part in parts).strip()
        title = fields.get("title") or fields.get("w_title", "")
        rows.append(dict(id=pid, name=(title + " " + name).strip(), fed=fed, rating=rating))
    # Keep source order on equal ratings.
    rows.sort(key=lambda row: -row["rating"])
    national = {}
    for row in rows:
        code = CODES.get(row["fed"])
        if code and len(national.setdefault(code, [])) < 100:
            national[code].append(row)
    countries = {code: leaders[:3] for code, leaders in national.items()}
    if (len(rows) < 10000 or len(countries) < 140 or rows[99]["rating"] < 2500
            or rows[0]["rating"] < 2700 or not {"BR", "IN", "US", "NO", "CN"} <= countries.keys()):
        raise ValueError("Incomplete classical ranking, keeping previous data")
    if len(national["BR"]) < 100:
        raise ValueError("Incomplete Brazilian ranking")
    return dict(world=rows[:100], countries=countries, national=national)


def download(previous):
    headers = {}
    if previous.get("etag"):
        headers["If-None-Match"] = previous["etag"]
    if previous.get("modified"):
        headers["If-Modified-Since"] = previous["modified"]
    try:
        with urlopen(Request(URL, headers=headers), timeout=90) as response:
            modified = response.headers.get("Last-Modified")
            etag = response.headers.get("ETag")
            body = response.read(64 * 1024 * 1024)
    except HTTPError as error:
        if error.code == 304 and previous:
            return None
        raise
    now = datetime.now(timezone.utc)
    edition = (parsedate_to_datetime(modified) if modified else now).strftime("%Y-%m")
    if edition < previous.get("edition", "2026-12") or edition > now.strftime("%Y-%m"):
        raise ValueError("Unexpected list date")
    with zipfile.ZipFile(io.BytesIO(body)) as archive:
        xml, = [item for item in archive.infolist() if item.filename.lower().endswith(".xml")]
        if xml.file_size > 800 * 1024 * 1024:
            raise ValueError("Unexpected XML size")
        with archive.open(xml) as stream:
            return dict(id=1, edition=edition, etag=etag, modified=modified, **parse(stream))


def database(data=None):
    url = os.environ["SUPABASE_URL"].rstrip("/")
    key = os.environ["SUPABASE_SERVICE_ROLE_KEY"]
    if not url.startswith("https://") or not key:
        raise ValueError("Configure Supabase secrets before publishing")
    headers = {"apikey": key, "Content-Type": "application/json",
               "Prefer": "resolution=merge-duplicates,return=minimal"}
    if not key.startswith("sb_secret_"):
        headers["Authorization"] = "Bearer " + key
    query = "?id=eq.1&select=edition,etag,modified" if data is None else "?on_conflict=id"
    payload = None if data is None else json.dumps(data).encode()
    request = Request(url + "/rest/v1/fide_ratings" + query, data=payload, headers=headers)
    with urlopen(request, timeout=30) as response:
        if data is None:
            return next(iter(json.load(response)), {})


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--publish", action="store_true")
    publish = parser.parse_args().publish
    snapshot = download(database() if publish else {})
    if snapshot is None:
        print("Unchanged")
    else:
        print(snapshot["edition"], len(snapshot["countries"]), snapshot["world"][:3])
        if publish:
            database(snapshot)
