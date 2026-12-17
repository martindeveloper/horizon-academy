"""Offline audit. Run with uv run --with astropy python tooling/check_sky.py [hygdata_v41.csv]."""
from itertools import groupby
import numpy as np
import csv
import json
import sys
from pathlib import Path

from astropy.coordinates import SkyCoord
from astropy import units as u

web = Path(__file__).resolve().parents[1] / "web"


def load(path):
    return json.loads((web / path).read_text())


anchors = load("content/courses/ak1/anchors.json")
lines = load("public/constellations.lines.json")["features"]
stars = load("public/stars.6.json")["features"]
hips = {tuple(s["geometry"]["coordinates"]): s["id"] for s in stars}
# Shared corners of the Great Square and the Auriga pentagon.
shared = {("Peg", 677): "And", ("Aur", 25428): "Tau"}
vertices = set()
assert set(anchors) == {code for row in load("content/courses/ak1/fields.json") for code in row}
for code, anchors_for_code in anchors.items():
    paths = next(g["geometry"]["coordinates"] for g in lines if g["id"] == code)
    points = sorted({tuple(pt) for path in paths for pt in path})
    positions = [anchors_for_code["marker"], anchors_for_code["focus"], *points]
    ids = [None, None, *(hips[point] for point in points)]
    vertices.update(ids[2:])
    sky = SkyCoord(positions, unit="deg", frame="icrs")
    for hip, actual in zip(ids, sky.get_constellation(short_name=True), strict=True):
        assert actual == shared.get((code, hip), code), (code, hip, actual)
print(f"Verified {len(anchors)} markers and centers, {len(vertices)} distinct stars.")

if len(sys.argv) > 1:
    # HYG 4.1 (astronexus), RA in hours, declination in degrees, epoch J2000.
    with open(sys.argv[1]) as source:
        catalog = {int(r["hip"]): r for r in csv.DictReader(source) if r["hip"]}
    errors = []
    for point, hip in hips.items():
        if hip not in vertices:
            continue
        row = catalog[hip]
        reference = SkyCoord(float(row["ra"]) * u.hourangle, float(row["dec"]) * u.deg)
        errors.append(reference.separation(SkyCoord(*point, unit="deg")).arcsec)
    assert len(errors) == len(vertices) and max(errors) < 10, max(errors)
    print(f"Maximum difference from HYG: {max(errors):.2f} arcseconds.")

# Check the rendered points, including the endpoints of every shorter arc.
tasks = load("content/courses/ak1/sky-skills.json")
points = {hip: SkyCoord(*pt, unit="deg") for pt, hip in hips.items()}
for q in tasks:
    task = q["sky"]
    code, kind, pins = task["code"], task["kind"], task["pins"]
    coords = [points[hip] for hip in pins]
    if "areas" in task:
        assert kind == "locate" and not pins and len(task["areas"]) == 4
        coords = [SkyCoord(*task["areas"][0], unit="deg")]
    if len(sys.argv) > 1:
        for hip, point in zip(pins, coords):
            ref = catalog[hip]
            assert point.separation(SkyCoord(float(ref["ra"])*15, float(ref["dec"]), unit="deg")).arcsec < 10, hip
    if kind == "between":
        a, b = coords
        track = a.directional_offset_by(a.position_angle(b), a.separation(b)*np.linspace(0, 1, 2001))
        names = track.get_constellation(short_name=True)
        start, end = task["ends"]
        sequence = [key for key, _ in groupby(names)]
        assert sequence == [start, code, end] and names[1000] == code, (code, sequence)
    elif kind == "navigate":
        a, b = coords
        assert round(a.position_angle(b).deg / 45) % 8 == task["bearing"], code
        assert b.get_constellation(short_name=True) == code, code
    elif kind in ("bright", "locate"):
        assert all(p.get_constellation(short_name=True) == code for p in coords), code
        if kind == "bright" and len(sys.argv) > 1:
            mags = {i: float(r["mag"]) for i,r in catalog.items() if r["con"] == code}
            best = min(mags.values())
            assert set(pins) == {i for i,m in mags.items() if m == best}, (code, best, pins)
    elif kind == "connect":
        selected = [pins[i] for i in task["highlight"]]
        for hip in selected:
            assert points[hip].get_constellation(short_name=True) == shared.get((code, hip), code)
        if code in ("Cep", "Gem"):
            assert selected == [max(pins, key=lambda i: points[i].dec.deg)]
        if code in ("Per", "PsA", "CMa"):
            assert selected == [min(pins, key=lambda i: points[i].dec.deg)]
        if code in ("CMa", "CMi"):
            assert set(pins) == {27989, 32349, 37279}
        if code in ("Ari", "Lep", "Eri"):
            origin = 8832 if code == "Ari" else 24436
            assert selected == [min(set(pins)-{origin}, key=lambda i: points[origin].separation(points[i]))]
        if code == "Tri":
            from itertools import combinations
            assert set(selected) == set(min(combinations(set(pins),2),key=lambda pair: points[pair[0]].separation(points[pair[1]])))
        if code in ("Cas","Ori","And"):
            assert selected == [pins[len(pins)//2]]
        if code == "Aqr":
            assert selected == [min(pins, key=lambda i: abs(points[i].dec.deg))]
        if code == "Cap":
            assert selected == [max(pins, key=lambda i: points[i].ra.deg)]
        if len(sys.argv)>1 and code not in ("PsA","Cas","Tri"):
            assert catalog[selected[0]]["proper"] in q["answers"], code
    else:
        raise ValueError(kind)
print(f"Verified {len(tasks)} tasks including routes at 2,001 points per arc.")
