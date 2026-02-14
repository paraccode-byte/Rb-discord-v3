import sharp from "sharp";

export default async function format(url) {
    const bfr = await fetch(url);
    const array_buffer = await bfr.arrayBuffer();
    const buffer = Buffer.from(array_buffer)

    const resultBuffer = await sharp(buffer)
        .resize(512, 512, {
            fit: 'contain',
            background: { r: 0, g: 0, b: 0, alpha: 0 }
        })
        .png(({ quality: 80, compressionLevel: 9 }))
        .toBuffer();

    return resultBuffer;
}