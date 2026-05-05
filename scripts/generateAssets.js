const fs = require("fs");
const path = require("path");
const sharp = require("sharp");

const outputDir = path.join(__dirname, "..", "assets", "images");
const background = "#080D13";
const primary = "#1A73E8";

fs.mkdirSync(outputDir, { recursive: true });

function svgCanvas(width, height, content) {
  return Buffer.from(`
    <svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
      <rect width="${width}" height="${height}" fill="${background}"/>
      ${content}
    </svg>
  `);
}

function iconSvg(size) {
  const fontSize = Math.round(size * 0.58);
  const y = Math.round(size * 0.69);

  return svgCanvas(
    size,
    size,
    `<text x="50%" y="${y}" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="${fontSize}" font-weight="800" fill="${primary}">Q</text>`
  );
}

function splashSvg(width, height) {
  return svgCanvas(
    width,
    height,
    `<text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="116" font-weight="800" fill="${primary}">QuizMind AI</text>`
  );
}

async function writePng(fileName, svg) {
  await sharp(svg).png().toFile(path.join(outputDir, fileName));
}

async function main() {
  await writePng("icon.png", iconSvg(1024));
  await writePng("adaptive-icon.png", iconSvg(1024));
  await writePng("favicon.png", iconSvg(48));
  await writePng("splash.png", splashSvg(1284, 2778));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
