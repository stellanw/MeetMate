import { AVATAR_MAX_BYTES, AVATAR_SIZE } from "@/utils/profileRules";

/*
 * Turns any picture the browser can read into a small square JPEG
 * (center crop, AVATAR_SIZE px) as a data URL – ready for the avatar API.
 * Lowers the quality until it fits AVATAR_MAX_BYTES.
 */
export default async function resizeImage(file) {
  const bitmap = await loadImage(file);
  const side = Math.min(bitmap.width, bitmap.height);
  const canvas = document.createElement("canvas");
  canvas.width = AVATAR_SIZE;
  canvas.height = AVATAR_SIZE;
  canvas
    .getContext("2d")
    .drawImage(
      bitmap,
      (bitmap.width - side) / 2,
      (bitmap.height - side) / 2,
      side,
      side,
      0,
      0,
      AVATAR_SIZE,
      AVATAR_SIZE
    );

  for (const quality of [0.85, 0.7, 0.55, 0.4]) {
    const dataUrl = canvas.toDataURL("image/jpeg", quality);
    if (dataUrl.length * 0.75 <= AVATAR_MAX_BYTES) return dataUrl;
  }
  throw new Error("Image too large");
}

function loadImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = (error) => {
      URL.revokeObjectURL(url);
      reject(error);
    };
    image.src = url;
  });
}
