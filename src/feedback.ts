export function notify(message: string, undo?: () => void) {
  let status = document.getElementById('app-notice');
  if (!status) {
    status = document.createElement('div');
    status.id = 'app-notice';
    status.setAttribute('role', 'status');
    document.body.append(status);
  }
  status.textContent = message;
  if (undo) {
    const button = document.createElement('button');
    button.className = 'button ghost';
    button.textContent = 'Desfazer';
    button.onclick = () => { undo(); notify('Registro recuperado.'); };
    status.append(' ', button);
  }
}
export function ask(message: string, accept = 'Confirmar', cancel = 'Cancelar'): Promise<boolean> {
  const focus = document.activeElement;
  const dialog = document.createElement('dialog');
  const text = document.createElement('p');
  text.id = 'app-dialog-message';
  text.textContent = message;
  dialog.setAttribute('aria-labelledby', text.id);
  const form = document.createElement('form');
  form.method = 'dialog';
  for (const [label,value] of [[cancel,'cancel'],[accept,'accept']]) {
    const button = document.createElement('button');
    button.className = 'button';
    button.value = value;
    button.textContent = label;
    if (value === 'cancel') button.autofocus = true;
    form.append(button);
  }
  dialog.append(text, form);
  document.body.append(dialog);
  return new Promise(resolve => {
    dialog.addEventListener('close', () => {
      const accepted = dialog.returnValue === 'accept';
      dialog.remove();
      if (focus instanceof HTMLElement && focus.isConnected) focus.focus();
      resolve(accepted);
    }, { once: true });
    dialog.showModal();
  });
}
