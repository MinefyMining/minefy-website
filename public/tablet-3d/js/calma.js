// Estado de movimento recebido da página que abre a vista 3D (pausa da home).
// Puro, sem DOM: testado em tests/tablet-launch.test.ts.
export const stillFrom = search => new URLSearchParams(search).has('still');
// Só vale a mensagem da mesma origem enviada pela página que abriu a vista (source === parent).
export const motionMessage = (e, origin, parent) =>
 e && e.origin === origin && e.source === parent && e.data && e.data.type === 'minefy-motion' ? !!e.data.still : null;
