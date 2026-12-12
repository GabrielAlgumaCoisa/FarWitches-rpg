// ===== AJUSTE AQUI =====
// 0 = parada na tela | 1 = acompanha a rolagem da página
const velocidadeFrente = 1;
const velocidadeMeio   = 0.16;
const velocidadeFundo  = 0.06;
// =======================

// Agrupar
const camadas = [
    { arvores: document.querySelectorAll("#paralax .frente"), velocidade: velocidadeFrente },
    { arvores: document.querySelectorAll("#paralax .meio"),   velocidade: velocidadeMeio },
    { arvores: document.querySelectorAll("#paralax .fundo"),  velocidade: velocidadeFundo },
];

// Respeita quem desativa animações no sistema
const reduzirMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function atualizar() {
    const alturaJanela = window.innerHeight;

    camadas.forEach((camada) => {
        camada.arvores.forEach((arvore) => {
            const sobra = Math.max(arvore.offsetHeight - alturaJanela, 0);
            const deslocamento = Math.min(window.scrollY * camada.velocidade, sobra);
            arvore.style.transform = `translateY(${-deslocamento}px)`;
        });
    });
}

if (!reduzirMovimento) {
    let esperando = false;

    window.addEventListener("scroll", () => {
        if (esperando) return;
        esperando = true;
        requestAnimationFrame(() => {
            atualizar();
            esperando = false;
        });
    });

    window.addEventListener("resize", atualizar);
    window.addEventListener("load", atualizar);
}