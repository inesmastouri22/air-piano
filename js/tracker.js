// Webcam and hand tracking with MediaPipe Hands. Everything runs in the browser: no picture is uploaded.
const FILES = { 'hands_solution_simd_wasm_bin.wasm': 6026259, 'hands_solution_packed_assets.data': 4326731, 'hand_landmark_full.tflite': 5478688 };
const loaded = {};
let model, stream, session = 0, report = () => {};

// MediaPipe downloads its own files, so hand it the ones already fetched with a progress count.
const browserFetch = window.fetch.bind(window);
window.fetch = (url, options) => {
  const name = String(url?.url || url).split('/').pop(), file = loaded[name];
  if (!file) return browserFetch(url, options);
  const type = name.endsWith('wasm') ? 'application/wasm' : 'application/octet-stream';
  return Promise.resolve(new Response(file.slice(0), { headers: { 'Content-Type': type } }));
};

async function loadModel(say) {
  if (model) return;
  const total = Object.values(FILES).reduce((a, b) => a + b);
  let bytes = 0;
  for (const name in FILES) {
    if (loaded[name]) continue;
    const response = await browserFetch('hands/' + name);
    if (!response.ok) throw Error(`${name}: ${response.status}`);
    const reader = response.body.getReader(), chunks = [];
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(value);
      bytes += value.length;
      say(`Loading hand tracking: ${Math.min(99, Math.round(100 * bytes / total))}%`);
    }
    loaded[name] = await new Blob(chunks).arrayBuffer();
  }
  say('Starting hand tracking');
  const hands = new window.Hands({ locateFile: name => 'hands/' + name });
  hands.setOptions({ maxNumHands: 2, modelComplexity: 1, minDetectionConfidence: .6, minTrackingConfidence: .6 });
  hands.onResults(result => report(result.multiHandLandmarks || []));
  await hands.initialize();
  model = hands;
}

export async function startCamera(video, { say, onHands, onError }) {
  if (!navigator.mediaDevices) throw Object.assign(Error('No camera'), { name: 'NotFoundError' });
  const id = ++session;
  report = hands => { if (id === session) onHands(hands); };
  stream = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 960 }, height: { ideal: 540 }, frameRate: { ideal: 60, min: 24 }, facingMode: 'user' } })
    .catch(e => { if (e.name === 'OverconstrainedError') return navigator.mediaDevices.getUserMedia({ video: true }); throw e; });
  video.srcObject = stream;
  await video.play();
  await loadModel(say);
  (async () => {
    let shown = -1;
    while (id === session) {
      if (video.readyState > 1 && video.currentTime !== shown) {
        shown = video.currentTime;
        try { await model.send({ image: video }); } catch (error) { if (id === session) onError(error); return; }
      }
      await new Promise(requestAnimationFrame);
    }
  })();
}

export function stopCamera() {
  session++;
  stream?.getTracks().forEach(t => t.stop());
  stream = null;
}
