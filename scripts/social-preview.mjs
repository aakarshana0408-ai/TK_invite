import sharp from 'sharp';
import { wedding } from '../src/config.js';

const escape = s => s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
<rect width="1200" height="630" fill="#FAF7EF"/>
<g fill="none" stroke="#B99A58" stroke-width="1.5"><path d="M65 65h1070v500H65zM78 78h1044v474H78z" opacity=".45"/><path d="M500 150h65m70 0h65M565 150q35-36 70 0-35 36-70 0Z"/>
<g transform="translate(600 480)"><path d="M0-35C45-10 45 10 0 35-45 10-45-10 0-35ZM-35 0C-10-45 10-45 35 0 10 45-10 45-35 0Z"/><circle r="5"/></g></g>
<g font-family="Georgia,serif" text-anchor="middle"><text x="600" y="225" font-size="19" letter-spacing="4" fill="#75644d">TOGETHER, A BEAUTIFUL FOREVER BEGINS</text>
<text x="600" y="310" font-size="62" fill="#701D2B">${escape(wedding.groom.name)} &amp; ${escape(wedding.bride.name)}</text>
<text x="600" y="371" font-size="30" fill="#701D2B">11 February 2027</text>
<text x="600" y="415" font-size="20" fill="#75644d">${escape(wedding.venue.name)} · Jaffna, Sri Lanka</text></g></svg>`;
await sharp(Buffer.from(svg)).png().toFile('public/social-preview.png');
console.log('WhatsApp / Open Graph image generated: public/social-preview.png');
