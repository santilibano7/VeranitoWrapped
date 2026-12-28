import './timeline.css';

export interface Milestone {
  date: string;
  until?: string;
  topic: string;
  people: string[];
  title: string;
  story: string;
  by: string;
  quote: string;
  featured?: boolean;
}

const months = 'Enero Febrero Marzo Abril Mayo Junio Julio Agosto Septiembre Octubre Noviembre Diciembre'.split(' ');
const month = (date: string) => months[Number(date.split('/')[1]) - 1];

export function timeline(events: Milestone[]) {
  const view = document.createElement('div');
  view.className = 'timeline';
  view.innerHTML = '<h3>Línea de tiempo</h3><div class="highlights"></div><div class="filters"></div><small aria-live="polite"></small><div class="axis"></div>';
  const axis = view.querySelector('.axis')!;
  function filter(label: string, options: string[]) {
    const select = document.createElement('select');
    select.setAttribute('aria-label', label);
    select.add(new Option(label, ''));
    for (const value of new Set(options)) select.add(new Option(value, value));
    select.onchange = () => draw();
    view.querySelector('.filters')!.append(select);
    return select;
  }
  const when = filter('Todo el año', months);
  const who = filter('Todo el grupo', events.flatMap(e => e.people).sort());
  const topic = filter('Todos los temas', events.map(e => e.topic));

  function draw(target?: Milestone) {
    axis.replaceChildren();
    let count = 0;
    let previous = '';
    for (const e of events) {
      const current = month(e.date);
      if (when.value && when.value !== current && when.value !== month(e.until || e.date)) continue;
      if (who.value && !e.people.includes(who.value)) continue;
      if (topic.value && e.topic !== topic.value) continue;
      const group = when.value || current;
      if (previous !== group) {
        const heading = document.createElement('h4');
        heading.textContent = group;
        axis.append(heading);
        previous = group;
      }
      count++;
      const entry = document.createElement('details');
      entry.innerHTML = '<summary><strong></strong><span></span></summary><small></small><p></p><blockquote></blockquote><cite></cite>';
      entry.querySelector('strong')!.textContent = e.date + (e.until ? ' – ' + e.until : '');
      entry.querySelector('span')!.textContent = e.title;
      entry.querySelector('small')!.textContent = e.topic;
      entry.querySelector('p')!.textContent = e.story;
      entry.querySelector('blockquote')!.textContent = '«' + e.quote + '»';
      entry.querySelector('cite')!.textContent = e.by;
      entry.open = target ? target === e : !!e.featured;
      axis.append(entry);
      if (target === e) {
        entry.querySelector('summary')!.focus();
        entry.scrollIntoView({block: 'start'});
      }
    }
    view.querySelector('small')!.textContent = count ? count + ' de ' + events.length + ' momentos' : 'Sin coincidencias. Probá con otro filtro.';
  }
  for (const e of events.filter(item => item.featured)) {
    const jump = document.createElement('button');
    jump.textContent = e.title;
    jump.onclick = () => {
      when.value = who.value = topic.value = '';
      draw(e);
    };
    view.querySelector('.highlights')!.append(jump);
  }
  draw();
  return view;
}
