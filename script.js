// Countdown to January 1, 2027 (your device's local time)
const newYear = new Date(2027, 0, 1, 0, 0, 0).getTime();
const $ = (id) => document.getElementById(id);

function updateCountdown() {
  const now = Date.now();
  const distance = newYear - now;

  if (distance <= 0) {
    $('countdown-heading').textContent = 'HAPPY NEW YEAR 2027!';
    $('countdown').innerHTML = '<div class="time-box" style="grid-column:1/-1"><span>🎉 2027 🎉</span><small>Let the celebration begin</small></div>';
    launchFireworkBurst();
    return;
  }
  $('days').textContent = String(Math.floor(distance / 86400000)).padStart(2, '0');
  $('hours').textContent = String(Math.floor((distance % 86400000) / 3600000)).padStart(2, '0');
  $('minutes').textContent = String(Math.floor((distance % 3600000) / 60000)).padStart(2, '0');
  $('seconds').textContent = String(Math.floor((distance % 60000) / 1000)).padStart(2, '0');
}
updateCountdown();
setInterval(updateCountdown, 1000);

// Fireworks canvas animation
const canvas = $('fireworks');
const ctx = canvas.getContext('2d');
let width, height, particles = [], rockets = [];
function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  width = window.innerWidth; height = window.innerHeight;
  canvas.width = width * dpr; canvas.height = height * dpr;
  canvas.style.width = width + 'px'; canvas.style.height = height + 'px';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener('resize', resize);
resize();

const colors = ['#f7d889', '#ff8f70', '#bca7ff', '#83e6d1', '#ffffff'];
function burst(x, y) {
  const color = colors[Math.floor(Math.random() * colors.length)];
  const count = 55 + Math.floor(Math.random() * 35);
  for (let i = 0; i < count; i++) {
    const angle = Math.PI * 2 * i / count;
    const speed = 1.2 + Math.random() * 4;
    particles.push({ x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
      alpha: 1, decay: .008 + Math.random() * .012, color, radius: 1 + Math.random() * 1.7 });
  }
}
function launchFireworkBurst() {
  burst(width * (.2 + Math.random() * .6), height * (.15 + Math.random() * .45));
}
function animate() {
  ctx.clearRect(0, 0, width, height);
  particles = particles.filter(p => p.alpha > 0);
  for (const p of particles) {
    p.x += p.vx; p.y += p.vy; p.vy += .025; p.vx *= .992; p.vy *= .992; p.alpha -= p.decay;
    ctx.globalAlpha = Math.max(0, p.alpha); ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  requestAnimationFrame(animate);
}
animate();
setInterval(() => {
  if (Math.random() > .25) launchFireworkBurst();
}, 1500);

// Wish popup
const modal = $('wish-modal');
function openModal() { modal.classList.add('show'); modal.setAttribute('aria-hidden', 'false'); }
function closeModal() { modal.classList.remove('show'); modal.setAttribute('aria-hidden', 'true'); }
$('wish-button').addEventListener('click', openModal);
$('close-modal').addEventListener('click', closeModal);
modal.addEventListener('click', (event) => { if (event.target === modal) closeModal(); });
document.addEventListener('keydown', (event) => { if (event.key === 'Escape') closeModal(); });
$('celebrate-button').addEventListener('click', () => {
  for (let i = 0; i < 5; i++) setTimeout(launchFireworkBurst, i * 180);
  closeModal();
});

// Optional gentle synthesized chime; audio starts only after the visitor clicks.
let audioContext = null;
let soundOn = false;
let chimeTimer = null;
function playChime() {
  if (!soundOn) return;
  audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
  const notes = [523.25, 659.25, 783.99];
  notes.forEach((frequency, index) => {
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = 'sine';
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(.0001, audioContext.currentTime + index * .16);
    gain.gain.exponentialRampToValueAtTime(.045, audioContext.currentTime + index * .16 + .03);
    gain.gain.exponentialRampToValueAtTime(.0001, audioContext.currentTime + index * .16 + .42);
    oscillator.connect(gain); gain.connect(audioContext.destination);
    oscillator.start(audioContext.currentTime + index * .16);
    oscillator.stop(audioContext.currentTime + index * .16 + .45);
  });
}
$('sound-button').addEventListener('click', async () => {
  soundOn = !soundOn;
  $('sound-button').textContent = soundOn ? '♫ Sound: On' : '♫ Sound: Off';
  $('sound-button').setAttribute('aria-pressed', String(soundOn));
  if (soundOn) {
    audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
    if (audioContext.state === 'suspended') await audioContext.resume();
    playChime();
    chimeTimer = setInterval(playChime, 5000);
  } else {
    clearInterval(chimeTimer);
  }
});
