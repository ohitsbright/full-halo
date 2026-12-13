// Copies MediaPipe's face-model runtime into public/ so the app serves it itself (no extra CDN).
import { cpSync, mkdirSync } from 'node:fs';
mkdirSync('public/mediapipe', { recursive: true });
cpSync('node_modules/@mediapipe/tasks-vision/wasm', 'public/mediapipe', { recursive: true });
console.log('Copied MediaPipe wasm to public/mediapipe');
