const Presets = (() => {
  const KEY = 'lut-editor-presets';

  function save() {
    const name = prompt('Nome do preset:');
    if (!name) return;

    const presets = load();
    presets[name] = Curves.getChannels();

    // deep copy pra não salvar referência
    const toSave = {};
    for (const ch in presets[name]) {
      toSave[ch] = {
        points: presets[name][ch].points.map(p => [...p]),
        color: presets[name][ch].color
      };
    }
    presets[name] = toSave;

    localStorage.setItem(KEY, JSON.stringify(presets));
    alert('Preset "' + name + '" salvo.');
  }

  function load() {
    try {
      return JSON.parse(localStorage.getItem(KEY)) || {};
    } catch {
      return {};
    }
  }

  function loadIntoEditor() {
    const presets = load();
    const names = Object.keys(presets);

    if (names.length === 0) {
      alert('Nenhum preset salvo.');
      return;
    }

    const name = prompt('Qual preset?\n' + names.join('\n'));
    if (!name || !presets[name]) return;

    const channels = Curves.getChannels();
    for (const ch in presets[name]) {
      channels[ch].points = presets[name][ch].points.map(p => [...p]);
    }

    Curves.render();
    Canvas.applyLUT();
  }

  return { save, loadIntoEditor };
})();