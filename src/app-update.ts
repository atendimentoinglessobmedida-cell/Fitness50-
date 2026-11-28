/// <reference types="vite/client" />
import {parseRelease, isNewRelease, type Release} from './release.ts';

declare const __FITNESS50_RELEASE__: Release;

const release = __FITNESS50_RELEASE__;
const versionLabel = document.querySelector<HTMLElement>('#app-version')!;
const status = document.querySelector<HTMLElement>('#update-status')!;
const button = document.querySelector<HTMLButtonElement>('#check-update')!;
const notice = document.querySelector<HTMLElement>('#update-notice')!;
const noticeText = document.querySelector<HTMLElement>('#update-notice-text')!;
const apply = document.querySelector<HTMLButtonElement>('#apply-update')!;
const checkInterval = 5 * 60_000;
let updateAvailable = false;
let lastCheck = -Infinity;
let pending: Promise<Release> | undefined;

versionLabel.textContent = `Versão ${release.version} (${release.revision.slice(0, 8)})`;

async function fetchRelease(): Promise<Release> {
  const url = new URL('version.json', document.baseURI);
  url.searchParams.set('check', crypto.randomUUID());
  const response = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(10000) });
  if (!response.ok) throw new Error('Version request failed');
  return parseRelease(await response.json());
}

async function checkForUpdates(manual = false) {
  if (manual) {
    button.disabled = true;
    status.textContent = 'Verificando atualizações…';
  }

  try {
    const published = await (pending ??= fetchRelease().finally(() => {
      pending = undefined;
      lastCheck = performance.now();
    }));

    updateAvailable = isNewRelease(release,published);
    notice.hidden = !updateAvailable;
    button.textContent = updateAvailable ? 'Recarregar para atualizar' : 'Verificar atualizações';

    if (updateAvailable) {
      noticeText.textContent = `Versão ${published.version} disponível. Salve seu treino antes de recarregar.`;
      if (manual) status.textContent = noticeText.textContent;
    } else if (manual) {
      status.textContent = 'Você já está usando a versão disponível.';
    }
  } catch {
    if (manual) status.textContent = 'Não foi possível verificar agora. Confira a conexão e tente novamente.';
  } finally {
    if (manual) button.disabled = false;
  }
}

function checkWhileVisible() {
  if (document.visibilityState === 'visible' && !pending && performance.now() - lastCheck >= 60_000) {
    void checkForUpdates();
  }
}

button.addEventListener('click', () => {
  if (updateAvailable) window.location.reload();
  else void checkForUpdates(true);
});
apply.addEventListener('click', () => window.location.reload());
document.addEventListener('visibilitychange', checkWhileVisible);
window.addEventListener('online', () => {
  lastCheck = -Infinity;
  checkWhileVisible();
});
window.setInterval(checkWhileVisible, checkInterval);
checkWhileVisible();

if ('serviceWorker' in navigator && window.isSecureContext && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    void navigator.serviceWorker.register(new URL(`${import.meta.env.BASE_URL}sw.js`, document.baseURI), {updateViaCache:'none'}).catch(() => {});
  }, {once:true});
}
