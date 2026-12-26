// Paint each sprite once at world resolution, then stamp it on whole pixels.
export function sprite(palette, rows) {
  const image = document.createElement('canvas');
  image.width = Math.max(...rows.map(row => row.length));
  image.height = rows.length;
  const ctx = image.getContext('2d');
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      if (row[x] === '.') continue;
      ctx.fillStyle = palette[row[x]];
      ctx.fillRect(x, y, 1, 1);
    }
  });
  return (p, x, y) => p.ctx.drawImage(image, Math.round(x), Math.round(y));
}
