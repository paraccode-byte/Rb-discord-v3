import sharp from "sharp";
import create_img from "./create_img.js";

async function create_stiker(text) {
    const buffer = await create_img(text);

    const webpBuffer = await sharp(buffer)
        .resize(512, 512, {
            fit: 'contain',
            background: { r: 0, g: 0, b: 0, alpha: 0 }
        })
        .png(({ quality: 80, compressionLevel: 9 }))
        .toBuffer();

    return webpBuffer;
}
export default create_stiker;