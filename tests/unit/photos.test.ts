import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";

const IMAGES_DIRECTORY = new URL("../../src/images/", import.meta.url);
const TIFF_HEADER = /II\*\0|MM\0\*/g;
const XMP_GPS_TAG = /GPS(Latitude|Longitude|Position|Coordinates)/;
const GPS_IFD_TAG = 0x8825;

function hasGpsEntries(tiff: Buffer) {
  const isLittleEndian = tiff[0] === 0x49;
  const read16 = (offset: number) => {
    if (offset + 2 > tiff.length) return 0;
    return isLittleEndian
      ? tiff.readUInt16LE(offset)
      : tiff.readUInt16BE(offset);
  };
  const read32 = (offset: number) => {
    if (offset + 4 > tiff.length) return tiff.length;
    return isLittleEndian
      ? tiff.readUInt32LE(offset)
      : tiff.readUInt32BE(offset);
  };
  const ifd = read32(4);

  return Array.from({ length: read16(ifd) }, (_, i) => ifd + 2 + i * 12).some(
    (entry) => read16(entry) === GPS_IFD_TAG && read16(read32(entry + 8)) > 0
  );
}

function hasGpsData(file: Buffer) {
  const content = file.toString("latin1");

  if (XMP_GPS_TAG.test(content)) return true;

  // Every TIFF header is checked, as JPEGs can embed further images with their own EXIF data.
  return Array.from(content.matchAll(TIFF_HEADER)).some(({ index }) =>
    hasGpsEntries(file.subarray(index))
  );
}

describe("photos", () => {
  test.each(readdirSync(IMAGES_DIRECTORY))("%s has no GPS data", (name) => {
    expect(hasGpsData(readFileSync(new URL(name, IMAGES_DIRECTORY)))).toBe(
      false
    );
  });
});
