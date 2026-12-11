// Yahan apni settings badlo. Baaki files ko chhune ki zaroorat nahi.
window.FC_CONFIG = {
  handle: '@the_abhinav_arc',                                   // video par watermark aur caption me
  instagram: 'https://www.instagram.com/the_abhinav_arc/',      // follow button ka link
  hashtag: '#FormCheck',

  // Body tracker files. Pehle free CDN se load hoti hain (GitHub ki bandwidth bachti hai),
  // CDN na chale to isi website ke "vendor" folder se.
  cdn: {
    bundle: 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.3.0/vision_bundle.js',
    wasm: 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.3.0/wasm',
    model: 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_full/float16/latest/pose_landmarker_full.task'
  },
  local: {
    bundle: 'vendor/vision_bundle.js',
    wasm: 'vendor/wasm',
    model: 'vendor/pose_landmarker_full.task'
  }
};
