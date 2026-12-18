import { GIFEncoder, applyPalette, quantize } from "gifenc";
import {
  citizenDataUrl,
  citizenSources,
  composeCitizen,
  loadCitizenSources,
  type CitizenSpec,
} from "../../../src";
import { getLang } from "../../i18n";
import { generatorCopy } from "./copy";

const FRAMES = 40;
const FRAME_MS = 60;

export type ExportFormat = "svg" | "png" | "gif";
export type ExportOptions = { round?: boolean; name?: string };
export type ExportResult = { file: string; bytes: number };

function draw(
  svg: string,
  size: number,
  round = false,
): Promise<HTMLCanvasElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = size;
      const ctx = canvas.getContext("2d");
      if (ctx && round) {
        ctx.beginPath();
        ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
        ctx.clip();
      }
      ctx?.drawImage(img, 0, 0, size, size);
      resolve(canvas);
    };
    img.onerror = () =>
      reject(new Error(generatorCopy[getLang()].export.renderFailed));
    img.src = citizenDataUrl(svg);
  });
}

/** Wrap a composed citizen in a circular clip: transparent corners, still vector. */
export function roundSvg(svg: string): string {
  const [, , w = 1000, h = 1000] = (
    /viewBox="([^"]+)"/.exec(svg)?.[1] ?? "0 0 1000 1000"
  )
    .split(/[\s,]+/)
    .map(Number);
  const inner = svg.replace(/^<\?xml[^>]*>\s*/, "");
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">` +
    `<defs><clipPath id="c40-round-crop"><circle cx="${w / 2}" cy="${h / 2}" r="${Math.min(w, h) / 2}"/></clipPath></defs>` +
    `<g clip-path="url(#c40-round-crop)">${inner}</g></svg>`
  );
}

function save(blob: Blob, file: string): ExportResult {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = file;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return { file, bytes: blob.size };
}

/**
 * Download the citizen. `round` gives SVG and PNG transparent corners; the
 * GIF stays square (GIF has no soft alpha, and Mastodon crops avatars itself).
 */
export async function exportCitizen(
  spec: CitizenSpec,
  format: ExportFormat,
  { round = false, name = "40c3-citizen" }: ExportOptions = {},
): Promise<ExportResult> {
  const sources = await loadCitizenSources(citizenSources(spec));
  if (format === "svg") {
    const svg = composeCitizen(spec, sources);
    return save(
      new Blob([round ? roundSvg(svg) : svg], { type: "image/svg+xml" }),
      `${name}.svg`,
    );
  }
  if (format === "png") {
    const canvas = await draw(composeCitizen(spec, sources), 1024, round);
    return new Promise<ExportResult>((resolve, reject) =>
      canvas.toBlob((blob) => {
        if (blob) resolve(save(blob, `${name}.png`));
        else reject(new Error(generatorCopy[getLang()].export.encodeFailed));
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
  return save(new Blob([gif.bytes()], { type: "image/gif" }), `${name}.gif`);
}
