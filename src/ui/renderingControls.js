const get = id => document.getElementById(id);

const presets = [
  {name: 'Normal', color: '#ffffff', ambient: .2, diffuse: .75, specular: .25, shine: 32, strength: 0, metal: 0},
  {name: 'Jade', color: '#63e6c2', ambient: .18, diffuse: .8, specular: .7, shine: 48, strength: .24, metal: 0},
  {name: 'Gold', color: '#ffbf55', ambient: .21, diffuse: .72, specular: .88, shine: 92, strength: .78, metal: 1},
  {name: 'Chrome', color: '#e7efff', ambient: .14, diffuse: .55, specular: 1, shine: 120, strength: .92, metal: 1},
  {name: 'Ceramic', color: '#f5eade', ambient: .26, diffuse: .72, specular: .65, shine: 80, strength: .16, metal: 0},
  {name: 'Matte', color: '#e57c60', ambient: .24, diffuse: .8, specular: .05, shine: 8, strength: 0, metal: 0}
];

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
  slider('axes', 'sizeX', 'X half-width', .2, 3, 1.7, .05);
  slider('axes', 'sizeY', 'Y half-height', .2, 3, .85, .05);
  slider('axes', 'sizeZ', 'Z half-depth', .2, 3, 1.4, .05);
  slider('tube', 'ring', 'Major / tube radius', 1.05, 5, 2, .05);
  slider('exponents', 'latitude', 'Latitude exponent', .2, 3, .65, .05);
  slider('exponents', 'longitude', 'Longitude exponent', .2, 3, 1.2, .05);
  slider('grid', 'steps', 'Grid density', 8, 64, 32, 4);
  slider('repeat', 'u', 'U repeat', 1, 8, 2);
  slider('repeat', 'v', 'V repeat', 1, 8, 1);
  slider('material', 'ambient', 'Ambient', 0, 1, 0.18, 0.01);
  slider('material', 'diffuse', 'Diffuse', 0, 1, 0.8, 0.01);
  slider('material', 'specular', 'Specular', 0, 1, 0.7, 0.01);
  slider('material', 'shine', 'Shininess', 1, 128, 48);
  slider('material', 'metal', 'Metallic tint', 0, 1, 0, .01);
  slider('reflection', 'strength', 'Reflection strength', 0, 1, .24, .01);
  slider('reflection', 'angle', 'Rotation (°)', 0, 360, 0);
  slider('light', 'x', 'X', -8, 8, -3, 0.1);
  slider('light', 'y', 'Y', -8, 8, 4, 0.1);
  slider('light', 'z', 'Z', -8, 8, 5, 0.1);

  const form = get('controls');
  for (const {name, ...values} of presets) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = name;
    button.style.setProperty('--tint', values.color);
    button.addEventListener('click', () => {
      for (const [key, value] of Object.entries(values)) get(key).value = value;
      get('reflect').checked = values.strength > 0;
      refresh();
    });
    get('presets').append(button);
  }
  const number = id => get(id).valueAsNumber;
  function refresh() {
    const surface = form.elements.surface.value;
    const torus = surface === 'toroid';
    get('tube').hidden = !torus;
    get('number').textContent = torus ? '02' : '01';
    get('object').textContent = torus ? 'Toroid' : 'Ellipsoid';
    const mode = form.elements.mode.value;
    get('shaded').disabled = mode === 'wireframe';
    get('presets').hidden = mode === 'wireframe';
    get('environment').disabled = !get('reflect').checked;
    get('badge').textContent = mode;
    get('hex').textContent = get('color').value.toUpperCase();
    presets.forEach(({name, ...values}, i) => {
      const match = Object.entries(values).every(([key, value]) => get(key).value === String(value));
      get('presets').children[i].setAttribute('aria-pressed', match && get('reflect').checked === (values.strength > 0));
    });
    get('mapping').disabled = !get('mapped').checked;
    for (const input of form.querySelectorAll('[type=range]')) {
      input.labels[0].querySelector('output').value = input.value;
      input.style.setProperty('--fill', 100 * (input.valueAsNumber - input.min) / (input.max - input.min) + '%');
    }
    onChange({
      mode,
      geometry: {
        surface, steps: number('steps'), ring: number('ring'),
        x: number('sizeX'), y: number('sizeY'), z: number('sizeZ'),
        latitude: number('latitude'), longitude: number('longitude')
      },
      environment: get('scene').value, angle: number('angle'), metal: number('metal'),
      reflection: get('reflect').checked ? number('strength') : 0,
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
    feedback.textContent = 'Loading image…';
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
        ? 'Could not read the image. Choose a PNG, JPEG or WebP file.' : error.message;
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
