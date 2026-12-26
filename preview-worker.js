// Cloudflare Worker: link previews + Spotify reading for the music page
// 1) put your page's current address here (must end with /)
const SITE = 'https://skylo-music.github.io/Music-app/';

// Cloudflare Worker: reads a public Spotify link for the page
const CORS = {'access-control-allow-origin': '*'};
// same identity the Android app uses
const UA = {'user-agent': 'Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Mobile Safari/537.36', 'accept-language': 'en'};
const REF = /open\.spotify\.com\/(?:intl-[\w-]+\/)?(?:embed\/)?(track|album|playlist|artist)\/([A-Za-z0-9]{10,32})/;
const fail = (msg, status) => new Response(msg, {status, headers: CORS});

const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
const httpsOnly = v => /^https:\/\//.test(v || '') ? v : '';
const json = url => fetch(url).then(r => r.ok ? r.json() : null).catch(() => null);

async function spotifyPage(link) {
  link = link.trim();
  let ref = link.match(/spotify:(track|album|playlist|artist):([A-Za-z0-9]{10,32})/) || link.match(REF);
  const short = link.match(/https:\/\/(?:spotify\.link|spotify\.app\.link)\/\S+/);
  if (!ref && short) {
    const r = await fetch(short[0], {headers: UA});
    ref = r.url.match(REF) || (await r.text()).match(REF);
  }
  if (!ref) return fail('Not a Spotify link', 400);
  const r = await fetch(`https://open.spotify.com/embed/${ref[1]}/${ref[2]}`, {headers: UA});
  const page = r.ok ? await r.text() : '';
  if (page.includes('__NEXT_DATA__')) return html(page);
  // like the app: a single track can still be read from its normal page or oEmbed
  if (ref[1] === 'track') {
    const entity = await trackInfo(ref[2]);
    if (entity) return html(`<script id="__NEXT_DATA__" type="application/json">${JSON.stringify({props: {pageProps: {state: {data: {entity}}}}}).replace(/</g, '\\u003c')}</script>`);
  }
  return fail('Spotify error ' + r.status, r.status === 429 ? 429 : 502);
}

const html = body => new Response(body, {headers: {...CORS, 'content-type': 'text/html; charset=utf-8'}});
const unescape = s => s.replace(/&(amp|quot|#x27|#39|lt|gt);/g, (_, e) => ({amp: '&', quot: '"', '#x27': "'", '#39': "'", lt: '<', gt: '>'}[e]));

async function trackInfo(id) {
  const link = `https://open.spotify.com/track/${id}`;
  const r = await fetch(link, {headers: UA});
  const page = r.ok ? await r.text() : '';
  const meta = name => unescape(page.match(new RegExp(`<meta property="og:${name}" content="([^"]*)"`))?.[1] || '');
  let name = meta('title'), artist = meta('description').split('\u00b7')[0].trim();
  if (!name) name = (await json('https://open.spotify.com/oembed?url=' + encodeURIComponent(link)))?.title || '';
  return name ? {type: 'track', id, name, artists: artist ? [{name: artist}] : []} : null;
}

// the song list packed in a link: one "title<TAB>artist" per line
async function unpack(z) {
  try {
    const bytes = Uint8Array.from(atob(z.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
    const text = await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
    return text.split('\n').map(line => line.split('\t'));
  } catch { return []; }
}

// cover, album and year of a song; "log" keeps what each source answered (shown with &check=1)
async function songData(title, artist, link, log = []) {
  const get = async (name, url) => {
    const r = await fetch(url, {headers: UA}).catch(() => null);
    log.push(`${name}: ${r ? r.status : 'no connection'}`);
    return r?.ok ? r : null;
  };
  const read = async (name, url) => (await get(name, url))?.json().catch(() => null);
  const id = link?.match(REF)?.[1] === 'track' && link.match(REF)[2];
  if (id) {
    const page = await (await get('Spotify page', `https://open.spotify.com/track/${id}`))?.text() || '';
    const meta = k => unescape(page.match(new RegExp(`<meta property="og:${k}" content="([^"]*)"`))?.[1] || '');
    const [by, album, , year] = meta('description').split('\u00b7').map(x => x.trim());
    if (meta('image')) return {image: meta('image'), artist: by, album, year};
  }
  const term = encodeURIComponent(`${title} ${artist}`.trim());
  const x = (await read('iTunes', 'https://itunes.apple.com/search?media=music&entity=song&limit=1&term=' + term))?.results?.[0];
  if (x?.artworkUrl100) return {image: x.artworkUrl100.replace('100x100', '600x600'), artist: x.artistName, album: x.collectionName, year: x.releaseDate?.slice(0, 4)};
  const y = (await read('Deezer', 'https://api.deezer.com/search?limit=1&q=' + term))?.data?.[0];
  if (!y?.album) return {image: ''};
  const full = await read('Deezer album', 'https://api.deezer.com/album/' + y.album.id);
  return {image: y.album.cover_xl || y.album.cover_big || '', artist: y.artist?.name, album: y.album.title, year: full?.release_date?.slice(0, 4)};
}

async function preview(q) {
  const t = q.get('t'), a = q.get('a') || '', n = q.get('n'), z = q.get('z'), k = q.get('k');
  if (!t && !n && !z) return {title: 'Skylo', text: 'Music', image: ''};
  let title, text, image = httpsOnly(q.get('img'));
  if (t) {
    const d = await songData(t, a, q.get('u'));
    title = t;
    text = [a || d.artist, d.album, 'Song', d.year].filter(Boolean).join(' \u00b7 ');
    image ||= d.image;
  } else {
    const songs = z ? await unpack(z) : [];
    title = n || 'Shared playlist';
    const kind = k === 'a' ? 'Album' : k === 'r' ? 'Artist' : 'Playlist';
    text = songs.length ? `${kind} · ${songs.length} songs` : kind;
    if (!image && songs.length) image = (await songData(songs[0][0], songs[0][1] || '', '')).image;
  }
  return {title, text, image};
}

export default {
  async fetch(request) {
    const url = new URL(request.url);
    if (url.searchParams.has('spotify')) return spotifyPage(url.searchParams.get('spotify'));

    // test address: add &check=1 to a song link
    if (url.searchParams.has('check')) {
      const q = url.searchParams, log = [];
      const d = await songData(q.get('t') || '', q.get('a') || '', q.get('u'), log);
      return Response.json({version: 7, sources: log, found: d});
    }

    const site = new URL(SITE);
    const target = new URL('.' + url.pathname + url.search, site);
    const res = await fetch(target);
    if (!(res.headers.get('content-type') || '').includes('text/html')) return res;

    // the page must behave as if it were still on its own address
    const repo = site.hostname.split('.')[0] + '/' + (site.pathname.split('/')[1] || site.hostname);
    let html = (await res.text())
      .replace(/const REPO = .*;/, () => `const REPO = ${JSON.stringify(repo)};`)
      .replace(/const WORKER = .*;/, () => `const WORKER = location.origin + '/';`);

    const p = await preview(url.searchParams);
    if (p) {
      const tags = [
        ['og:type', 'music.song'], ['og:site_name', 'Skylo'], ['og:url', url.href],
        ['og:title', p.title], ['og:description', p.text],
        ...(p.image ? [['og:image', p.image]] : [])
      ].map(([k, v]) => `<meta property="${k}" content="${esc(v)}">`).join('')
        + `<meta name="description" content="${esc(p.text)}">`
        + (p.image ? '<meta name="twitter:card" content="summary_large_image">' : '');
      html = html.replace('</title>', () => '</title>' + tags);
    }
    return new Response(html, {status: res.status, headers: {'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-cache'}});
  }
};
