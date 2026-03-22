document.addEventListener('DOMContentLoaded', () => {

  // inicializa a curva
  Curves.render();

  // upload de imagem
  document.getElementById('file-input').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    Canvas.loadImage(file);
  });

  // exportar .cube
  document.getElementById('export-btn').addEventListener('click', () => {
    LUT.exportFile();
  });

  // salvar preset
  document.getElementById('save-preset').addEventListener('click', () => {
    Presets.save();
  });

  // carregar preset
  document.getElementById('load-preset').addEventListener('click', () => {
    Presets.loadIntoEditor();
  });

});