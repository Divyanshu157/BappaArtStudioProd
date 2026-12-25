export async function encode(file: File) {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 20 * 1024 ** 2)
    throw Error('Choose a JPEG, PNG or WebP up to 20 MB.');
  const image = await createImageBitmap(file);
  try {
    async function webp(maxWidth: number, quality: number) {
      const canvas = document.createElement('canvas');
      canvas.width = Math.min(image.width, maxWidth);
      canvas.height = Math.max(1, Math.round(image.height * canvas.width / image.width));
      const ctx = canvas.getContext('2d');
      if (!ctx) throw Error('Cannot process this photo.');
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/webp', quality));
      if (blob?.type !== 'image/webp') throw Error('WebP conversion failed. Try the latest Chrome.');
      if (blob.size > 6 * 1024 ** 2) throw Error('Converted image exceeds 6 MB. Choose a smaller image.');
      return blob;
    }
    const maxWidth = Math.max(1, Math.round(2560 * Math.min(1, image.width / image.height)));
    return [await webp(maxWidth, .92), await webp(Math.min(maxWidth,480), .84)];
  } finally {
    image.close();
  }
}
