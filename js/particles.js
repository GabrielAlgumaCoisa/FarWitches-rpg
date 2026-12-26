// ===== AJUSTE AQUI =====
<<<<<<< HEAD
const AREA_POR_VAGALUME = 45;    // px² de espaço livre para cada vagalume (menor = mais vagalumes)
=======
const AREA_POR_VAGALUME = 1;    // px² de espaço livre para cada vagalume (menor = mais vagalumes)
>>>>>>> 24bd8a8924a47b732785123af8c17b4a2f6353d9
const MIN_VAGALUMES = 32;
const MAX_VAGALUMES = 64;
const TAMANHO_MIN = 16;             // px (já inclui o brilho em volta)
const TAMANHO_MAX = 32;
const VELOCIDADE_PASSEIO = 22;      // px por segundo, o passeio calmo
const RAIO_MOUSE = 80;              // px: a que distância do mouse eles começam a fugir
<<<<<<< HEAD
const FORCA_FUGA = 900;             // quão forte o mouse empurra
const VELOCIDADE_MAXIMA = 240;      // px por segundo, o limite quando fogem
const COR_BRILHO = "217, 229, 138"; // verde-amarelado dos vagalumes (vermelho, verde, azul)
const COR_NUCLEO = "244, 247, 194"; // o centro, mais claro
const OPACIDADE_MIN = 0.2;          // o brilho pulsa entre esses dois valores (0 a 1)
const OPACIDADE_MAX = 0.5;
=======
const FORCA_FUGA = 450;             // quão forte o mouse empurra
const VELOCIDADE_MAXIMA = 240;      // px por segundo, o limite quando fogem
const COR_BRILHO = "217, 229, 200"; // verde-amarelado dos vagalumes (vermelho, verde, azul)
const COR_NUCLEO = "244, 247, 194"; // o centro, mais claro
const OPACIDADE_MIN = 0.33;          // o brilho pulsa entre esses dois valores (0 a 1)
const OPACIDADE_MAX = 0.66;
>>>>>>> 24bd8a8924a47b732785123af8c17b4a2f6353d9
const CAMADA = 5;                   // z-index: acima do conteúdo da página (que usa 1)

// --- Evitar o centro da tela ---
const EVITAR_CENTRO = true;         // false desliga o efeito
const ELEMENTO_EVITADO = "body";    // o que eles evitam (pode ser "main", por exemplo)
const MARGEM_ZONA = 0;              // px extras de folga ao redor da zona evitada
const DISTANCIA_FREIO = 140;        // px: a partir de que distância da zona começam a desacelerar e desviar
const FORCA_FREIO = 3.5;            // quão rápido perdem a velocidade em direção à zona
const FORCA_DESVIO = 700;           // empurrão pra fora se encostarem ou entrarem na zona
<<<<<<< HEAD
const FORCA_BORDA = 400;            // empurrão que os devolve quando chegam na borda da tela (com a zona ativa)
=======
>>>>>>> 24bd8a8924a47b732785123af8c17b4a2f6353d9
const LATERAL_MINIMA = 100;         // px: se sobrar menos que isso de cada lado (celular), o efeito desliga
const MOSTRAR_ZONA = false;         // true desenha a zona na tela (só pra você testar os valores)

// --- Continuidade entre páginas ---
const MANTER_ENTRE_PAGINAS = true;  // guarda as posições ao sair da página e retoma na seguinte
const TEMPO_MAXIMO_RESTAURAR = 30;  // s: se passar mais que isso entre uma página e outra, recomeça do zero
const CHAVE_ESTADO = "farwitches-vagalumes";   // nome do "cantinho" onde o estado fica guardado
const DPR_MAXIMO = 2;               // limita a nitidez em telas muito densas (poupa processamento)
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
    const zona = { ativa: false, esq: 0, dir: 0, freio: 0 };   // a faixa central que eles evitam
    let tempoBase = 0;   // faz o relógio da animação continuar de onde a página anterior parou

    // Mede onde fica a zona evitada (a coluna do conteúdo), de borda esquerda a borda direita
    function medirZona() {
        zona.ativa = false;
        if (!EVITAR_CENTRO) return;
        const el = document.querySelector(ELEMENTO_EVITADO);
        if (!el) return;
        const r = el.getBoundingClientRect();
        const esq = r.left - MARGEM_ZONA;
        const dir = r.right + MARGEM_ZONA;
        // Se quase não sobra espaço nas laterais (celular), não dá pra evitar: desliga
        if (esq < LATERAL_MINIMA || largura - dir < LATERAL_MINIMA) return;
        zona.ativa = true;
        zona.esq = esq;
        zona.dir = dir;
        zona.freio = Math.min(DISTANCIA_FREIO, esq * 0.8, (largura - dir) * 0.8);
    }

<<<<<<< HEAD
    // Conta quantos vagalumes há em cada lado da zona central
    function contarLados() {
        const meio = (zona.esq + zona.dir) / 2;
        let esq = 0;
        for (const f of vagalumes) if (f.x < meio) esq++;
        return { esq: esq, dir: vagalumes.length - esq };
    }

    // Sorteia um x nas laterais livres: o novo vagalume nasce no lado que tem MENOS vagalumes
    // (sem zona, vale a tela toda)
=======
    // Sorteia um x que cai só nas laterais livres (ou na tela toda, se não há zona)
>>>>>>> 24bd8a8924a47b732785123af8c17b4a2f6353d9
    function sortearX() {
        if (!zona.ativa) return Math.random() * largura;
        const c = contarLados();
        return c.esq <= c.dir ? Math.random() * zona.esq : zona.dir + Math.random() * (largura - zona.dir);
    }

    // Mantém os dois lados com quantidades parecidas (diferença de no máximo 1)
    function equilibrar() {
        if (!zona.ativa) return;
        const meio = (zona.esq + zona.dir) / 2;
        const esq = vagalumes.filter((f) => f.x < meio);
        const dir = vagalumes.filter((f) => f.x >= meio);
        while (Math.abs(esq.length - dir.length) > 1) {
            const origem = esq.length > dir.length ? esq : dir;
            const destino = origem === esq ? dir : esq;
            const f = origem.pop();
            f.x = Math.min(largura, Math.max(0, 2 * meio - f.x));   // espelha a posição pro outro lado
            f.vx = -f.vx;
            destino.push(f);
        }
    }

    function criarVagalume() {
        const angulo = Math.random() * Math.PI * 2;
        return {
            x: sortearX(),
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

    // 3. Ajusta o tamanho da tela de desenho, a zona evitada e a quantidade de vagalumes
    function medirTela() {
        const dpr = Math.min(window.devicePixelRatio || 1, DPR_MAXIMO);
        // clientWidth/clientHeight = a área da janela SEM a barra de rolagem (a mesma do canvas e do mouse)
        largura = document.documentElement.clientWidth;
        altura = document.documentElement.clientHeight;
        canvas.width = largura * dpr;
        canvas.height = altura * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        medirZona();
    }

    function ajustarQuantidade() {
        // A quantidade depende do espaço realmente livre
        const areaLivre = zona.ativa ? altura * (zona.esq + (largura - zona.dir)) : largura * altura;
        const alvo = Math.max(MIN_VAGALUMES, Math.min(MAX_VAGALUMES, Math.round(areaLivre / AREA_POR_VAGALUME)));
        while (vagalumes.length < alvo) vagalumes.push(criarVagalume());
        if (vagalumes.length > alvo) vagalumes.splice(alvo);
        equilibrar();
    }

    function ajustar() {
        medirTela();
        ajustarQuantidade();
    }

    // Guarda o estado ao sair da página (o sessionStorage vale só pra esta aba e some ao fechá-la)
    function salvar() {
        try {
            sessionStorage.setItem(CHAVE_ESTADO, JSON.stringify({
                quando: Date.now(),
                tSim: tempoBase + performance.now() / 1000,
                largura: largura,
                altura: altura,
                v: vagalumes,
            }));
        } catch (erro) { /* sem armazenamento disponível: tudo bem, só não há continuidade */ }
    }

    // Lê o estado deixado pela página anterior e retoma de onde ela parou
    function restaurar() {
        try {
            const bruto = sessionStorage.getItem(CHAVE_ESTADO);
            if (!bruto) return;
            const e = JSON.parse(bruto);
            const intervalo = (Date.now() - e.quando) / 1000;   // quanto tempo passou entre as páginas
            if (!Array.isArray(e.v) || !(e.largura > 0) || !(e.altura > 0)) return;
            if (!(intervalo >= 0 && intervalo <= TEMPO_MAXIMO_RESTAURAR)) return;

            const escalaX = largura / e.largura;    // se a janela mudou de tamanho, reposiciona em proporção
            const escalaY = altura / e.altura;
            const avanco = Math.min(intervalo, 1);  // anda o que andaria nesse intervalo (no máximo 1 s)

            for (const s of e.v) {
                if (!s) continue;
                const campos = [s.x, s.y, s.vx, s.vy, s.tam, s.a, s.b, s.c, s.giro, s.fase, s.freq];
                if (!campos.every(Number.isFinite)) continue;
<<<<<<< HEAD
                s.x = Math.min(largura, Math.max(0, (s.x + s.vx * avanco) * escalaX));
=======
                s.x = (s.x + s.vx * avanco) * escalaX;
>>>>>>> 24bd8a8924a47b732785123af8c17b4a2f6353d9
                s.y = (s.y + s.vy * avanco) * escalaY;
                vagalumes.push(s);
            }
            // o relógio da animação continua do ponto em que a página anterior parou
            tempoBase = e.tSim + intervalo - performance.now() / 1000;
        } catch (erro) { /* dado inválido ou sem armazenamento: começa do zero */ }
    }

    // 4. Calcula o movimento de cada vagalume (dt = tempo desde o quadro anterior, em segundos)
    function atualizar(dt, t) {
        for (const f of vagalumes) {
            // Passeio: uma direção que muda devagar, feita de duas ondas somadas
            const rumo = f.a + 2.2 * Math.sin(t * f.giro + f.b) + 1.3 * Math.sin(t * f.giro * 2.3 + f.c);
            let alvoX = Math.cos(rumo) * VELOCIDADE_PASSEIO;
            let alvoY = Math.sin(rumo) * VELOCIDADE_PASSEIO;

            // Evitar o centro: desacelera ao chegar perto da zona e vira pra longe dela
            if (zona.ativa) {
                const meio = (zona.esq + zona.dir) / 2;
                const lado = f.x < meio ? -1 : 1;                              // -1 = lado esquerdo, 1 = lado direito
                const dist = lado === -1 ? zona.esq - f.x : f.x - zona.dir;    // positivo = fora da zona, negativo = dentro
                const proximidade = Math.min(1, Math.max(0, 1 - dist / zona.freio));   // 0 = longe, 1 = na borda

                if (proximidade > 0) {
                    // o rumo do passeio vai se voltando pra fora, e mais forte quanto mais perto da borda
                    const desvio = proximidade * proximidade;
                    alvoX = alvoX * (1 - desvio) + lado * VELOCIDADE_PASSEIO * desvio;

                    // freia a parte do movimento que vai em direção à zona
                    const emDirecaoZona = -lado * f.vx;
                    if (emDirecaoZona > 0) {
                        f.vx += lado * emDirecaoZona * Math.min(1, FORCA_FREIO * proximidade * dt);
                    }
                }
                // Se encostou ou entrou na zona (por exemplo, empurrado pelo mouse), é empurrado pra fora
                if (dist < 0) {
                    f.vx += lado * FORCA_DESVIO * (0.3 + Math.min(1, -dist / 80)) * dt;
                }
                // Bordas da tela: eles são devolvidos, em vez de reaparecer do outro lado
                if (f.x < 0) f.vx += FORCA_BORDA * Math.min(1, 0.3 - f.x / 40) * dt;
                else if (f.x > largura) f.vx -= FORCA_BORDA * Math.min(1, 0.3 + (f.x - largura) / 40) * dt;
            }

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

<<<<<<< HEAD
            // Em cima e embaixo, quem sai reaparece do lado oposto (nas laterais só se não houver zona central)
=======
            // Quem sai por um lado da tela reaparece do lado oposto
>>>>>>> 24bd8a8924a47b732785123af8c17b4a2f6353d9
            const m = f.tam;
            if (!zona.ativa) {
                if (f.x < -m) f.x = largura + m;
                else if (f.x > largura + m) f.x = -m;
            }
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

        // Só pra testar: mostra a zona evitada (vermelho) e a faixa de desaceleração (amarelo)
        if (MOSTRAR_ZONA && zona.ativa) {
            ctx.fillStyle = "rgba(255, 0, 0, 0.12)";
            ctx.fillRect(zona.esq, 0, zona.dir - zona.esq, altura);
            ctx.fillStyle = "rgba(255, 220, 0, 0.10)";
            ctx.fillRect(zona.esq - zona.freio, 0, zona.freio, altura);
            ctx.fillRect(zona.dir, 0, zona.freio, altura);
        }
    }

    // 6. O laço: repete a cada quadro da tela
    let ultimo = performance.now();
    function quadro(agora) {
        const dt = Math.min((agora - ultimo) / 1000, 0.05);
        ultimo = agora;
        const t = tempoBase + agora / 1000;
        atualizar(dt, t);
        desenhar(t);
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

    // Continuidade: salva ao sair da página (e quando a aba fica escondida)
    if (MANTER_ENTRE_PAGINAS) {
        window.addEventListener("pagehide", salvar);
        document.addEventListener("visibilitychange", () => {
            if (document.visibilityState === "hidden") salvar();
        });
    }

    // Início: mede a tela, retoma os vagalumes da página anterior (se houver) e já desenha o primeiro quadro
    medirTela();
    if (MANTER_ENTRE_PAGINAS) restaurar();
    ajustarQuantidade();
    desenhar(tempoBase + performance.now() / 1000);
    requestAnimationFrame(quadro);
})();