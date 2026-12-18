import { GIFEncoder, applyPalette, quantize } from "gifenc";
import {
  citizenDataUrl,
  citizenSources,
  composeCitizen,
  loadCitizenSources,
  type CitizenSpec,
} from "../src";

const FRAMES = 40;
const FRAME_MS = 60;

function draw(svg: string, size: number): Promise<HTMLCanvasElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = size;
      canvas.getContext("2d")?.drawImage(img, 0, 0, size, size);
      resolve(canvas);
    };
    img.onerror = () => reject(new Error("Could not render the citizen"));
    img.src = citizenDataUrl(svg);
  });
}

function save(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function exportCitizen(
  spec: CitizenSpec,
  format: "svg" | "png" | "gif",
  name = "40c3-citizen",
) {
  const sources = await loadCitizenSources(citizenSources(spec));
  if (format === "svg")
    return save(
      new Blob([composeCitizen(spec, sources)], { type: "image/svg+xml" }),
      `${name}.svg`,
    );
  if (format === "png") {
    const canvas = await draw(composeCitizen(spec, sources), 1024);
    return new Promise<void>((resolve) =>
      canvas.toBlob((blob) => {
        if (blob) save(blob, `${name}.png`);
        resolve();
      }, "image/png"),
    );
  }
  // 400×400 is what Mastodon and most fediverse servers show avatars at.
  const size = 400;
  const frames: Uint8ClampedArray[] = [];
  for (let i = 0; i < FRAMES; i++) {
    const canvas = await draw(composeCitizen(spec, sources, i / FRAMES), size);
    const data = canvas.getContext("2d")?.getImageData(0, 0, size, size).data;
    if (data) frames.push(data);
  }
  // one palette sampled across the loop, so every sparkle/heartbeat colour survives
  const sample = new Uint8ClampedArray(size * size * 4 * 4);
  for (let j = 0; j < 4; j++)
    sample.set(
      frames[Math.floor((j * FRAMES) / 4)] ?? frames[0]!,
      j * size * size * 4,
    );
  const palette = quantize(sample, 128);
  const gif = GIFEncoder();
  for (const data of frames)
    gif.writeFrame(applyPalette(data, palette), size, size, {
      palette,
      delay: FRAME_MS,
      repeat: 0,
    });
  gif.finish();
  save(new Blob([gif.bytes()], { type: "image/gif" }), `${name}.gif`);
}
