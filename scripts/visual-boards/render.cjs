const fs = require('node:fs');
const { Resvg } = require('@resvg/resvg-js');
const [dir, ...fontFiles] = process.argv.slice(2);
for (const name of fs.readdirSync(dir).filter(n => n.endsWith('.svg'))) {
  const image = new Resvg(fs.readFileSync(`${dir}/${name}`), {
    font: { fontFiles, loadSystemFonts: false, defaultFontFamily: 'DejaVu Sans' },
    fitTo: { mode: 'width', value: 1920 }
  }).render();
  fs.writeFileSync(`${dir}/${name.replace(/svg$/, 'png')}`, image.asPng());
}
