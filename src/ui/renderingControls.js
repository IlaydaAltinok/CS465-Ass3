const get = id => document.getElementById(id);

function slider(group, id, title, min, max, value, step = 1) {
  const label = document.createElement('label');
  label.htmlFor = id;
  label.textContent = title;
  const output = document.createElement('output');
  label.append(output);
  const input = document.createElement('input');
  Object.assign(input, {type: 'range', id, min, max, step, defaultValue: value});
  get(group).append(label, input);
}

export function setupControls(onChange, upload) {
  slider('grid', 'steps', 'Izgara sıklığı', 8, 64, 32, 4);
  slider('repeat', 'u', 'U tekrarı', 1, 8, 2);
  slider('repeat', 'v', 'V tekrarı', 1, 8, 1);
  slider('material', 'ambient', 'Ortam ışığı', 0, 1, 0.18, 0.01);
  slider('material', 'diffuse', 'Yayınık yansıma', 0, 1, 0.8, 0.01);
  slider('material', 'specular', 'Aynasal yansıma', 0, 1, 0.7, 0.01);
  slider('material', 'shine', 'Parlaklık üssü', 1, 128, 48);
  slider('light', 'x', 'X', -8, 8, -3, 0.1);
  slider('light', 'y', 'Y', -8, 8, 4, 0.1);
  slider('light', 'z', 'Z', -8, 8, 5, 0.1);

  const form = get('controls');
  const number = id => get(id).valueAsNumber;
  function refresh() {
    const mode = form.elements.mode.value;
    get('shaded').disabled = mode === 'wireframe';
    get('mapping').disabled = !get('mapped').checked;
    for (const input of form.querySelectorAll('[type=range]')) {
      input.labels[0].querySelector('output').value = input.value;
    }
    onChange({
      mode, steps: number('steps'),
      color: get('color').value.slice(1).match(/../g).map(hex => parseInt(hex, 16) / 255),
      light: ['x', 'y', 'z'].map(number),
      ambient: number('ambient'), diffuse: number('diffuse'),
      specular: number('specular'), shine: number('shine'),
      mapped: get('mapped').checked, texture: get('texture').value,
      repeat: [number('u'), number('v')]
    });
  }
  const file = get('file');
  const texture = get('texture');
  const feedback = get('feedback');
  function applyTexture() {
    const pattern = ['checker', 'waves'].includes(texture.value);
    get('u').value = pattern ? 2 : 1;
    get('v').value = 1;
    get('color').value = pattern ? '#63e6c2' : '#ffffff';
    refresh();
  }
  file.addEventListener('change', async () => {
    const image = file.files[0];
    if (!image) return;
    file.disabled = texture.disabled = true;
    feedback.textContent = 'Görsel okunuyor…';
    try {
      await upload(image);
      texture.querySelector('[value=custom]').disabled = false;
      if (file.files[0] === image) {
        texture.value = 'custom';
        feedback.textContent = '';
        applyTexture();
      }
    } catch (error) {
      file.value = '';
      feedback.textContent = error.name === 'EncodingError'
        ? 'Görsel okunamadı. PNG, JPEG veya WebP seç.' : error.message;
    } finally {
      file.disabled = texture.disabled = false;
    }
  });
  form.addEventListener('input', event => {
    if (event.target === texture) applyTexture();
    else if (event.target !== file) refresh();
  });
  form.addEventListener('reset', () => {
    feedback.textContent = '';
    queueMicrotask(refresh);
  });
  refresh();
}
