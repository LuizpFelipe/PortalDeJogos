# Uso: python3 tools/gerarIcones.py public/icons   (precisa do Pillow: pip install pillow)
# Ícones do app: o mesmo controle de fliperama do logo (12x12 pixels), ampliado sem borrar.
from PIL import Image, ImageDraw
import sys
out = sys.argv[1]
rects = [  # x, y, w, h, cor (mesmo SVG do cabeçalho)
    (5, 0, 2, 2, "#ff7a5c"), (5, 1, 2, 1, "#b8432a"), (5.5, 2, 1, 4, "#8a7fb0"),
    (1, 6, 10, 5, "#5fd8f0"), (1, 10, 10, 1, "#2a8aa8"), (2, 7, 2, 2, "#f2c84b"), (8, 7, 2, 2, "#ff7a5c"),
]
def icon(size, padding, rounded):
    image = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(image)
    if rounded: draw.rounded_rectangle((0, 0, size - 1, size - 1), radius=size // 6, fill="#120e1f")
    else: draw.rectangle((0, 0, size - 1, size - 1), fill="#120e1f")
    cell = (size - 2 * padding) / 12
    for x, y, w, h, color in rects:
        draw.rectangle((round(padding + x * cell), round(padding + y * cell), round(padding + (x + w) * cell) - 1, round(padding + (y + h) * cell) - 1), fill=color)
    return image
icon(192, 30, True).save(f"{out}/icon-192.png")
icon(512, 80, True).save(f"{out}/icon-512.png")
icon(512, 120, False).save(f"{out}/icon-maskable-512.png")  # área segura maior: o celular recorta em círculo
icon(180, 26, False).save(f"{out}/apple-touch-icon.png")
