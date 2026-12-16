// Estado de movimento recebido da página que abre a vista 3D (pausa da home).
// Puro, sem DOM: testado em tests/tablet-launch.test.ts.
export const stillFrom = search => new URLSearchParams(search).has('still');
export const motionMessage = (e, origin) =>
 e && e.origin === origin && e.data && e.data.type === 'minefy-motion' ? !!e.data.still : null;
