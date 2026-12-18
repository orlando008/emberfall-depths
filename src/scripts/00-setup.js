'use strict';
// ================= Setup =================
const cv = document.getElementById('c');
const ctx = cv.getContext('2d');
let VW = 0, VH = 0, DPR = 1, T = 48;
function resize() {
  DPR = window.devicePixelRatio || 1;
  VW = innerWidth; VH = innerHeight;
  cv.width = Math.floor(VW * DPR); cv.height = Math.floor(VH * DPR);
  T = Math.max(24, Math.min(96, Math.round(Math.min(VW / (VW < 830 ? 10 : 19), VH / (VH < 560 ? 11 : 13)) / 8) * 8));
}
addEventListener('resize', resize); resize();

const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const pick = a => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// Pixel artwork. Symbols share materials across the hero, creatures and loot.
