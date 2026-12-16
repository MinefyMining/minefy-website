// Regras puras da abertura do tablet, sem DOM: usadas por launch.js e testadas em tests/tablet-launch.test.ts.

// A reprodução automática para em qualquer comando de rolagem do visitante: roda, toque, tecla ou clique fora.
// Ficam de fora só o clique no próprio botão e Enter/Espaço com o foco nele, que alternam pelo evento click.
export function interrupts(type, key, onButton) {
 if (type === 'wheel' || type === 'touchstart') return true;
 if (type === 'pointerdown') return !onButton;
 if (type === 'keydown') return !(onButton && (key === 'Enter' || key === ' ' || key === 'Spacebar'));
 return false;
}

// Rolagem feita por outro meio (barra, leitor de tela, âncora) também devolve o controle ao visitante.
export const drifted = (expected, actual) => Math.abs(actual - expected) > 3;

// A vista 3D nasce parada quando a home está pausada ou o sistema pede menos movimento.
export const viewerSrc = (src, still) => still ? src + (src.includes('?') ? '&' : '?') + 'still=1' : src;
