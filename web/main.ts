import '@fontsource/oleo-script/latin-700.css';
import '@fontsource/lilita-one/latin-400.css';
import './style.css';
import gsap from 'gsap';
import {
  createElement,
  ArrowRight,
  ArrowLeft,
  Info,
  Volume2,
  VolumeX,
  X,
  Users,
  Menu,
  RotateCcw,
  Share2,
  Download,
  House,
  Check,
  ChevronRight,
  Sparkles,
  Sun,
  IceCreamCone,
  Palmtree,
  Cherry,
  Glasses,
  Shell,
  Citrus,
  Sailboat,
  Fish,
  Flower2,
  type IconNode,
} from 'lucide';
import { mascot, world } from './art';
import { makeCard, toggleMusic } from './media';
import { timeline } from './timeline';
import { loadWrapped, type Wrapped } from './data';

function mount(d: Wrapped) {
  const app = document.querySelector('main')!,
    dialog = document.querySelector('dialog')!;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const icons = [Sun, IceCreamCone, Palmtree, Cherry, Glasses, Shell, Citrus, Sailboat, Fish, Flower2];
  const colors = [
    '#ff7896',
    '#a796fa',
    '#ff814a',
    '#ff78b0',
    '#92d467',
    '#ffa754',
    '#fc7076',
    '#90abff',
    '#8ad380',
    '#ee8bff',
  ];
  const fmt = (n: number) => new Intl.NumberFormat('es-AR').format(n);
  const date = (s: string) => s.slice(0, 10).split('-').reverse().join('/');
  const cut = date(d.cutoff);
  const stamp = (s: string) => date(s).slice(0, 5) + ' · ' + s.slice(11, 16);
  const safe = (s: string) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
  const monthNames =
    'Enero Febrero Marzo Abril Mayo Junio Julio Agosto Septiembre Octubre Noviembre Diciembre'.split(' ');
  const icon = (i: IconNode) => createElement(i, { 'aria-hidden': 'true', 'stroke-width': 2.4 }).outerHTML;
  const round = (id: string, label: string, i: IconNode) =>
    `<button class="circle" data-go="${id}" aria-label="${label}">${icon(i)}</button>`;
  const btn = (id: string, label: string, i: IconNode = ArrowRight, style = 'pill') =>
    `<button class="${style}" data-go="${id}">${label}${icon(i)}</button>`;
  const heading = (text: string) => `<h2>${text}</h2>`;
  const kicker = (s: string) => `<div class="kicker">${s}</div>`;
  const big = (n: number, s = '') => `<div class="big"><span data-value="${n}">${fmt(n)}</span>${s}</div>`;
  type Quote = (typeof d.final)[number];
  function quote(q: Quote) {
    return `<figure><blockquote>“${safe(q.text)}”</blockquote><figcaption>${q.name} · ${stamp(q.stamp)}</figcaption></figure>`;
  }
  let screen = 'home',
    who = -1,
    pos = 0,
    month = d.months.findIndex((x) => x.total === Math.max(...d.months.map((y) => y.total))),
    mode = 0,
    rename = 0;
  let music = false,
    ctx: gsap.Context | undefined,
    card: Promise<Blob> | undefined;
  let word = 0;
  let answers: Record<string, number> = {};
  const person = () => d.people[who];
  const tint = () => colors[who] || colors[0];
  const sound = () =>
    typeof AudioContext === 'function'
      ? round('sound', music ? 'Silenciar música' : 'Activar música', music ? Volume2 : VolumeX)
      : '';
  const top = (a: string) => `<header>${a}${sound()}</header>`;
  const paces = [
    'count',
    'self',
    'months',
    'habit',
    'ranking',
    'names',
    'memory',
    'guess',
    'emoji',
    'turns',
    'bonus',
    'festival',
    'encore',
    'award',
    'card',
  ];
  const group = [
    'count',
    'months',
    'record',
    'ranking',
    'names',
    'decree',
    'words',
    'guess',
    'emoji',
    'festival',
    'encore',
    'credits',
    'card',
  ];
  const series = () => (who < 0 ? group : paces);
  const current = () => series()[pos];
  const logo = `<h1 aria-label="Veranito Wrapped ${d.year}"><svg viewBox="0 0 560 245" aria-hidden="true">
<g transform="rotate(-6 280 123)"><g font-family="Oleo Script" font-weight="700" font-size="147" text-anchor="middle" stroke-linejoin="round">
<text x="277" y="152" stroke="#102340" stroke-width="21" fill="#102340">Veranito</text>
<text x="277" y="143" fill="#ff583b" paint-order="stroke" stroke="#fff9e5" stroke-width="16">Veranito</text>
</g><g font-family="Lilita One" font-size="57" fill="#102340"><text x="84" y="213">WRAPPED</text>
<g transform="translate(1 4) rotate(5 411 190)"><rect x="352" y="164" width="129" height="59" rx="14" fill="#102340"/><rect x="352" y="159" width="129" height="59" rx="14" fill="#ffda38" stroke="#102340" stroke-width="4"/><text x="363" y="205" font-size="48">${d.year}</text></g></g>
<path d="M60 191L40 184M58 203L43 207M500 178l15-8M502 191l21 2" stroke="#102340" stroke-width="6" stroke-linecap="round"/></g></svg></h1>`;

  function home() {
    return `${world(true)}${top(round('info', 'Acerca del Wrapped', Info))}<section class="cover">
  ${logo}<div class="float">${mascot()}</div>
  <div class="actions">${btn('choose', 'Empezar mi Wrapped')}${btn('group', 'Ver el del grupo', Users, 'link')}</div>
  </section>`;
  }
  function selector() {
    return `${world()}${top(round('home', 'Volver a la portada', ArrowLeft))}<section class="choose">
  ${kicker('Veranito • ' + d.year)}<h2>¿Quién sos?</h2><p>Elegí tu nombre para ver tu historia.</p>
  <div class="people">${d.people.map((p, i) => `<button data-go="p${i}" style="--t:${colors[i]}"><i>${icon(icons[i])}</i><span>${p.name}${p.full.split(' ')[0] !== p.name ? `<small>${p.full.split(' ')[0]}</small>` : ''}</span></button>`).join('')}</div>
  ${btn('group', 'Ver el del grupo', Users, 'link')}</section>`;
  }
  function calendar() {
    const max = Math.max(...d.months.map((x) => x.total)),
      m = d.months[month];
    return (
      kicker('El año, mes a mes') +
      `<h2>${monthNames[month]}</h2><p><b>${fmt(m.total)} mensajes</b> · ${m.total === max ? 'El mes récord' : month === 11 ? 'Hasta el ' + cut.slice(0, 5) : d.year}</p>
 <div class="graph">${d.months.map((x, j) => `<button aria-label="${monthNames[j]}" aria-pressed="${month === j}" data-go="m${j}"><i style="height:${(x.total / max) * 79}%"></i>${monthNames[j][0]}</button>`).join('')}</div>
 <small>Tocá una barra para viajar de mes</small><div class="news" aria-live="polite"><h3>${m.headline}</h3><p>${m.desc}</p></div>`
    );
  }
  const metrics = ['total', 'audio', 'stickers', 'polls', 'first'] as const;
  function ranking() {
    const field = metrics[mode],
      sorted = [...d.people].sort((a, b) => b[field] - a[field]);
    return (
      kicker('El ranking de rankings') +
      `<label class="select"><select aria-label="Ranking">${['Mensajes', 'Audios', 'Stickers', 'Encuestas', 'Primer mensaje del día'].map((s, i) => `<option value="${i}" ${i === mode ? 'selected' : ''}>${s}</option>`).join('')}</select></label>
 <ol>${sorted.map((x, i) => `<li class="${person() === x ? 'mine' : ''}"><span>${sorted.findIndex((y) => y[field] === x[field]) + 1}</span>${x.name}<div><i style="width:${(x[field] / sorted[0][field]) * 100}%"></i></div><b>${fmt(x[field])}</b></li>`).join('')}</ol>`
    );
  }
  function quiz(emoji = false) {
    const index = who < 0 ? 6 : (who + 3) % d.people.length;
    const q = d.people[index].quiz;
    const options = emoji
      ? ['🤣', '🚨', '🟩', '😭']
      : [0, 2, 4, 7].map((v) => d.people[(index + v) % d.people.length].name);
    const answer = emoji ? '🟩' : q.name;
    const correct = emoji ? 2 : (index + 1) % 4;
    options.splice(options.indexOf(answer), 1);
    options.splice(correct, 0, answer);
    const pick = answers[current()],
      done = pick !== undefined;
    return (
      kicker('Veranito Games • ' + (emoji ? '2 / 2' : '1 / 2')) +
      heading(emoji ? '¿Qué emoji ganó?' : '¿Quién lo dijo?') +
      (emoji
        ? '<p>El que más veces apareció en el chat.</p>'
        : `<blockquote>“${safe(q.text)}”</blockquote>`) +
      `<div class="options ${emoji ? 'emoji' : ''}">${options.map((s, i) => `<button data-go="a${i}" ${done ? 'disabled' : ''} class="${done && i === correct ? 'win' : i === pick ? 'lose' : ''}">${s}${done && i === correct ? icon(Check) : ''}</button>`).join('')}</div>
 <div aria-live="polite" class="feedback">${done ? `<h3>${pick === correct ? '¡Le pegaste!' : 'Era ' + answer}</h3><p>${emoji ? fmt(+d.emoji[0][1]) + ' cuadrados verdes. ' + fmt(d.green) + ' salieron de los ' + d.games + ' resultados de Veranito Games.' : q.name + ' · ' + stamp(q.stamp)}</p>` : '<small>Tocá una opción para descubrirlo</small>'}</div>`
    );
  }
  function individualGame() {
    const p = person(),
      { question, number, detail } = p.bonus;
    const choices = [
      Math.max(1, Math.round(number * 0.56)),
      Math.round(number * 1.43),
      Math.round(number * 1.95),
    ];
    choices.splice(who % 4, 0, number);
    const chosen = answers.bonus;
    return (
      kicker('Bonus • ' + p.name) +
      heading(question) +
      `<div class="options">${choices.map((v, i) => `<button data-go="a${i}" ${chosen === undefined ? '' : 'disabled'} class="${chosen !== undefined && v === number ? 'win' : i === chosen ? 'lose' : ''}">${fmt(v)}${chosen !== undefined && v === number ? icon(Check) : ''}</button>`).join('')}</div>
 <div aria-live="polite" class="feedback">${chosen === undefined ? '<small>¿Te acordás? Elegí una opción.</small>' : `<h3>${choices[chosen] === number ? '¡Le pegaste!' : 'Eran ' + fmt(number)}</h3><p>${safe(detail)}</p>`}</div>`
    );
  }
  function summary() {
    const p = person(),
      name = p?.name || 'Veranito',
      title = p?.title || 'El grupo que no duerme';
    const value = fmt(p?.total || d.total),
      detail = p
        ? 'mensajes · Puesto ' + (who + 1) + ' de ' + d.people.length
        : 'mensajes · ' + d.days + ' días activos';
    const score =
      Number(answers.guess === ((who < 0 ? 6 : (who + 3) % d.people.length) + 1) % 4) +
      Number(answers.emoji === 2) +
      Number(who >= 0 && answers.bonus === who % 4);
    const stat = p ? fmt(p.value) + ' ' + p.label : d.changes + ' cambios de nombre';
    card = makeCard(d.year, name, title, value, detail, tint(), cut, stat);
    card.catch(() => {});
    return `<div class="postcard">${kicker('Veranito Wrapped • ' + d.year)}<h3>${title}</h3>${mascot(tint())}<h2>${name}</h2><b>${value} ${detail}</b>${Object.keys(answers).length ? `<small>Veranito Games • ${score} de ${Object.keys(answers).length} aciertos</small>` : ''}</div>
 <div class="share">${btn('share', 'Compartir', Share2)}${round('save', 'Guardar imagen', Download)}</div>
 <div class="again">${btn('restart', 'Repetir', RotateCcw, 'link')}${btn('choose', 'Cambiar', Users, 'link')}</div><small id="status" role="status"></small>`;
  }
  function content() {
    const p = person(),
      f = d.final,
      r = d.records;
    switch (current()) {
      case 'count':
        return (
          kicker('Veranito • ' + d.year) +
          heading('El grupo mandó') +
          big(d.total) +
          '<h3>mensajes.</h3>' +
          mascot(tint()) +
          `<p>Del 1 de enero al ${cut.slice(0, 5)}, hubo charla <b>los ${d.days} días.</b> Ni un franco.</p>`
        );
      case 'self':
        return (
          kicker(p.full) +
          heading('Y vos mandaste…') +
          big(p.total) +
          `<h3>el ${((100 * p.total) / d.total).toFixed(1).replace('.', ',')} % del chat.</h3><div class="stamp">#${who + 1}</div><p>${p.days === d.days ? '¡Presente todos los días!' : p.days + ' días con mensajes.'} Tu récord fue el <b>${date(p.peak).slice(0, 5)}</b> con ${p.peakTotal} en un día.</p>`
        );
      case 'months':
        return calendar();
      case 'habit':
        return (
          kicker('Tu marca registrada') +
          heading('De tu puño y letra') +
          big(p.value) +
          `<h3>${p.label}</h3><p>${p.name}, mandaste ${p.value} de los ${fmt(p.denominator)} del grupo.</p><div class="meter"><i style="width:${(100 * p.value) / p.denominator}%"></i></div>`
        );
      case 'ranking':
        return ranking();
      case 'record':
        return (
          kicker('Final de foto') +
          heading('Ganó el ' + date('' + r[0][0]).slice(0, 5)) +
          big(+r[0][1]) +
          `<h3>mensajes en un lunes.</h3><p>Le ganó por apenas ${+r[0][1] - Number(r[1][1])} al ${date('' + r[1][0]).slice(0, 5)}, ${d.copy.record}</p>` +
          quote(f[6])
        );
      case 'names':
        return (
          kicker('Crisis de identidad') +
          big(d.changes) +
          heading('cambios de nombre') +
          `<p>${d.copy.names} en ${d.seconds} segundos. Recorré algunos de los nombres del año.</p><button class="ticket" data-go="rename" title="Siguiente nombre"><small>${stamp(d.titles[rename].stamp)} · ${rename + 1}/${d.titles.length}</small>${safe(d.titles[rename].name)}${icon(ChevronRight)}</button>`
        );
      case 'memory':
        return (
          kicker(p.name + ' • Archivo personal') +
          heading(p.story) +
          p.quotes.map(quote).join('') +
          `<p>${p.end}</p>`
        );
      case 'decree': {
        const [dateLabel, title, first, stampText, last] = d.copy.decree;
        return (
          kicker(dateLabel) +
          heading(title) +
          '<p>' +
          first +
          '</p><div class="stamp wide">' +
          stampText +
          '</div><p>' +
          last +
          '</p>'
        );
      }
      case 'words':
        return (
          kicker('Diccionario de Veranito') +
          heading(d.vocab[word].term) +
          big(d.vocab[word].count) +
          `<p>mensajes con esta expresión en 2026. La primera aparición del año fue el <b>${date(d.vocab[word].first).slice(0, 5)}</b> y la última el <b>${date(d.vocab[word].last).slice(0, 5)}</b>.</p>${btn('word', 'Otra palabra')}<small>${d.copy.vocab}</small>`
        );
      case 'bonus':
        return individualGame();
      case 'guess':
      case 'emoji':
        return quiz(current() === 'emoji');
      case 'turns':
        return (
          kicker('Tu hora pico') +
          big(p.hour, ':00') +
          heading('Era tu hora, ' + p.name + '.') +
          `<p>${p.hour === d.hour ? 'Y la más activa del grupo.' : 'El grupo, en cambio, tenía su pico a las ' + d.hour + ':00.'}</p><div class="duo">${p.after} → ${p.name}</div><p>${fmt(p.turns)} veces escribiste justo después de ${p.after} en 90 segundos o menos. Tu secuencia más frecuente con otra persona.</p>`
        );
      case 'festival': {
        const [when, title, detail] = d.copy.festival;
        return kicker(when) + heading(title) + quote(f[5]) + quote(f[4]) + '<p>' + detail + '</p>';
      }
      case 'encore': {
        const [subtitle, title, detail] = d.copy.encore;
        return (
          kicker(subtitle) +
          heading(title) +
          quote(f[0]) +
          quote(f[1]) +
          '<p>' +
          detail +
          '</p>' +
          quote(f[2])
        );
      }
      case 'award':
        return (
          kicker('Premio Veranito • ' + d.year) +
          `<div class="prize">${icon(icons[who] || Sparkles)}</div>` +
          heading(p.title) +
          `<p>${p.name}, ${p.desc[0].toLowerCase() + p.desc.slice(1)}</p><small>Premio en joda, datos de verdad.</small>`
        );
      case 'credits': {
        const [day, title, detail] = d.copy.credits;
        return kicker(day) + heading(title) + quote(f[3]) + mascot() + '<p>' + detail + '</p>';
      }
      default:
        return summary();
    }
  }
  const themes: Record<string, string> = {
    count: 'sky',
    self: 'yellow',
    months: 'paper',
    habit: 'pink',
    ranking: 'paper',
    names: 'blue',
    memory: 'yellow',
    guess: 'lilac',
    emoji: 'pink',
    turns: 'green',
    festival: 'paper',
    encore: 'pink',
    award: 'yellow',
    credits: 'sky',
    record: 'green',
    decree: 'yellow',
    card: 'sky',
  };
  function story() {
    const last = pos === series().length - 1;
    return `<div class="paperart" aria-hidden="true"></div><div class="progress" role="progressbar" aria-label="Historias" aria-valuemin="1" aria-valuemax="${series().length}" aria-valuenow="${pos + 1}">${series()
      .map((_, i) => `<i class="${i <= pos ? 'active' : ''}"></i>`)
      .join('')}</div>${top(round('menu', 'Menú', Menu))}
 <section class="story ${current()}">${content()}</section>
 <nav>${round('prev', 'Anterior', ArrowLeft)}<span>${pos + 1} / ${series().length}</span>${last ? round('home', 'Portada', House) : round('next', 'Siguiente', ArrowRight)}</nav>`;
  }
  function render(direction = 1, local = false) {
    ctx?.revert();
    app.className = screen + ' ' + (screen === 'stories' ? themes[current()] : '');
    app.style.setProperty('--accent', tint());
    app.innerHTML = screen === 'home' ? home() : screen === 'choose' ? selector() : story();
    document
      .querySelector('meta[name=theme-color]')
      ?.setAttribute('content', getComputedStyle(app).backgroundColor);
    if (!local) {
      app.scrollTop = 0;
      const section = app.querySelector('section')!;
      section.tabIndex = -1;
      section.focus({ preventScroll: true });
    }
    if (motion.matches) return;
    gsap.config({ nullTargetWarn: false });
    ctx = gsap.context(() => {
      if (screen === 'home') {
        gsap.from('h1', { y: -45, scale: 0.73, opacity: 0, duration: 0.64, ease: 'back.out(1.7)' });
        gsap.from('.float', { y: 95, opacity: 0, duration: 0.75, ease: 'back.out(1.4)' });
        gsap.from('.actions', { y: 25, opacity: 0, duration: 0.45, delay: 0.24 });
        gsap.to('.mascot', {
          y: -7,
          rotation: 1.2,
          duration: 2.3,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });
        gsap.to('.wavehand', {
          rotation: 12,
          svgOrigin: '360 168',
          yoyo: true,
          repeat: 3,
          duration: 0.28,
          delay: 0.58,
        });
      } else if (!local) {
        gsap.from('.prize,.stamp', { rotate: -45, scale: 1.45, duration: 0.6, ease: 'back.out(2.5)' });
        gsap.from('section > *', {
          x: direction * 44,
          opacity: 0,
          stagger: 0.042,
          duration: 0.39,
          ease: 'power3.out',
        });
        if (screen === 'stories')
          gsap.from('.paperart', {
            xPercent: -direction * 18,
            opacity: 0,
            duration: 0.6,
            ease: 'power3.out',
          });
        gsap.from('.people button', { y: 12, opacity: 0, stagger: 0.026, duration: 0.34 });
        gsap.from('.graph i', { scaleY: 0, stagger: 0.025, duration: 0.55, transformOrigin: 'bottom' });
        for (const el of app.querySelectorAll<HTMLElement>('[data-value]')) {
          const count = { v: 0 };
          gsap.to(count, {
            v: Number(el.dataset.value),
            duration: 0.9,
            ease: 'power2.out',
            onUpdate: () => {
              el.textContent = fmt(Math.round(count.v));
            },
          });
        }
        gsap.from('.meter i,li i', { scaleX: 0, transformOrigin: 'left', duration: 0.55, stagger: 0.03 });
      } else
        gsap.from('.news,.feedback h3,.ticket,.words .big,li i', { y: 6, opacity: 0.3, duration: 0.25 });
    }, app);
  }
  function start(n: number) {
    who = n;
    screen = 'stories';
    pos = 0;
    mode = rename = word = 0;
    answers = {};
    month = d.months.findIndex((x) => x.total === Math.max(...d.months.map((y) => y.total)));
    render();
  }
  function showDialog(info = false) {
    dialog.innerHTML =
      round('close', 'Cerrar', X) +
      (info
        ? `<h3>Veranito ${d.year}</h3><p>Del 1 de enero al ${cut} a las ${d.cutoff.slice(11)}, según la hora del chat.</p><p>Contamos mensajes y adjuntos de ${d.people.length} personas. Excluimos avisos, bot, vacíos y borrados. Las citas son textuales y los premios son en chiste.</p><p>Deslizá o usá las flechas. Las historias avanzan a tu ritmo. Solo compartí capturas con el grupo.</p>`
        : `<h3>${person()?.name || 'Veranito'}</h3>${btn('restart', 'Reiniciar', RotateCcw)}${btn('choose', 'Cambiar integrante', Users)}${btn('home', 'Volver a la portada', House)}${btn('info', 'Sobre los datos', Info, 'link')}`);
    if (d.timeline?.length) dialog.insertAdjacentHTML('beforeend', btn('timeline', 'Línea de tiempo', Sparkles));
    dialog.showModal();
  }
  async function send(download: boolean) {
    const status = document.getElementById('status')!;
    try {
      const blob = await card!;
      const file = new File([blob], 'Veranito-' + (person()?.name || 'grupo') + '-' + d.year + '.png', {
        type: 'image/png',
      });
      if (!download && navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file] });
        return;
      }
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = file.name;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 30000);
      status.textContent = download ? 'Imagen descargada.' : 'PNG descargado para compartir.';
    } catch (e) {
      if ((e as Error).name !== 'AbortError')
        status.textContent = 'No se pudo compartir. Probá guardar la imagen.';
    }
  }
  function go(action: string) {
    if (dialog.open) dialog.close();
    switch (action) {
      case 'timeline':
        if (!d.timeline?.length) return;
        dialog.innerHTML = round('close', 'Cerrar', X);
        dialog.append(timeline(d.timeline));
        dialog.showModal();
        dialog.scrollTop = 0;
        return;
      case 'info':
      case 'menu':
        showDialog(action === 'info');
        return;
      case 'close':
        return;
      case 'sound':
        try {
          music = toggleMusic();
        } catch {
          app.querySelector('[data-go=sound]')?.remove();
          return;
        }
        app.querySelector('[data-go=sound]')!.outerHTML = sound();
        app.querySelector<HTMLElement>('[data-go=sound]')!.focus({ preventScroll: true });
        return;
      case 'group':
        return start(-1);
      case 'restart':
        return start(who);
      case 'save':
      case 'share':
        void send(action === 'save');
        return;
      case 'home':
      case 'choose':
        screen = action;
        break;
      case 'next':
        if (pos === series().length - 1) return;
        pos++;
        break;
      case 'prev':
        if (pos > 0) pos--;
        else screen = who < 0 ? 'home' : 'choose';
        break;
      case 'word':
        word = (word + 1) % d.vocab.length;
        return refresh(action);
      case 'rename':
        rename = (rename + 1) % d.titles.length;
        return refresh(action);
      default: {
        const n = Number(action.slice(1));
        if (action.startsWith('p')) return start(n);
        if (action.startsWith('m')) month = n;
        if (action.startsWith('a')) answers[current()] = n;
        return refresh(action);
      }
    }
    render(action === 'prev' ? -1 : 1);
  }
  function refresh(id: string) {
    render(1, true);
    app
      .querySelector<HTMLElement>(
        id === 'select' ? 'select' : id.startsWith('a') ? '[data-go=next]' : '[data-go="' + id + '"]',
      )
      ?.focus({ preventScroll: true });
  }
  document.addEventListener('click', (e) => {
    const target = e.target as HTMLElement;
    const action = target.closest<HTMLElement>('[data-go]')?.dataset.go;
    if (action) go(action);
    else if (target === dialog) dialog.close();
  });
  app.addEventListener('change', (e) => {
    mode = Number((e.target as HTMLSelectElement).value);
    refresh('select');
  });
  document.addEventListener('keydown', (e) => {
    if (dialog.open || screen !== 'stories' || (e.target as Element).matches('select')) return;
    if (e.key === 'ArrowRight') go('next');
    if (e.key === 'ArrowLeft') go('prev');
    if (e.key === 'Escape') go('menu');
  });
  let touch: Touch | undefined;
  app.addEventListener(
    'touchstart',
    (e) => {
      touch = e.touches.length === 1 ? e.touches[0] : undefined;
    },
    { passive: true },
  );
  app.addEventListener(
    'touchend',
    (e) => {
      if (!touch || screen !== 'stories' || dialog.open) return;
      const dx = e.changedTouches[0].clientX - touch.clientX,
        dy = e.changedTouches[0].clientY - touch.clientY;
      if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.6) go(dx < 0 ? 'next' : 'prev');
      touch = undefined;
    },
    { passive: true },
  );
  motion.addEventListener('change', () => render());
  render();
}
if (import.meta.env.DEV && location.search === '?timeline') {
  const root = document.querySelector('main')!;
  fetch('/timeline.json', { cache: 'no-store' })
    .then(response => {
      if (!response.ok) throw Error();
      return response.json();
    })
    .then(events => root.append(timeline(events)))
    .catch(() => { root.textContent = 'No se pudo abrir la línea de tiempo.'; });
} else loadWrapped()
  .then(mount)
  .catch(() => {
    const root = document.querySelector('main')!;
    root.innerHTML =
      '<section class="story"><h2>No se pudo abrir el Wrapped</h2><p>Comprobá tu acceso al grupo y volvé a intentarlo.</p><button class="pill">Reintentar</button></section>';
    root.querySelector('button')!.onclick = () => location.reload();
  });
