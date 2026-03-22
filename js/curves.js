const Curves = (() => {
  const channels = {
    master: { points: [[0,0],[255,255]], color: '#eee' },
    r:      { points: [[0,0],[255,255]], color: '#e05a00' },
    g:      { points: [[0,0],[255,255]], color: '#4caf50' },
    b:      { points: [[0,0],[255,255]], color: '#2196f3' },
  };

  let activeChannel = 'master';
  let draggingPoint = null;
  let dragRaf = false;
  const svg = document.getElementById('curve-svg');

  function getSVGCoords(e) {
    const rect = svg.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 256);
    const y = Math.round(256 - ((e.clientY - rect.top) / rect.height) * 256);
    return [
      Math.min(255, Math.max(0, x)),
      Math.min(255, Math.max(0, y))
    ];
  }

  function buildLUT(points) {
    const lut = new Uint8Array(256);
    const sorted = [...points].sort((a, b) => a[0] - b[0]);

    for (let i = 0; i < 256; i++) {
      let p0 = sorted[0], p1 = sorted[sorted.length - 1];
      for (let j = 0; j < sorted.length - 1; j++) {
        if (i >= sorted[j][0] && i <= sorted[j+1][0]) {
          p0 = sorted[j];
          p1 = sorted[j+1];
          break;
        }
      }
      const t = p1[0] === p0[0] ? 0 : (i - p0[0]) / (p1[0] - p0[0]);
      lut[i] = Math.round(Math.min(255, Math.max(0, p0[1] + t * (p1[1] - p0[1]))));
    }
    return lut;
  }

  function getAllLUTs() {
    return {
      master: buildLUT(channels.master.points),
      r:      buildLUT(channels.r.points),
      g:      buildLUT(channels.g.points),
      b:      buildLUT(channels.b.points),
    };
  }

  function render() {
    svg.innerHTML = '';
    const ch = channels[activeChannel];

    // grid
    for (let i = 1; i < 4; i++) {
      const v = (256 / 4) * i;
      ['M0,' + v + ' L256,' + v, 'M' + v + ',0 L' + v + ',256'].forEach(d => {
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        line.setAttribute('d', d);
        line.setAttribute('stroke', '#222');
        line.setAttribute('stroke-width', '1');
        svg.appendChild(line);
      });
    }

    // diagonal de referência
    const diag = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    diag.setAttribute('d', 'M0,256 L256,0');
    diag.setAttribute('stroke', '#333');
    diag.setAttribute('stroke-width', '1');
    svg.appendChild(diag);

    // curva
    const sorted = [...ch.points].sort((a, b) => a[0] - b[0]);
    const d = sorted.map((p, i) =>
      (i === 0 ? 'M' : 'L') + p[0] + ',' + (256 - p[1])
    ).join(' ');

    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', d);
    path.setAttribute('stroke', ch.color);
    path.setAttribute('stroke-width', '2');
    path.setAttribute('fill', 'none');
    svg.appendChild(path);

    // pontos arrastáveis
    ch.points.forEach((p, idx) => {
      const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
      circle.setAttribute('cx', p[0]);
      circle.setAttribute('cy', 256 - p[1]);
      circle.setAttribute('r', '5');
      circle.setAttribute('fill', ch.color);
      circle.setAttribute('cursor', 'grab');

      circle.addEventListener('mousedown', (e) => {
        e.preventDefault();
        draggingPoint = idx;
      });

      circle.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        if (idx !== 0 && idx !== ch.points.length - 1) {
          ch.points.splice(idx, 1);
          render();
          Canvas.applyLUT();
        }
      });

      svg.appendChild(circle);
    });
  }

  svg.addEventListener('click', (e) => {
    if (draggingPoint !== null) return;
    const [x, y] = getSVGCoords(e);
    channels[activeChannel].points.push([x, y]);
    render();
    Canvas.applyLUT();
  });

  svg.addEventListener('mousemove', (e) => {
    if (draggingPoint === null) return;
    if (dragRaf) return;
    dragRaf = true;

    requestAnimationFrame(() => {
      const [x, y] = getSVGCoords(e);
      const ch = channels[activeChannel];

      if (draggingPoint === 0) {
        ch.points[0] = [0, y];
      } else if (draggingPoint === ch.points.length - 1) {
        ch.points[draggingPoint] = [255, y];
      } else {
        ch.points[draggingPoint] = [x, y];
      }

      render();
      Canvas.applyLUT();
      dragRaf = false;
    });
  });

  window.addEventListener('mouseup', () => { draggingPoint = null; });

  document.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      activeChannel = tab.dataset.channel;
      render();
    });
  });

  function getChannels() { return channels; }

  return { render, getAllLUTs, getChannels };
})();