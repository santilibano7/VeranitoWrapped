import { mascot } from './art';

let ctx: AudioContext | undefined,
  tick = 0,
  timer = 0;
export function toggleMusic() {
  if (timer) {
    clearInterval(timer);
    timer = 0;
    void ctx?.close();
    ctx = undefined;
    return false;
  }
  const ac = (ctx = new AudioContext());
  void ac.resume();
  function note(n: number, len: number, vol: number) {
    const o = ac.createOscillator(),
      g = ac.createGain(),
      t = ac.currentTime;
    o.type = 'triangle';
    o.frequency.value = 440 * 2 ** ((n - 69) / 12);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g).connect(ac.destination);
    o.start();
    o.stop(t + len);
  }
  function play() {
    const n = tick++ % 32;
    const line = [
      76, 79, 0, 81, 0, 79, 76, 72, 74, 0, 74, 76, 0, 71, 0, 67, 69, 72, 0, 76, 79, 0, 76, 72, 74, 0, 69, 0,
      71, 74, 0, 79,
    ];
    if (n % 4 === 0) note([41, 48, 40, 47, 38, 45, 43, 50][n / 4], 0.56, 0.09);
    if (n % 4 === 2 || n % 8 === 5)
      [
        [57, 60, 64],
        [55, 59, 62],
        [53, 57, 60],
        [55, 59, 65],
      ][n >> 3].forEach((x) => note(x, 0.24, 0.022));
    if (line[n]) note(line[n], 0.45, 0.036);
  }
  play();
  timer = window.setInterval(play, 225);
  return true;
}

export async function makeCard(
  year: number,
  name: string,
  award: string,
  value: string,
  detail: string,
  accent: string,
  cut: string,
  stat: string,
) {
  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1440;
  const c = canvas.getContext('2d')!,
    ink = '#102340',
    paper = '#fff9e5';
  const pic = new Image();
  pic.src =
    'data:image/svg+xml;charset=utf-8,' +
    encodeURIComponent(mascot(accent).replace('<svg ', '<svg width="840" height="680" '));
  await Promise.all([
    pic.decode(),
    document.fonts.load('100px "Lilita One"'),
    document.fonts.load('700 100px "Oleo Script"'),
    document.fonts.load('800 40px DM'),
  ]);
  c.fillStyle = '#99def9';
  c.fillRect(0, 0, 1080, 1440);
  c.fillStyle = '#44d7d8';
  c.fillRect(0, 580, 1080, 860);
  c.fillStyle = paper;
  c.beginPath();
  c.moveTo(0, 810);
  c.quadraticCurveTo(200, 770, 540, 810);
  c.quadraticCurveTo(840, 848, 1080, 790);
  c.lineTo(1080, 1440);
  c.lineTo(0, 1440);
  c.fill();
  c.drawImage(pic, 190, 230, 700, 567);
  c.textAlign = 'center';
  function line(s: string, y: number, font: string, color = ink) {
    c.fillStyle = color;
    c.font = font;
    c.fillText(s, 540, y, 966);
  }
  line('VERANITO   /   WRAPPED ' + year, 112, '900 45px DM');
  line(award, 222, '90px "Lilita One"');
  for (const [x, y] of [
    [152, 458],
    [913, 370],
    [130, 687],
    [955, 716],
  ]) {
    c.fillStyle = paper;
    c.beginPath();
    for (let j = 0; j < 8; j++) {
      const r = j % 2 ? 10 : 38;
      c.lineTo(x + Math.cos((j * Math.PI) / 4) * r, y + Math.sin((j * Math.PI) / 4) * r);
    }
    c.fill();
  }
  line(name, 958, '700 160px "Oleo Script"', '#f15236');
  line(value, 1128, '146px "Lilita One"');
  line(detail, 1214, '800 50px DM');
  line(stat, 1292, '800 40px DM', '#1d5367');
  line('Hasta el ' + cut + '    ·    Veranito', 1380, '750 32px DM');
  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject()), 'image/png'),
  );
}
