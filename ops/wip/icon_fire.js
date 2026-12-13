// pad = extra inset (0..1) for maskable safe zone
module.exports=(pad=0)=>{const s=1-pad,o=256*pad;return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
<defs>
 <radialGradient id="bgF" cx=".5" cy=".42" r=".75"><stop offset="0" stop-color="#1f3a8a"/><stop offset=".6" stop-color="#14245e"/><stop offset="1" stop-color="#0b1440"/></radialGradient>
 <radialGradient id="glowF" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffb347" stop-opacity=".55"/><stop offset=".55" stop-color="#ff7a1a" stop-opacity=".18"/><stop offset="1" stop-color="#ff7a1a" stop-opacity="0"/></radialGradient>
 <linearGradient id="fireF" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#e8311a"/><stop offset=".45" stop-color="#ff8a00"/><stop offset=".8" stop-color="#ffc93c"/><stop offset="1" stop-color="#fff1a8"/></linearGradient>
 <linearGradient id="pageF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffaf0"/><stop offset="1" stop-color="#f1dfb8"/></linearGradient>
</defs>
<rect width="512" height="512" fill="url(#bgF)"/>
<g transform="translate(${o} ${o}) scale(${s})">
 <circle cx="256" cy="230" r="200" fill="url(#glowF)"/>
 <path d="M210 96 l7 19 19 7 -19 7 -7 19 -7 -19 -19 -7 19 -7z" fill="#ffe08a"/>
 <g fill="url(#fireF)"><path d="M256 206 C 256 160.9 267.0 141.4 276 118 C 282.0 149.2 316 164.8 316 206 Z"/><path d="M343 210 C 347 153.2 369.0 127.2 375 96 C 379.0 137.6 387 158.4 387 210 Z"/><path d="M242 216 C 242 186.2 239.2 175.2 244 162 C 247.2 179.6 274 188.4 274 216 Z"/></g>
<text x="256" y="300" font-family="Catamaran" font-weight="700" font-size="230" text-anchor="middle" fill="url(#fireF)">அ</text>
 <g fill="#fff3b0" opacity=".95"><path d="M286 190 C 273 176.2 278.2 157.8 281 144 C 295.1 162.4 299 176.2 286 190 Z"/><path d="M367 186 C 358 167.4 361.6 142.6 371 124 C 373.3 148.8 376 167.4 367 186 Z"/></g>
 <g>
  <path d="M74 378 C 140 350 206 352 252 376 L 252 448 C 206 424 140 422 74 450Z" fill="url(#pageF)"/>
  <path d="M438 378 C 372 350 306 352 260 376 L 260 448 C 306 424 372 422 438 450Z" fill="url(#pageF)"/>
  <path d="M66 388 L66 462 C 140 434 206 436 256 460 C 306 436 372 434 446 462 L446 388" fill="none" stroke="#4da3ff" stroke-width="10" stroke-linejoin="round"/>
  <g fill="none" stroke="#cdb487" stroke-width="5" stroke-linecap="round"><path d="M104 392 C 150 378 196 380 230 394M104 414 C 150 400 196 402 230 416M282 394 C 316 380 362 378 408 392M282 416 C 316 402 362 400 408 414"/></g>
 </g>
</g></svg>`};
