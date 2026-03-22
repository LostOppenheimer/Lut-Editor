const Canvas = (() => {
  const canvas = document.getElementById('canvas');
  const ctx = canvas.getContext('2d');
  let originalPixels = null;

  function loadImage(file) {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        canvas.width = img.width;
        canvas.height = img.height;
        ctx.drawImage(img, 0, 0);
        originalPixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
        applyLUT();
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }

let rafPending = false;

function applyLUT() {
  if (!originalPixels) return;
  if (rafPending) return;
  rafPending = true;

  requestAnimationFrame(() => {
    const luts = Curves.getAllLUTs();
    const data = new Uint8ClampedArray(originalPixels.data);

    for (let i = 0; i < data.length; i += 4) {
      let r = luts.master[data[i]];
      let g = luts.master[data[i + 1]];
      let b = luts.master[data[i + 2]];

      data[i]     = luts.r[r];
      data[i + 1] = luts.g[g];
      data[i + 2] = luts.b[b];
    }

    ctx.putImageData(new ImageData(data, canvas.width, canvas.height), 0, 0);
    rafPending = false;
  });
}

  function getCanvas() { return canvas; }

  return { loadImage, applyLUT, getCanvas };
})();