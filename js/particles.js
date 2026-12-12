// ===== AJUSTE AQUI =====
const AREA_POR_VAGALUME = 45000;    // px² de tela para cada vagalume (menor = mais vagalumes)
const MIN_VAGALUMES = 16;
const MAX_VAGALUMES = 32;
const TAMANHO_MIN = 16;             // px (já inclui o brilho em volta)
const TAMANHO_MAX = 32;
const VELOCIDADE_PASSEIO = 22;      // px por segundo, o passeio calmo
const RAIO_MOUSE = 80;             // px: a que distância do mouse eles começam a fugir
const FORCA_FUGA = 900;             // quão forte o mouse empurra
const VELOCIDADE_MAXIMA = 240;      // px por segundo, o limite quando fogem
const COR_BRILHO = "217, 229, 138"; // verde-amarelado dos vagalumes (vermelho, verde, azul)
const COR_NUCLEO = "244, 247, 194"; // o centro, mais claro
const OPACIDADE_MIN = 0.2;          // o brilho pulsa entre esses dois valores (0 a 1)
const OPACIDADE_MAX = 0.5;
const CAMADA = 5;                   // z-index: acima do conteúdo da página (que usa 1)
// =======================

(function () {
    // Respeita quem desativa animações no sistema
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    // 1. Cria a tela de desenho, fixa na janela, por cima de tudo (sem bloquear cliques)
    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    canvas.style.cssText = `position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:${CAMADA};`;
    document.body.prepend(canvas);
    const ctx = canvas.getContext("2d");

    // 2. Desenha UMA vez o brilho de um vagalume numa tela escondida, e depois só o copia
    const sprite = document.createElement("canvas");
    sprite.width = sprite.height = 64;
    const sctx = sprite.getContext("2d");
    const brilho = sctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    brilho.addColorStop(0, `rgba(${COR_NUCLEO}, 1)`);
    brilho.addColorStop(0.07, `rgba(${COR_BRILHO}, 0.9)`);
    brilho.addColorStop(0.25, `rgba(${COR_BRILHO}, 0.3)`);
    brilho.addColorStop(1, `rgba(${COR_BRILHO}, 0)`);
    sctx.fillStyle = brilho;
    sctx.fillRect(0, 0, 64, 64);

    let largura = 0;
    let altura = 0;
    const vagalumes = [];
    const mouse = { x: -9999, y: -9999 };   // começa "longe", fora da tela

    function criarVagalume() {
        const angulo = Math.random() * Math.PI * 2;
        return {
            x: Math.random() * largura,
            y: Math.random() * altura,
            vx: Math.cos(angulo) * VELOCIDADE_PASSEIO,
            vy: Math.sin(angulo) * VELOCIDADE_PASSEIO,
            tam: TAMANHO_MIN + Math.random() * (TAMANHO_MAX - TAMANHO_MIN),
            // números aleatórios que fazem cada vagalume ter o seu jeito de voar e de piscar
            a: Math.random() * Math.PI * 2,
            b: Math.random() * Math.PI * 2,
            c: Math.random() * Math.PI * 2,
            giro: 0.15 + Math.random() * 0.35,
            fase: Math.random() * Math.PI * 2,
            freq: 0.6 + Math.random() * 1.4,
        };
    }

    // 3. Ajusta o tamanho da tela de desenho e a quantidade de vagalumes
    function ajustar() {
        const dpr = window.devicePixelRatio || 1;
        largura = window.innerWidth;
        altura = window.innerHeight;
        canvas.width = largura * dpr;
        canvas.height = altura * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const alvo = Math.max(MIN_VAGALUMES, Math.min(MAX_VAGALUMES, Math.round((largura * altura) / AREA_POR_VAGALUME)));
        while (vagalumes.length < alvo) vagalumes.push(criarVagalume());
        if (vagalumes.length > alvo) vagalumes.splice(alvo);
    }

    // 4. Calcula o movimento de cada vagalume (dt = tempo desde o quadro anterior, em segundos)
    function atualizar(dt, t) {
        for (const f of vagalumes) {
            // Passeio: uma direção que muda devagar, feita de duas ondas somadas
            const rumo = f.a + 2.2 * Math.sin(t * f.giro + f.b) + 1.3 * Math.sin(t * f.giro * 2.3 + f.c);
            const alvoX = Math.cos(rumo) * VELOCIDADE_PASSEIO;
            const alvoY = Math.sin(rumo) * VELOCIDADE_PASSEIO;
            const suavizar = Math.min(1, 1.2 * dt);
            f.vx += (alvoX - f.vx) * suavizar;
            f.vy += (alvoY - f.vy) * suavizar;

            // Fuga do mouse: quanto mais perto, mais forte o empurrão, no sentido contrário ao mouse
            const dx = f.x - mouse.x;
            const dy = f.y - mouse.y;
            const dist = Math.hypot(dx, dy);
            if (dist < RAIO_MOUSE && dist > 0.001) {
                const forca = Math.pow(1 - dist / RAIO_MOUSE, 2) * FORCA_FUGA;
                f.vx += (dx / dist) * forca * dt;
                f.vy += (dy / dist) * forca * dt;
            }

            // Limita a velocidade
            const v = Math.hypot(f.vx, f.vy);
            if (v > VELOCIDADE_MAXIMA) {
                f.vx *= VELOCIDADE_MAXIMA / v;
                f.vy *= VELOCIDADE_MAXIMA / v;
            }

            f.x += f.vx * dt;
            f.y += f.vy * dt;

            // Quem sai por um lado da tela reaparece do lado oposto
            const m = f.tam;
            if (f.x < -m) f.x = largura + m;
            else if (f.x > largura + m) f.x = -m;
            if (f.y < -m) f.y = altura + m;
            else if (f.y > altura + m) f.y = -m;
        }
    }

    // 5. Desenha todos, com um brilho que pulsa devagar
    function desenhar(t) {
        ctx.clearRect(0, 0, largura, altura);
        for (const f of vagalumes) {
            ctx.globalAlpha = OPACIDADE_MIN + (OPACIDADE_MAX - OPACIDADE_MIN) * (0.5 + 0.5 * Math.sin(t * f.freq + f.fase));
            ctx.drawImage(sprite, f.x - f.tam / 2, f.y - f.tam / 2, f.tam, f.tam);
        }
        ctx.globalAlpha = 1;
    }

    // 6. O laço: repete a cada quadro da tela
    let ultimo = performance.now();
    function quadro(agora) {
        const dt = Math.min((agora - ultimo) / 1000, 0.05);
        ultimo = agora;
        atualizar(dt, agora / 1000);
        desenhar(agora / 1000);
        requestAnimationFrame(quadro);
    }

    // 7. Acompanha o mouse (e o dedo, no celular)
    window.addEventListener("pointermove", (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
    });
    function afastarMouse() {
        mouse.x = -9999;
        mouse.y = -9999;
    }
    document.documentElement.addEventListener("mouseleave", afastarMouse);
    window.addEventListener("blur", afastarMouse);
    window.addEventListener("pointerup", (e) => {
        if (e.pointerType === "touch") afastarMouse();
    });

    window.addEventListener("resize", ajustar);
    ajustar();
    requestAnimationFrame(quadro);
})();