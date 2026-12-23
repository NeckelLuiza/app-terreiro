import { useSyncExternalStore } from 'react';

/** O navegador avisa quando o app pode ser instalado; guardamos o convite para o botão "Instalar agora". */
interface ConviteDeInstalacao extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<unknown>;
}

let convite: ConviteDeInstalacao | null = null;
const ouvintes = new Set<() => void>();
function trocar(novo: ConviteDeInstalacao | null) {
  convite = novo;
  ouvintes.forEach((avisarTela) => avisarTela());
}

window.addEventListener('beforeinstallprompt', (evento) => {
  evento.preventDefault();
  trocar(evento as ConviteDeInstalacao);
});
window.addEventListener('appinstalled', () => trocar(null));

export const usePodeInstalar = () =>
  useSyncExternalStore((ouvinte) => {
    ouvintes.add(ouvinte);
    return () => ouvintes.delete(ouvinte);
  }, () => !!convite);

export async function instalar() {
  const atual = convite;
  trocar(null);
  await atual?.prompt();
}
