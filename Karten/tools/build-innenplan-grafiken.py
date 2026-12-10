"""Reproduce the schematic interior plans and their map markers with Pillow."""

import argparse
import json
import random
from io import BytesIO
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter


ROOT = Path(__file__).resolve().parents[2]
SIZE = (1120, 760)
PAPER = "#e7d4ae"
WOOD_INK = "#402b20"
STONE_INK = "#42423d"
ICON_DIRECTORY = "Karten/assets/icons/innenplaene"
PLAN_DIRECTORY = "Karten/Innenplaene"

ANCHORS = {
    "roter-drache/erdgeschoss": {
        "eingang": (330, 600, "tuer"),
        "schankraum": (354, 365, "raum"),
        "tresen": (525, 205, "raum"),
        "kueche": (797, 216, "raum"),
        "treppe": (208, 197, "treppe"),
        "hinterzimmer": (690, 529, "raum"),
        "privatsalon": (820, 529, "raum"),
        "vorratskammer": (944, 529, "raum"),
    },
    "roter-drache/gaesteetage": {
        "treppe": (208, 197, "treppe"),
        "einzelkammer": (435, 217, "bett"),
        "doppelkammer": (797, 217, "bett"),
        "bessere-kammer": (435, 529, "bett"),
        "waschplatz": (814, 529, "raum"),
        "flur": (523, 379, "raum"),
    },
    "koenigliches-felsverlies/untergeschoss": {
        "zugang": (155, 383, "treppe"),
        "gang": (458, 388, "raum"),
        "zelle": (548, 236, "zelle"),
        "wachstube": (939, 371, "wache"),
    },
}


class Plan:
    def __init__(self, *, stone=False):
        self.image = Image.new("RGB", SIZE, PAPER)
        self.draw = ImageDraw.Draw(self.image, "RGBA")
        self.ink = STONE_INK if stone else WOOD_INK
        self.stone = stone
        self.random = random.Random(26)
        self.paper()

    def paper(self):
        width, height = SIZE
        grain = Image.new("L", (224, 152))
        grain.putdata([self.random.randrange(95, 160) for _ in range(224 * 152)])
        self.image.paste("#bd956e", (0, 0), grain.resize(SIZE, Image.Resampling.BICUBIC).point(lambda value: value // 4))

        edge = Image.new("L", SIZE, 0)
        ImageDraw.Draw(edge).rectangle((27, 24, width - 27, height - 24), fill=255)
        edge = edge.filter(ImageFilter.GaussianBlur(27)).point(lambda value: (255 - value) // 3)
        self.image.paste("#9a6947", (0, 0), edge)
        self.draw.rounded_rectangle((24, 23, width - 24, height - 23), radius=12, outline="#ad845b", width=2)
        self.draw.rounded_rectangle((31, 30, width - 31, height - 30), radius=8, outline="#eee0bf", width=2)
        for x in (51, width - 51):
            for y in (50, height - 50):
                self.draw.polygon([(x, y - 8), (x + 8, y), (x, y + 8), (x - 8, y)], fill="#b38b63")
                self.draw.ellipse((x - 2, y - 2, x + 2, y + 2), fill="#f3e5c4")

    def floor(self, bounds, color, surface="boards"):
        x1, y1, x2, y2 = bounds
        draw = self.draw
        draw.rectangle(bounds, fill=color)
        if surface == "boards":
            for column, x in enumerate(range(x1 + 16, x2, 17)):
                draw.line((x, y1, x, y2), width=1, fill=(73, 44, 26, 42))
                for y in range(y1 + 38 + (column % 4) * 21, y2, 95):
                    draw.line((x - 16, y, x, y), fill=(64, 41, 27, 47))
                self.surface_marks(x - 15, y1, x - 1, y2, along_boards=True)
            return
        for row, y in enumerate(range(y1 + 25, y2, 26)):
            draw.line((x1, y, x2, y), width=1, fill=(50, 42, 38, 67))
            for x in range(x1 + 18 + (row % 2) * 22, x2, 44):
                draw.line((x, y - 24, x, y), fill=(52, 48, 41, 55))
        self.surface_marks(x1, y1, x2, y2)

    def surface_marks(self, x1, y1, x2, y2, *, along_boards=False):
        for _ in range(max(1, (x2 - x1) * (y2 - y1) // 950)):
            x = self.random.randrange(x1, x2)
            y = self.random.randrange(y1, y2)
            x2_mark = min(x2, x + self.random.randint(1, 4))
            y2_mark = min(y2, y + self.random.randint(3, 10)) if along_boards else y
            self.draw.line((x, y, x2_mark, y2_mark), fill=(251, 231, 195, 33))

    def wall(self, x1, y1, x2, y2, *, outer=False):
        width = 19 if outer else 13
        middle = "#68675b" if self.stone else "#876449"
        highlight = "#929182" if self.stone else "#bd9b73"
        path = (x1, y1, x2, y2)
        self.draw.line((x1 + 3, y1 + 4, x2 + 3, y2 + 4), fill=(38, 29, 21, 100), width=width + 3)
        self.draw.line(path, fill=self.ink, width=width)
        self.draw.line(path, fill=middle, width=width - 5)
        if x1 == x2:
            self.draw.line((x1 - 2, y1, x2 - 2, y2), fill=highlight, width=2)
            for y in range(y1 + 12, y2, 25):
                self.draw.line((x1 - 4, y, x1 + 4, y), fill=self.ink, width=1)
        else:
            self.draw.line((x1, y1 - 2, x2, y2 - 2), fill=highlight, width=2)
            for x in range(x1 + 12, x2, 25):
                self.draw.line((x, y1 - 4, x, y1 + 4), fill=self.ink, width=1)

    def outline(self, x1, y1, x2, y2, *, front_door=None):
        for edge in [(x1, y1, x2, y1), (x1, y1, x1, y2), (x2, y1, x2, y2)]:
            self.wall(*edge, outer=True)
        if front_door:
            left, right = front_door
            self.wall(x1, y2, left, y2, outer=True)
            self.wall(right, y2, x2, y2, outer=True)
            self.door(left, y2, right - left, swing=-1)
        else:
            self.wall(x1, y2, x2, y2, outer=True)

    def door(self, x, y, width, *, swing=1, vertical=False):
        if vertical:
            self.draw.line((x, y, x, y + width), fill="#ac9069", width=4)
            self.draw.line((x, y, x + swing * width, y), fill=self.ink, width=3)
        else:
            self.draw.line((x, y, x + width, y), fill="#ac9069", width=4)
            self.draw.line((x, y, x, y + swing * width), fill=self.ink, width=3)
        self.draw.ellipse((x - 3, y - 3, x + 3, y + 3), fill="#cfaa71", outline=self.ink, width=1)

    def stairs(self, x1, y1, x2, y2, *, down=False):
        self.draw.rectangle((x1, y1, x2, y2), fill="#77675a" if self.stone else "#a17c50", outline=self.ink, width=3)
        for y in range(y1 + 12, y2 - 2, 12):
            self.draw.line((x1 + 2, y, x2 - 2, y), fill=self.ink, width=2)
            self.draw.line((x1 + 2, y + 2, x2 - 2, y + 2), fill=(237, 214, 168, 130), width=1)
        cx = (x1 + x2) // 2
        point = y2 - 10 if down else y1 + 10
        back = point - 10 if down else point + 10
        self.draw.line((cx, y1 + 11, cx, y2 - 11), fill="#eee0c0", width=2)
        self.draw.line((cx - 6, back, cx, point, cx + 6, back), fill="#eee0c0", width=2)

    def piece(self, bounds, color="#8b6240"):
        x1, y1, x2, y2 = bounds
        self.draw.rounded_rectangle((x1 + 4, y1 + 5, x2 + 4, y2 + 5), radius=4, fill=(31, 22, 16, 94))
        self.draw.rounded_rectangle(bounds, radius=4, fill=color, outline=self.ink, width=3)
        self.draw.line((x1 + 4, y1 + 5, x2 - 4, y1 + 5), fill=(242, 213, 168, 101), width=2)

    def table(self, x, y, width, height, *, benches=False):
        if benches:
            self.piece((x - 7, y - 15, x + width + 7, y - 6))
            self.piece((x - 7, y + height + 6, x + width + 7, y + height + 15))
        self.piece((x, y, x + width, y + height), "#ae8255" if not self.stone else "#91765a")
        for cell_x in range(x + 13, x + width - 9, 21):
            self.draw.ellipse((cell_x - 2, y + 9, cell_x + 2, y + 13), outline=self.ink, width=1)

    def bed(self, x, y, *, wide=False, textile="#817777"):
        width = 82 if wide else 52
        self.piece((x, y, x + width, y + 97), "#816049")
        self.draw.rounded_rectangle((x + 6, y + 7, x + width - 6, y + 91), radius=5, fill="#e1cfac")
        self.draw.rounded_rectangle((x + 7, y + 35, x + width - 7, y + 90), radius=3, fill=textile, outline=self.ink, width=1)
        if wide:
            for pillow in (x + 8, x + 43):
                self.draw.rounded_rectangle((pillow, y + 13, pillow + 29, y + 27), radius=4, fill="#f4e3bf", outline="#9e8d70")
        else:
            self.draw.rounded_rectangle((x + 10, y + 13, x + width - 10, y + 27), radius=4, fill="#f4e3bf", outline="#9e8d70")
        for row in (46, 77):
            self.draw.line((x + 8, y + row, x + width - 8, y + row), fill=(205, 179, 132, 130), width=2)

    def barrel(self, x, y, diameter=23):
        bounds = (x, y, x + diameter, y + diameter)
        self.draw.ellipse((x + 3, y + 4, x + diameter + 3, y + diameter + 4), fill=(42, 32, 24, 103))
        self.draw.ellipse(bounds, fill="#97704a", outline=self.ink, width=3)
        self.draw.ellipse((x + 5, y + 5, x + diameter - 5, y + diameter - 5), outline="#c09a65", width=2)
        self.draw.line((x + 3, y + diameter // 2, x + diameter - 3, y + diameter // 2), fill=self.ink)

    def hearth(self, x1, y1, x2, y2):
        self.piece((x1, y1, x2, y2), "#75624f")
        self.draw.rectangle((x1 + 7, y1 + 6, x2 - 7, y2 - 6), fill="#3c3028")
        for index, color in enumerate(("#c66a36", "#eab170", "#c66a36")):
            x = x1 + 11 + index * (x2 - x1 - 20) // 3
            self.draw.polygon([(x, y2 - 10), (x + 7, y1 + 8), (x + 12, y2 - 10)], fill=color)

    def light(self, x, y):
        self.draw.ellipse((x - 10, y - 10, x + 10, y + 10), fill=(243, 181, 102, 45))
        self.draw.ellipse((x - 4, y - 4, x + 4, y + 4), fill="#dab07a", outline=self.ink)
        self.draw.point((x, y), fill="#fff1cd")


def draw_tavern_ground():
    plan = Plan()
    plan.floor((112, 92, 621, 650), "#b28c65")
    plan.floor((621, 92, 1008, 365), "#aa9276", "stone")
    plan.floor((621, 365, 1008, 428), "#bfa07c")
    plan.floor((621, 428, 762, 650), "#bca17c")
    plan.floor((762, 428, 886, 650), "#b69a77")
    plan.floor((886, 428, 1008, 650), "#a88865")

    plan.stairs(155, 125, 263, 252)
    plan.wall(141, 116, 278, 116)
    plan.wall(141, 116, 141, 258)
    plan.wall(278, 116, 278, 258)
    plan.piece((446, 163, 574, 187), "#9a653f")
    plan.piece((556, 183, 575, 234), "#9a653f")
    for x in (455, 482, 508):
        plan.barrel(x, 120)
    plan.table(176, 322, 92, 34, benches=True)
    plan.table(440, 351, 115, 34, benches=True)
    plan.table(187, 452, 107, 34, benches=True)
    plan.table(444, 501, 111, 34, benches=True)
    plan.hearth(103, 385, 155, 435)
    plan.hearth(825, 108, 912, 142)
    plan.piece((654, 124, 728, 152), "#967550")
    plan.piece((934, 142, 980, 185), "#987451")
    plan.table(746, 261, 120, 35)
    plan.table(634, 518, 45, 28)
    plan.piece((782, 572, 856, 598), "#835749")
    plan.table(800, 461, 47, 22)
    plan.piece((895, 570, 996, 601), "#7b5946")
    for x in (910, 938, 966):
        plan.barrel(x, 465, 19)

    plan.outline(112, 92, 1008, 650, front_door=(303, 363))
    for edge in [(621, 92, 621, 379), (621, 413, 621, 650),
                 (621, 365, 773, 365), (825, 365, 1008, 365),
                 (621, 428, 666, 428), (704, 428, 781, 428), (818, 428, 924, 428), (962, 428, 1008, 428),
                 (762, 428, 762, 650), (886, 428, 886, 650)]:
        plan.wall(*edge)
    plan.door(621, 379, 34, vertical=True)
    plan.door(773, 365, 52, swing=-1)
    for x, width in [(666, 38), (781, 37), (924, 38)]:
        plan.door(x, 428, width)
    for point in [(590, 278), (140, 540), (985, 270), (593, 143)]:
        plan.light(*point)
    return plan.image


def draw_tavern_guest_floor():
    plan = Plan()
    plan.floor((112, 92, 1008, 650), "#ad8762")
    plan.floor((312, 92, 620, 319), "#c09e73")
    plan.floor((620, 92, 1008, 319), "#bd9b71")
    plan.floor((312, 435, 620, 650), "#a9886d")
    plan.floor((620, 435, 1008, 650), "#b1a08a", "stone")
    plan.floor((112, 319, 1008, 435), "#aa825d")

    plan.stairs(155, 125, 263, 252, down=True)
    plan.wall(141, 116, 278, 116)
    plan.wall(141, 116, 141, 258)
    plan.wall(278, 116, 278, 258)
    plan.bed(335, 130, textile="#7c654f")
    plan.piece((475, 123, 540, 151), "#876448")
    plan.table(527, 241, 53, 26)
    plan.bed(669, 127, wide=True, textile="#827962")
    plan.piece((909, 193, 977, 214))
    plan.table(913, 242, 55, 32)
    plan.bed(336, 457, wide=True, textile="#8f5846")
    plan.table(533, 486, 56, 27)
    plan.piece((475, 583, 559, 614), "#966e4d")
    plan.piece((899, 573, 978, 595), "#8f7358")
    plan.barrel(788, 570, 38)
    plan.draw.ellipse((797, 579, 817, 599), fill="#8faaa3", outline="#60534b", width=2)
    plan.piece((171, 523, 258, 590), "#a1876c")
    plan.piece((131, 570, 164, 621), "#938063")
    plan.outline(112, 92, 1008, 650)

    for edge in [(312, 92, 312, 319), (620, 92, 620, 319), (112, 319, 185, 319), (233, 319, 401, 319),
                 (448, 319, 780, 319), (828, 319, 1008, 319),
                 (312, 435, 428, 435), (477, 435, 793, 435), (839, 435, 1008, 435),
                 (312, 435, 312, 650), (620, 435, 620, 650)]:
        plan.wall(*edge)
    plan.door(185, 319, 48, swing=-1)
    for x, width in [(401, 47), (780, 48)]:
        plan.door(x, 319, width, swing=-1)
    for x, width in [(428, 49), (793, 46)]:
        plan.door(x, 435, width)
    for point in [(586, 379), (955, 381), (161, 392)]:
        plan.light(*point)
    return plan.image


def draw_dungeon():
    plan = Plan(stone=True)
    rock = [(68, 308), (123, 267), (239, 265), (294, 219), (389, 205),
            (409, 126), (479, 104), (607, 107), (678, 123), (710, 206),
            (829, 231), (886, 207), (1040, 219), (1061, 280), (1054, 516),
            (988, 554), (849, 541), (775, 506), (666, 531), (498, 517),
            (401, 529), (304, 500), (232, 528), (120, 516), (64, 448)]
    plan.draw.polygon(rock, fill="#a29880", outline="#746c59", width=3)
    plan.draw.line([(x + 6, y + 10) for x, y in rock] + [(rock[0][0] + 6, rock[0][1] + 10)], fill="#b3a68a", width=1)
    for point in [(127, 299), (284, 286), (411, 287), (701, 286), (589, 502), (1024, 525), (184, 499)]:
        x, y = point
        plan.draw.line((x - 18, y + 5, x, y - 4, x + 22, y + 1), fill="#746d58", width=2)
        plan.draw.line((x - 11, y + 11, x + 7, y + 7), fill="#c7b695", width=1)

    plan.floor((102, 303, 219, 469), "#837973", "stone")
    plan.floor((204, 322, 868, 447), "#9f9784", "stone")
    plan.floor((446, 146, 656, 323), "#827d6f", "stone")
    plan.floor((867, 261, 1029, 502), "#958575", "stone")

    plan.stairs(122, 325, 182, 441, down=True)
    plan.bed(475, 166, textile="#716a58")
    plan.barrel(615, 253, 21)
    plan.piece((524, 162, 626, 177), "#726e5e")
    plan.table(915, 284, 73, 28)
    plan.piece((976, 390, 1009, 461), "#6f5848")
    plan.piece((901, 471, 986, 487), "#7c6550")
    for edge in [(102, 303, 219, 303), (102, 303, 102, 469), (102, 469, 219, 469),
                 (219, 303, 219, 329), (219, 439, 219, 469),
                 (219, 322, 519, 322), (572, 322, 867, 322), (219, 447, 867, 447),
                 (446, 146, 656, 146), (446, 146, 446, 322), (656, 146, 656, 322),
                 (867, 261, 1029, 261), (1029, 261, 1029, 502), (867, 502, 1029, 502),
                 (867, 261, 867, 356), (867, 409, 867, 502)]:
        plan.wall(*edge, outer=True)
    plan.draw.line((518, 322, 573, 322), fill="#413d33", width=5)
    for x in range(522, 571, 8):
        plan.draw.line((x, 314, x, 330), fill="#423e35", width=2)
    plan.door(867, 356, 53, vertical=True)
    for point in [(279, 344), (431, 427), (629, 347), (792, 427), (997, 328)]:
        plan.light(*point)
    return plan.image


def marker(icon):
    image = Image.new("RGBA", (144, 180))
    draw = ImageDraw.Draw(image)
    ink, gilt, dark, light = "#422d21", "#cca16a", "#51443d", "#f7eac8"
    pin = [(72, 179), (16, 112), (6, 82), (6, 61), (15, 41), (32, 21), (51, 10),
           (72, 7), (93, 10), (112, 21), (129, 41), (138, 61), (138, 82), (128, 112)]
    draw.polygon(pin, fill=ink)
    draw.line(pin + pin[:1], fill=gilt, width=6, joint="curve")
    draw.ellipse((20, 20, 124, 125), fill=dark, outline="#957651", width=4)
    if icon == "tuer":
        draw.rectangle((50, 39, 93, 106), outline=light, width=7)
        draw.line((58, 103, 58, 52, 83, 44, 83, 104), fill=light, width=5)
        draw.ellipse((70, 72, 75, 77), fill=gilt)
    elif icon == "treppe":
        draw.line((41, 96, 56, 96, 56, 80, 72, 80, 72, 64, 87, 64, 87, 48, 102, 48),
                  fill=light, width=7, joint="curve")
        draw.line((70, 48, 88, 30, 101, 30), fill=gilt, width=4)
    elif icon == "bett":
        draw.rectangle((52, 53, 99, 87), fill=light)
        draw.rounded_rectangle((56, 58, 74, 71), radius=4, fill=dark)
        draw.line((45, 50, 45, 100), fill=light, width=7)
        draw.line((102, 69, 102, 100), fill=light, width=7)
        draw.line((45, 88, 102, 88), fill=gilt, width=5)
    elif icon == "raum":
        draw.line((63, 105, 47, 105, 47, 45, 97, 45, 97, 105, 81, 105), fill=light, width=7, joint="curve")
        draw.ellipse((67, 68, 76, 77), fill=gilt)
    elif icon == "wache":
        draw.polygon([(49, 45), (95, 45), (93, 79), (84, 95), (72, 105), (60, 95), (51, 79)], fill=light)
        draw.line((72, 55, 72, 83), fill=dark, width=7)
        draw.line((62, 69, 83, 69), fill=dark, width=6)
    elif icon == "zelle":
        draw.rectangle((45, 44, 99, 104), outline=light, width=6)
        for x in (59, 72, 85):
            draw.line((x, 45, x, 103), fill=light, width=4)
        draw.line((46, 75, 98, 75), fill=gilt, width=6)
    else:
        raise ValueError(f"Unknown interior marker: {icon}")
    return image.resize((72, 90), Image.Resampling.LANCZOS)


def encode(image, *, icon=False):
    content = BytesIO()
    image.save(content, format="WEBP", lossless=icon, quality=91, method=6)
    return content.getvalue()


def build():
    plans = {
        "roter-drache/erdgeschoss": draw_tavern_ground,
        "roter-drache/gaesteetage": draw_tavern_guest_floor,
        "koenigliches-felsverlies/untergeschoss": draw_dungeon,
    }
    files = {f"{PLAN_DIRECTORY}/{plan}/Kartenbilder/grundriss.webp": encode(draw()) for plan, draw in plans.items()}
    icons = sorted({icon for anchors in ANCHORS.values() for _, _, icon in anchors.values()})
    for icon in icons:
        files[f"{ICON_DIRECTORY}/{icon}.webp"] = encode(marker(icon), icon=True)
    positions = {
        plan.replace("/", "-"): {
            name: {"x": x / SIZE[0], "y": y / SIZE[1], "icon": f"/{ICON_DIRECTORY}/{icon}.webp"}
            for name, (x, y, icon) in anchors.items()
        }
        for plan, anchors in ANCHORS.items()
    }
    files[f"{PLAN_DIRECTORY}/plan-anker.json"] = (
        json.dumps(positions, ensure_ascii=False, indent=2) + "\n"
    ).encode()
    return files


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="verify the generated files without writing")
    args = parser.parse_args()
    files = build()
    for name, content in files.items():
        destination = ROOT / name
        if args.check:
            if not destination.is_file() or destination.read_bytes() != content:
                raise SystemExit(f"Generated plan file differs: {name}")
        else:
            destination.parent.mkdir(parents=True, exist_ok=True)
            destination.write_bytes(content)
    print(f"{len(files)} plan assets {'verified' if args.check else 'written'}")


if __name__ == "__main__":
    main()
