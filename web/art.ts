const ink = '#102340',
  white = '#fffae7';
const rays = Array.from(
  { length: 16 },
  (_, i) =>
    `<path transform="rotate(${i * 22.5} 205 143)" d="M180 58 201 15Q205 7 210 15L231 58" fill="#ffb31c"/>`,
).join('');
const glint = (x: number, y: number, r: number) =>
  `<path transform="translate(${x} ${y}) scale(${r})" fill="currentColor" d="M0 -16 Q1 -1 11 0 Q1 1 0 16 Q-1 1 -11 0 Q-1 -1 0 -16"/>`;

// Ilustración en capas. Se reutiliza en la postal descargable.
export function mascot(color = '#ff7793') {
  return `<svg xmlns="http://www.w3.org/2000/svg" class="mascot" viewBox="0 0 420 340" fill="none" aria-hidden="true">
<g stroke="${ink}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round">
<g class="head">
<g stroke-width="4">${rays}</g>
<circle cx="205" cy="143" r="102" fill="#ffd438"/>
<path d="M115 119a93 93 0 0 1 70-67" stroke="#ffe96b" stroke-width="7"/>
<path d="M111 172Q149 242 226 228Q283 218 303 161A100 100 0 0 1 111 172" fill="#ffb31c" stroke="none"/>
<g transform="rotate(-7 205 143)">
<g stroke="none" fill="#ff8851"><ellipse cx="142" cy="155" rx="17" ry="10"/><ellipse cx="269" cy="155" rx="17" ry="10"/></g>
<g fill="${ink}">
<path d="M100 104Q131 95 181 101Q202 107 224 101Q265 95 301 103L301 114Q294 115 292 126Q284 156 249 149Q230 146 221 121Q217 111 208 112Q198 112 194 123Q182 155 151 150Q124 150 117 126Q114 117 101 115Z"/>
<path d="M158 169Q197 188 248 161C244 219 184 225 158 169Z"/>
</g>
<path d="M164 174Q207 188 244 166L240 178Q199 199 174 186Z" fill="${white}" stroke="none"/>
<path d="M188 201Q195 190 207 196Q214 190 222 200Q206 209 188 201" fill="#ff7783" stroke="none"/>
<path d="M152 174Q153 168 162 164M243 158Q253 158 254 166M185 150q8 8 15 0" stroke-width="4"/>
<path d="M129 131L146 108L158 107L135 138ZM140 141L164 107H170L146 143ZM237 134L256 107H268L244 140ZM249 142L273 107L280 108L256 143Z" fill="#ffffff" stroke="none" opacity=".85"/>
</g></g>
<!-- Flotador a rayas -->
<path d="M48 256C43 208 122 218 159 232Q203 247 258 223C364 177 402 235 367 276C338 312 109 331 62 280Z" fill="${color}"/>
<path fill="#fffae7" stroke="none" d="M83 222Q54 244 84 294L123 301Q98 252 128 226Q102 219 83 222M183 240Q160 259 179 306L213 305Q195 263 217 237ZM269 221Q293 242 284 299L319 292Q329 242 306 211ZM350 213Q370 224 354 284L369 269Q389 225 350 213"/>
<path fill="#d72843" stroke="none" opacity=".25" d="M52 256Q84 291 223 283Q351 277 376 244Q374 302 214 305Q68 314 52 256"/>
<path d="M61 242q12-20 49-14M234 245l30-10" stroke="white" stroke-width="5"/>
<!-- Brazo y mate -->
<path d="M121 178Q110 236 63 212" stroke-width="18"/>
<g transform="rotate(-11 55 207)">
<path d="M60 171L48 124L29 107" stroke-width="11"/><path d="M60 171L48 124L29 107" stroke="#f8ecce" stroke-width="4"/>
<path d="M21 164Q14 164 18 177C42 194 1 202 27 236Q54 253 80 234Q97 211 77 193L83 171Z" fill="#b45b30"/>
<path d="M29 185C50 196 66 190 76 187M28 233Q53 244 77 232" stroke="#69381f" stroke-width="4"/>
<ellipse cx="50" cy="168" rx="34" ry="11" fill="#fff1b0"/>
<path d="M24 168Q28 160 39 163Q48 148 58 161Q68 157 77 169Q51 177 24 168Z" fill="#719443" stroke-width="3"/>
<path fill="${white}" d="M95 198C96 181 75 178 63 191C54 200 60 206 66 206C53 209 55 221 65 221C57 234 82 239 93 224Q101 220 95 198Z"/>
<path d="M66 206L76 202M65 221L77 218" stroke-width="3"/>
</g>
<!-- Brazo y saludo -->
<path d="M292 183Q355 248 369 157" stroke-width="19"/>
<g class="wavehand">
<path fill="${white}" d="M344 156Q336 166 353 175Q380 187 386 169Q391 159 381 156Z"/>
<path fill="${white}" d="M347 155C327 141 330 116 340 106C329 69 331 46 343 45C356 42 360 76 366 91C379 61 392 38 405 45C420 54 392 92 389 106C406 115 396 149 379 162Q363 168 347 155Z"/>
<path d="M340 106Q345 93 360 101L378 115Q386 128 372 129L355 121M361 126Q368 134 359 145M389 106Q375 98 372 109M389 128Q383 140 372 134M341 51L342 62" stroke-width="3.6"/>
</g>
</g>
<g fill="#44d7d8">
<path d="M10 286Q27 276 60 281T128 288Q151 289 178 286Q250 275 281 283T397 271Q361 337 79 327Z"/>
</g>
<g stroke="#fffbe6" stroke-width="6" stroke-linecap="round">
<path d="M21 283Q35 276 66 282T150 288M180 287Q233 277 282 283T397 270M95 307q61 7 105 0M297 299l44-5M229 318l50-4"/>
</g>
<path d="M50 294q41-2 47 5M155 299L208 294M249 303l29-1M300 311l24-4" stroke="#0caabb" stroke-width="4" stroke-linecap="round"/>
<g fill="#faffef" stroke="#168da6" stroke-width="2"><path d="M30 271Q0 271 8 258Q16 251 30 271M386 257Q390 232 401 239Q408 246 386 257"/><circle cx="39" cy="259" r="4"/><circle cx="409" cy="260" r="4"/></g>
</svg>`;
}

const leaf = `<path fill="#116354" stroke="${ink}" stroke-width="3" stroke-linejoin="round" d="M0 0Q124 -54 241 24Q202 15 182 20L155 5L166 21L139 19L107 0L119 18L96 16L64 -1L76 16Q27 7 0 0Z"/><path d="M5 1Q120 -20 221 18" fill="none" stroke="${ink}" stroke-width="3"/>`;
const palm = `<svg class="palm" viewBox="0 0 255 250" aria-hidden="true">${[-1, 25, 51, 77, 102].map((a, i) => `<g transform="translate(0 -1) rotate(${a}) scale(${[1, 0.92, 1, 0.95, 0.7][i]} ${1.4 + i * 0.18})">${leaf}</g>`).join('')}</svg>`;
const cloud = `<svg class="cloud" viewBox="0 0 320 108" aria-hidden="true"><path fill="#fff9e5" d="M0 108V16Q53-20 86 41Q135-14 195 41Q207 49 208 68Q244 50 263 88Q299 86 320 108Z"/><path fill="#ffedc4" d="M0 108V92Q40 77 93 98Q137 58 165 91Q215 88 228 108Z"/></svg>`;
const gulls = `<svg class="gulls" viewBox="0 0 122 74" fill="none" stroke="${ink}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M4 23Q24 19 37 36Q40 14 58 8M65 49Q76 50 82 61Q87 50 102 51M88 14Q98 9 106 19Q109 9 117 7"/></svg>`;
const boat = `<svg class="boat" viewBox="0 0 122 111" fill="#fff9e5" stroke="${ink}" stroke-width="3.5" stroke-linejoin="round" aria-hidden="true"><path d="M13 90Q52 94 112 86L95 104H25Z" fill="#fa5d42"/><path d="M62 91V7M56 18Q30 48 20 81L56 78ZM68 23L99 78L68 75Z"/><path fill="#fa5d42" d="M61 7L40 11L61 16Z"/><path stroke="#fff9e5" d="M4 104H116"/></svg>`;

export function world(home = false) {
  return `<div class="world ${home ? 'beach' : ''}" aria-hidden="true">
${home ? palm + palm + gulls + gulls : ''}
${cloud + cloud}
<div class="water">
${home ? boat : ''}
<svg class="shore" viewBox="0 0 1200 240" preserveAspectRatio="none">
<path fill="#358ca5" d="M0 43Q60 -12 140 62Q156 73 192 58Q217 51 252 83L0 90M1200 40Q1150 20 1104 60Q1090 74 1054 58Q1017 47 949 87L1200 91"/>
<path fill="#197c88" d="M0 25Q45 10 84 54L167 86H0M1200 64L1109 86H1200"/>
<path fill="#11b7cd" d="M0 81H1200V240H0Z"/><path fill="#44d7d8" d="M0 112Q100 93 330 116T740 114T1200 110V241H0Z"/>
<path fill="#f9fff0" d="M42 92h105l-71 3ZM160 121h72l-59 3ZM212 98h128l-86 4ZM854 99h79l-63 3ZM1020 129h108l-91 4ZM1078 89h105l-91 4Z"/>
</svg>
<svg class="surf" viewBox="0 0 1200 210" preserveAspectRatio="none">
<path fill="#1fc3cd" d="M0 19Q138 70 326 54T667 65T1003 34T1200 36V210H0Z"/>
<path fill="#12b4c5" d="M0 80Q116 113 293 119T586 126T905 117T1200 96V210H0Z"/>
<path d="M-10 74Q70 108 216 101T366 114M730 137Q845 142 983 94T1210 99" stroke="#a3f5e7" stroke-width="5" fill="none"/>
<path fill="#079eae" d="M0 140Q152 189 486 169T1200 176V210H0Z"/></svg>
</div>
<div class="shine">${[
    [9, 68, 1],
    [19, 80, 0.8],
    [78, 74, 0.8],
    [92, 87, 1.1],
    [32, 90, 0.6],
    [70, 94, 0.5],
    [14, 63, 0.45],
    [83, 72, 0.4],
    [95, 62, 0.6],
  ]
    .map(([x, y, s]) => `<svg style="left:${x}%;top:${y}%" viewBox="-18 -18 36 36">${glint(0, 0, s)}</svg>`)
    .join('')}</div></div>`;
}
