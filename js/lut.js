const LUT = (() => {
  const SIZE = 32;

  function generate() {
    const luts = Curves.getAllLUTs();
    const lines = [];

    lines.push('TITLE "LUT Editor Export"');
    lines.push('LUT_3D_SIZE ' + SIZE);
    lines.push('');

    for (let b = 0; b < SIZE; b++) {
      for (let g = 0; g < SIZE; g++) {
        for (let r = 0; r < SIZE; r++) {
          // normaliza 0-255
          let ri = Math.round((r / (SIZE - 1)) * 255);
          let gi = Math.round((g / (SIZE - 1)) * 255);
          let bi = Math.round((b / (SIZE - 1)) * 255);

          // aplica master
          ri = luts.master[ri];
          gi = luts.master[gi];
          bi = luts.master[bi];

          // aplica canais individuais
          ri = luts.r[ri];
          gi = luts.g[gi];
          bi = luts.b[bi];

          // normaliza de volta pra 0.0-1.0
          const rn = (ri / 255).toFixed(6);
          const gn = (gi / 255).toFixed(6);
          const bn = (bi / 255).toFixed(6);

          lines.push(`${rn} ${gn} ${bn}`);
        }
      }
    }

    return lines.join('\n');
  }

  function exportFile() {
    const content = generate();
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'lut-export.cube';
    a.click();
    URL.revokeObjectURL(url);
  }

  return { exportFile };
})();