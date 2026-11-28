declare const __FITNESS50_RELEASE__: { version: string; revision: string };

const release = __FITNESS50_RELEASE__;
const versionLabel = document.querySelector<HTMLElement>('#app-version')!;
const status = document.querySelector<HTMLElement>('#update-status')!;
const button = document.querySelector<HTMLButtonElement>('#check-update')!;
let updateAvailable = false;

versionLabel.textContent = `Versão ${release.version} (${release.revision.slice(0, 8)})`;

button.addEventListener('click', async () => {
  if (updateAvailable) {
    window.location.reload();
    return;
  }

  button.disabled = true;
  status.textContent = 'Verificando atualizações…';

  try {
    const url = new URL('version.json', document.baseURI);
    url.searchParams.set('check', crypto.randomUUID());
    const response = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(10000) });
    if (!response.ok) throw new Error('Version request failed');

    const published = await response.json();
    if (typeof published?.version !== 'string' || typeof published.revision !== 'string' || !published.revision) {
      throw new Error('Invalid version response');
    }

    updateAvailable = published.version !== release.version || published.revision !== release.revision;
    if (updateAvailable) {
      button.textContent = 'Recarregar para atualizar';
      status.textContent = `Versão ${published.version} disponível. Salve as alterações em andamento antes de recarregar.`;
    } else {
      status.textContent = 'Você já está usando a versão disponível.';
    }
  } catch {
    status.textContent = 'Não foi possível verificar agora. Confira a conexão e tente novamente.';
  } finally {
    button.disabled = false;
  }
});
