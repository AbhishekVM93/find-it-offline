import { findMatch, grid, signature } from './matcher.mjs';

const element = id => document.getElementById(id);
const stage = element('stage');
const video = element('video');
const source = document.createElement('canvas');
const sample = document.createElement('canvas');
const view = stage.getContext('2d');
const frame = source.getContext('2d');
const sampler = sample.getContext('2d', { willReadFrequently: true });
sample.width = sample.height = grid;
const key = 'find-it-offline-v1';
let saved = { name: '', references: [], sighting: null };
try {
  saved = JSON.parse(localStorage.getItem(key)) ?? saved;
} catch {
  element('status').textContent = 'Saved data could not be loaded.';
}

let media;
let picture;
let scanning = false;
let ready = false;
let candidate;
let lastScan = 0;
let inputRequest = 0;

function report(message) {
  if (element('status').textContent !== message) element('status').textContent = message;
}

function persist(next) {
  try {
    localStorage.setItem(key, JSON.stringify(next));
    saved = next;
    refresh();
    return true;
  } catch {
    report('Could not save on this device. Check browser storage settings.');
    return false;
  }
}

function refresh() {
  element('references').textContent = saved.references.length
    ? `${saved.name} · ${saved.references.length}/5 reference photos`
    : 'For better matching, capture the item from several angles.';
  element('name').disabled = saved.references.length > 0;
  element('save').disabled = !ready || scanning || saved.references.length >= 5;
  element('scan').disabled = !scanning && (!ready || !saved.references.length);
  element('scan').textContent = scanning ? 'Stop scan' : 'Find now';
  element('confirm').disabled = !candidate;
  element('reset').disabled = !saved.references.length;
  const sighting = saved.sighting;
  element('last').hidden = !sighting;
  if (sighting) element('last').src = sighting.image;
  else element('last').removeAttribute('src');
  element('history').textContent = sighting
    ? [saved.name, sighting.room, new Date(sighting.time).toLocaleString()].filter(Boolean).join(' · ')
    : 'No confirmed sightings yet.';
}

function describe(x, y, size) {
  sampler.drawImage(source, x, y, size, size, 0, 0, grid, grid);
  return signature(sampler.getImageData(0, 0, grid, grid).data);
}

function center() {
  const size = Math.round(Math.min(stage.width, stage.height) * 0.4);
  return { x: (stage.width - size) / 2, y: (stage.height - size) / 2, size };
}

function drawBox(box, color) {
  view.strokeStyle = color;
  view.lineWidth = 3;
  view.strokeRect(box.x, box.y, box.size, box.size);
}

function drawFrame(timestamp) {
  const input = picture ?? (media && video.readyState >= 2 ? video : null);
  if (input) {
    const width = input instanceof HTMLVideoElement ? video.videoWidth : picture.width;
    const height = input instanceof HTMLVideoElement ? video.videoHeight : picture.height;
    if (!ready) {
      const scale = 320 / Math.max(width, height);
      stage.width = source.width = Math.max(1, Math.round(width * scale));
      stage.height = source.height = Math.max(1, Math.round(height * scale));
      ready = true;
      refresh();
    }
    frame.drawImage(input, 0, 0, source.width, source.height);
    view.drawImage(source, 0, 0);
    if (scanning && timestamp - lastScan >= 650) {
      lastScan = timestamp;
      const match = findMatch(source.width, source.height, saved.references, describe);
      // This is a heuristic similarity threshold. Calibrate it with phone footage.
      if (match?.score >= 0.9) {
        const hadCandidate = Boolean(candidate);
        drawBox(match, '#d2f694');
        candidate = { ...match, image: stage.toDataURL('image/jpeg', 0.78) };
        if (!hadCandidate) navigator.vibrate?.(120);
        report('Possible match. Confirm if this is your item.');
      } else {
        candidate = null;
        report('No strong match. Move slowly or change the angle.');
      }
      refresh();
    }
    if (scanning && candidate) drawBox(candidate, '#d2f694');
    if (!scanning) drawBox(center(), '#ffffff');
  }
  requestAnimationFrame(drawFrame);
}

function stopMedia() {
  media?.getTracks().forEach(track => track.stop());
  media = null;
  video.srcObject = null;
}

function resetView() {
  ready = scanning = false;
  candidate = null;
  refresh();
}

element('camera').onclick = async () => {
  const request = ++inputRequest;
  const button = element('camera');
  button.disabled = true;
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' } } });
    if (request !== inputRequest) {
      stream.getTracks().forEach(track => track.stop());
      return;
    }
    stopMedia();
    picture?.close();
    picture = null;
    resetView();
    media = stream;
    video.srcObject = stream;
    await video.play();
    if (request !== inputRequest) return;
    report('Camera ready.');
  } catch {
    if (request !== inputRequest) return;
    stopMedia();
    if (!picture) resetView();
    report('Camera unavailable. Allow camera access on HTTPS or open a photo.');
  } finally {
    button.disabled = false;
  }
};

element('photo').onchange = async event => {
  const file = event.target.files[0];
  event.target.value = '';
  if (!file) return;
  const request = ++inputRequest;
  try {
    const image = await createImageBitmap(file);
    if (request !== inputRequest) {
      image.close();
      return;
    }
    stopMedia();
    picture?.close();
    picture = image;
    resetView();
    report('Photo ready.');
  } catch {
    if (request === inputRequest) report('This photo could not be opened.');
  }
};

element('save').onclick = () => {
  const name = element('name').value.trim();
  if (!name) {
    report('Enter an item name first.');
    element('name').focus();
    return;
  }
  const { x, y, size } = center();
  if (persist({ ...saved, name, references: [...saved.references, describe(x, y, size)] })) {
    report('Reference saved.');
  }
};

element('scan').onclick = () => {
  scanning = !scanning;
  candidate = null;
  report(scanning ? 'Searching for your item…' : 'Scan stopped.');
  refresh();
};

element('confirm').onclick = () => {
  if (!candidate) return;
  const sighting = { image: candidate.image, room: element('room').value.trim(), time: Date.now() };
  if (persist({ ...saved, sighting })) {
    scanning = false;
    candidate = null;
    report('Last sighting saved on this device.');
    refresh();
  }
};

element('reset').onclick = () => {
  if (!window.confirm('Clear your item, its references and the last sighting?')) return;
  if (persist({ name: '', references: [], sighting: null })) {
    scanning = false;
    candidate = null;
    element('name').value = '';
    report('Item cleared.');
    refresh();
  }
};

window.addEventListener('pagehide', () => {
  inputRequest++;
  if (!media) return;
  stopMedia();
  resetView();
  view.clearRect(0, 0, stage.width, stage.height);
  report('Start your camera or open a photo.');
});
element('name').value = saved.name;
refresh();
requestAnimationFrame(drawFrame);
const offline = element('offline');
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js')
    .then(() => navigator.serviceWorker.ready)
    .then(() => { offline.textContent = 'Ready to reopen offline.'; })
    .catch(() => { offline.textContent = 'Offline setup failed. Reopen online to retry.'; });
} else {
  offline.textContent = 'Offline setup requires a supported browser on HTTPS or localhost.';
}
