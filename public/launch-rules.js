// Regras puras da abertura do tablet, sem DOM: usadas por launch.js e testadas em tests/tablet-launch.test.ts.

// A reprodução automática para em qualquer comando de rolagem do visitante: roda, arraste, tecla ou toque fora.
// Ficam de fora o toque/clique no próprio botão e Enter/Espaço com o foco nele: o gesto inteiro
// (pointerdown → touchstart → touchend → click) alterna só uma vez, pelo evento click.
export function interrupts(type, key, onButton) {
 if (type === 'wheel' || type === 'touchmove') return true;
 if (type === 'pointerdown' || type === 'touchstart') return !onButton;
 if (type === 'keydown') return !(onButton && (key === 'Enter' || key === ' ' || key === 'Spacebar'));
 return false;
}

// Rolagem feita por outro meio (barra, leitor de tela, âncora) também devolve o controle ao visitante.
export const drifted = (expected, actual) => Math.abs(actual - expected) > 3;

// A vista 3D nasce parada quando a home está pausada ou o sistema pede menos movimento.
export const viewerSrc = (src, still) => still ? src + (src.includes('?') ? '&' : '?') + 'still=1' : src;
