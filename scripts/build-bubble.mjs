// Gera, para cada tela, o HTML que vai dentro do elemento HTML do Bubble.
// Saída em dist-bubble/: <tela>.standalone.html (documento completo, abre direto no navegador)
// e <tela>.bubble.html (carregador + documento dentro de um iframe, isolando o CSS do Bubble).
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { loadEnv } from 'vite';

const root = path.resolve(import.meta.dirname, '..');
const outRoot = path.join(root, 'dist-bubble');
const pages = process.argv.slice(2).length ? process.argv.slice(2) : ['faq', 'helpdesk'];
const viteBin = path.join(root, 'node_modules', 'vite', 'bin', 'vite.js');

const MIME = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp' };
// Caminhos de imagem usados como texto no código (dados de exemplo e logo).
const ASSET_PATTERN = /(["'`])\/(src\/assets\/images\/[\w.\-]+\.(?:jpe?g|png|webp)|comprover-logo\.png)\1/g;

// A URL da API é gravada no arquivo. A página do Bubble é HTTPS, então a API também precisa ser (ou localhost).
function resolveApiBaseUrl() {
  const url = process.env.VITE_API_BASE_URL ?? loadEnv('production', root, 'VITE_').VITE_API_BASE_URL;
  if (!url) {
    throw new Error('Defina VITE_API_BASE_URL (URL pública HTTPS da API) no ambiente ou em .env.production.');
  }
  if (!/^https:\/\//.test(url) && !/^http:\/\/localhost(:\d+)?(\/|$)/.test(url)) {
    throw new Error(`VITE_API_BASE_URL deve ser https:// (o Bubble bloqueia HTTP misto). Recebido: ${url}`);
  }
  return url;
}

const apiBaseUrl = resolveApiBaseUrl();
console.log(`API gravada no build: ${apiBaseUrl}`);

function buildBundle(page) {
  const result = spawnSync(process.execPath, [viteBin, 'build'], {
    cwd: root,
    env: { ...process.env, BUBBLE_PAGE: page, VITE_API_BASE_URL: apiBaseUrl },
    stdio: 'inherit',
  });
  if (result.status !== 0) throw new Error(`Falha no build da tela ${page}`);
}

function readAssetFile(relativePath) {
  const candidates = [path.join(root, relativePath), path.join(root, 'public', relativePath)];
  const file = candidates.find((candidate) => fs.existsSync(candidate));
  if (!file) throw new Error(`Imagem referenciada não encontrada: ${relativePath}`);
  const mime = MIME[path.extname(file).toLowerCase()];
  return `data:${mime};base64,${fs.readFileSync(file).toString('base64')}`;
}

// Cada imagem entra uma única vez e o código passa a referenciá-la por nome.
function embedAssets(js) {
  const assets = new Map();
  const replaced = js.replace(ASSET_PATTERN, (_, _quote, relativePath) => {
    if (!assets.has(relativePath)) assets.set(relativePath, readAssetFile(relativePath));
    return `__BUBBLE_ASSETS[${JSON.stringify(relativePath)}]`;
  });
  if (assets.size === 0) return replaced;
  const table = [...assets].map(([key, value]) => `${JSON.stringify(key)}:${JSON.stringify(value)}`).join(',');
  return `const __BUBBLE_ASSETS={${table}};\n${replaced}`;
}

function inlineDocument(page) {
  const dir = path.join(outRoot, page);
  let html = fs.readFileSync(path.join(dir, `${page}.html`), 'utf8');

  html = html.replace(/<script\b[^>]*\bsrc="([^"]+)"[^>]*><\/script>/g, (_, src) => {
    const js = embedAssets(fs.readFileSync(path.join(dir, src), 'utf8')).replace(/<\/script/gi, '<\\/script');
    return `<script type="module">\n${js}\n</script>`;
  });
  html = html.replace(/<link\b[^>]*rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/g, (tag, href) => {
    if (/^https?:/.test(href)) return tag;
    return `<style>\n${fs.readFileSync(path.join(dir, href), 'utf8')}\n</style>`;
  });
  html = html.replace(/<link\b[^>]*rel="modulepreload"[^>]*>/g, '');

  if (/\ssrc="\/assets\//.test(html) || /href="\/assets\//.test(html)) {
    throw new Error(`Sobrou referência externa em ${page}.html`);
  }
  return html;
}

// Sequências que quebrariam o texto do <script type="text/plain">; revertidas pelo carregador.
const ESCAPE_MARKER = '<@@';
const ESCAPES = [
  ['<!--', `${ESCAPE_MARKER}!--`],
  ['<script', `${ESCAPE_MARKER}script`],
  ['</script', `${ESCAPE_MARKER}/script`],
];

// Ponte de sessão e logout com o Bubble: vai junto em todo build para não se perder ao colar um novo.
const sessionHost = fs.readFileSync(path.join(root, 'bubble', 'session-host.html'), 'utf8');

// Bloco editável no Bubble. Fica antes do carregador, na janela que hospeda o front.
function configBlock() {
  return `<script>
// CONFIGURAÇÃO. Tudo aqui é visível para quem abrir a página: nunca coloque token nem chave de assinatura.
window.COMPROVE_CONFIG = {
  apiUrl: ${JSON.stringify(apiBaseUrl)},
  token: "", // vazio: o token vem do login do Bubble (ponte de sessão abaixo)
  carregarLista: true // false liga a prévia, sem servidor
};
</script>
${sessionHost}`;
}

function wrapForBubble(page, document) {
  if (document.includes(ESCAPE_MARKER)) {
    throw new Error(`Documento já contém o marcador ${ESCAPE_MARKER}; escape ambíguo`);
  }
  let payload = document;
  for (const [raw, escaped] of ESCAPES) payload = payload.split(raw).join(escaped);

  const id = `comprove-${page}`;
  const restore = ESCAPES.map(([raw, escaped]) => `.split(${JSON.stringify(escaped)}).join(${JSON.stringify(raw)})`).join('');
  return `${configBlock()}<div id="${id}-host"></div>
<script type="text/plain" id="${id}-payload">${payload}</script>
<script>
(function () {
  var payload = document.getElementById(${JSON.stringify(`${id}-payload`)});
  var host = document.getElementById(${JSON.stringify(`${id}-host`)});
  if (!payload || !host) return;
  var frame = document.createElement('iframe');
  frame.title = ${JSON.stringify(`Comprove ${page}`)};
  frame.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;border:0;background:#F6F6EE';
  frame.srcdoc = payload.textContent${restore};
  host.appendChild(frame);
  // O Bubble renderiza o elemento HTML num iframe do tamanho do elemento. Expandimos esse iframe para cobrir a
  // tela: a altura configurada no editor deixa de importar e a página do Bubble não rola por baixo.
  try {
    var outer = window.frameElement;
    if (outer) {
      outer.style.cssText += ';position:fixed !important;top:0 !important;left:0 !important;width:100vw !important;height:100vh !important;max-width:none !important;border:0 !important;z-index:2147483000 !important;';
      window.top.document.documentElement.style.overflow = 'hidden';
    }
  } catch (error) {}
})();
</script>
`;
}

fs.mkdirSync(outRoot, { recursive: true });
for (const page of pages) {
  buildBundle(page);
  const document = inlineDocument(page);
  fs.writeFileSync(path.join(outRoot, `${page}.standalone.html`), document);
  const bubble = wrapForBubble(page, document);
  fs.writeFileSync(path.join(outRoot, `${page}.bubble.html`), bubble);
  const kb = (text) => `${(Buffer.byteLength(text) / 1024).toFixed(0)} KB`;
  console.log(`${page}: standalone ${kb(document)} | bubble ${kb(bubble)}`);
}
