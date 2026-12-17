// B−V určuje odstín. Rozsah jasností záměrně komprimujeme pro displej.
const colors = ["#9abfff", "#bad8ff", "#e2edff", "#fff6e8", "#ffdbad", "#ffb984", "#ff9964"];
const sprites = new Map<string, HTMLCanvasElement>();
function sprite(color: string, bright: boolean) {
  const key = color + bright;
  const cached = sprites.get(key);
  if (cached) return cached;
  const image = document.createElement("canvas");
  image.width = image.height = 96;
  const ctx = image.getContext("2d")!;
  const gradient = ctx.createRadialGradient(48, 48, 0, 48, 48, 48);
  gradient.addColorStop(0, bright ? "#ffffff" : color);
  gradient.addColorStop(bright ? 0.053 : 0.18, bright ? "#fffffff2" : color + "eb");
  gradient.addColorStop(bright ? 0.093 : 0.4, color + "c4");
  gradient.addColorStop(bright ? 0.16 : 0.64, color + "44");
  gradient.addColorStop(bright ? 0.32 : 0.8, color + "14");
  gradient.addColorStop(1, color + "00");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 96, 96);
  sprites.set(key, image);
  return image;
}
export function starlight(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  mag: number,
  bv: number,
) {
  const color =
    colors[
      !Number.isFinite(bv)
        ? 2
        : bv < -0.12
          ? 0
          : bv < 0.14
            ? 1
            : bv < 0.5
              ? 2
              : bv < 0.85
                ? 3
                : bv < 1.25
                  ? 4
                  : bv < 1.6
                    ? 5
                    : 6
    ];
  const radius = Math.max(0.64, 0.48 + 1.25 * 2 ** (-0.48 * mag));
  const r = radius * 2.35;
  const core = mag > 4 ? (bv > 0.85 ? "#f2e7db" : "#dce8f9") : color;
  c.globalAlpha = Math.min(1, Math.max(0.16, 1.75 - 0.235 * mag));
  c.drawImage(sprite(core, false), x - r, y - r, 2 * r, 2 * r);
  if (mag < 4) {
    const halo = radius * 10;
    c.globalAlpha = Math.min(0.94, (4 - mag) * 0.32);
    c.drawImage(sprite(color, true), x - halo, y - halo, 2 * halo, 2 * halo);
  }
  c.globalAlpha = 1;
}
