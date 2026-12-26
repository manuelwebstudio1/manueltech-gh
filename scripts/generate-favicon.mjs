import { readFileSync, writeFileSync } from "node:fs";
import { PNG } from "pngjs";

const NAVY = [11, 18, 32, 255];
const source = PNG.sync.read(readFileSync("public/brand/logo-mark.png"));

let minX = source.width;
let minY = source.height;
let maxX = 0;
let maxY = 0;

for (let y = 0; y < source.height; y++) {
  for (let x = 0; x < source.width; x++) {
    const i = (y * source.width + x) * 4;
    const r = source.data[i];
    const g = source.data[i + 1];
    const b = source.data[i + 2];
    const a = source.data[i + 3];
    if (a > 20 && r + g + b > 40) {
      if (x < minX) minX = x;
      if (y < minY) minY = y;
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
    }
  }
}

const cropW = maxX - minX + 1;
const cropH = maxY - minY + 1;
const cropped = new PNG({ width: cropW, height: cropH });

for (let y = 0; y < cropH; y++) {
  for (let x = 0; x < cropW; x++) {
    const si = ((minY + y) * source.width + (minX + x)) * 4;
    const di = (y * cropW + x) * 4;
    const r = source.data[si];
    const g = source.data[si + 1];
    const b = source.data[si + 2];
    const a = source.data[si + 3];
    const isBackdrop = a < 20 || (r + g + b < 40 && b <= r + 20);
    if (isBackdrop) {
      cropped.data[di] = NAVY[0];
      cropped.data[di + 1] = NAVY[1];
      cropped.data[di + 2] = NAVY[2];
      cropped.data[di + 3] = 255;
    } else {
      cropped.data[di] = r;
      cropped.data[di + 1] = g;
      cropped.data[di + 2] = b;
      cropped.data[di + 3] = a;
    }
  }
}

function sample(img, x, y) {
  const i = (y * img.width + x) * 4;
  return [img.data[i], img.data[i + 1], img.data[i + 2], img.data[i + 3]];
}

function mix(a, b, t) {
  return a.map((value, index) => value * (1 - t) + b[index] * t);
}

function resize(img, width, height) {
  const out = new PNG({ width, height });
  const xRatio = img.width / width;
  const yRatio = img.height / height;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const sx = Math.min(img.width - 1, Math.max(0, (x + 0.5) * xRatio - 0.5));
      const sy = Math.min(img.height - 1, Math.max(0, (y + 0.5) * yRatio - 0.5));
      const x0 = Math.floor(sx);
      const y0 = Math.floor(sy);
      const x1 = Math.min(img.width - 1, x0 + 1);
      const y1 = Math.min(img.height - 1, y0 + 1);
      const fx = sx - x0;
      const fy = sy - y0;
      const top = mix(sample(img, x0, y0), sample(img, x1, y0), fx);
      const bottom = mix(sample(img, x0, y1), sample(img, x1, y1), fx);
      const color = mix(top, bottom, fy);
      const i = (y * width + x) * 4;
      out.data[i] = Math.round(color[0]);
      out.data[i + 1] = Math.round(color[1]);
      out.data[i + 2] = Math.round(color[2]);
      out.data[i + 3] = Math.round(color[3]);
    }
  }

  return out;
}

function fitOnSquare(img, size, paddingRatio = 0.12) {
  const canvas = new PNG({ width: size, height: size });
  for (let i = 0; i < canvas.data.length; i += 4) {
    canvas.data[i] = NAVY[0];
    canvas.data[i + 1] = NAVY[1];
    canvas.data[i + 2] = NAVY[2];
    canvas.data[i + 3] = 255;
  }

  const inner = Math.round(size * (1 - paddingRatio * 2));
  const scale = Math.min(inner / img.width, inner / img.height);
  const dw = Math.max(1, Math.round(img.width * scale));
  const dh = Math.max(1, Math.round(img.height * scale));
  const scaled = resize(img, dw, dh);
  const ox = Math.floor((size - dw) / 2);
  const oy = Math.floor((size - dh) / 2);

  for (let y = 0; y < dh; y++) {
    for (let x = 0; x < dw; x++) {
      const si = (y * dw + x) * 4;
      const di = ((oy + y) * size + (ox + x)) * 4;
      const a = scaled.data[si + 3] / 255;
      canvas.data[di] = Math.round(scaled.data[si] * a + canvas.data[di] * (1 - a));
      canvas.data[di + 1] = Math.round(scaled.data[si + 1] * a + canvas.data[di + 1] * (1 - a));
      canvas.data[di + 2] = Math.round(scaled.data[si + 2] * a + canvas.data[di + 2] * (1 - a));
      canvas.data[di + 3] = 255;
    }
  }

  return canvas;
}

function pngBuffer(img) {
  return PNG.sync.write(img);
}

function pngToIco(images) {
  const count = images.length;
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(count, 4);

  const entries = [];
  const payloads = [];
  let offset = 6 + 16 * count;

  for (const img of images) {
    const payload = pngBuffer(img);
    const entry = Buffer.alloc(16);
    entry.writeUInt8(img.width >= 256 ? 0 : img.width, 0);
    entry.writeUInt8(img.height >= 256 ? 0 : img.height, 1);
    entry.writeUInt8(0, 2);
    entry.writeUInt8(0, 3);
    entry.writeUInt16LE(1, 4);
    entry.writeUInt16LE(32, 6);
    entry.writeUInt32LE(payload.length, 8);
    entry.writeUInt32LE(offset, 12);
    entries.push(entry);
    payloads.push(payload);
    offset += payload.length;
  }

  return Buffer.concat([header, ...entries, ...payloads]);
}

const icon32 = fitOnSquare(cropped, 32, 0.1);
const icon48 = fitOnSquare(cropped, 48, 0.1);
const icon96 = fitOnSquare(cropped, 96, 0.1);
const icon180 = fitOnSquare(cropped, 180, 0.12);
const icon192 = fitOnSquare(cropped, 192, 0.12);

writeFileSync("src/app/icon.png", pngBuffer(icon192));
writeFileSync("src/app/apple-icon.png", pngBuffer(icon180));
writeFileSync("src/app/favicon.ico", pngToIco([icon32, icon48]));
writeFileSync("public/brand/app-icon.png", pngBuffer(icon192));
writeFileSync("public/favicon-48x48.png", pngBuffer(icon48));
writeFileSync("public/favicon-96x96.png", pngBuffer(icon96));
writeFileSync("public/favicon-192x192.png", pngBuffer(icon192));
writeFileSync("public/apple-touch-icon.png", pngBuffer(icon180));

console.log(
  "wrote icon.png, apple-icon.png, favicon.ico, public favicon PNGs, apple-touch-icon.png",
);
