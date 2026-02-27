let porcentajePosicion = 50;
let rtaCorrectaE1, rtaCorrectaE2;
let dificultad = 1;
let operacionActual = 'suma';
const paso = 7;

// Variables de Turnos y Tiempo
let equipoActivo = 1;
let tiempoRestante = 12;
let timerInterval;

// Configuración de dificultad
function setDificultad(nivel, btn) {
    dificultad = nivel;
    document.querySelectorAll('.btn-dif').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
}

function iniciarJuego() {
    operacionActual = document.getElementById('select-operacion').value;
    document.getElementById('pantalla-inicio').style.display = 'none';
    document.getElementById('contenedor-juego').style.display = 'flex';

    // Inicializar turnos
    equipoActivo = Math.random() < 0.5 ? 1 : 2; // Turno aleatorio al empezar
    actualizarInterfazTurno();

    generarPregunta(1);
    generarPregunta(2);

    iniciarTemporizador();
}

function actualizarInterfazTurno() {
    const p1 = document.querySelector('.equipo-1');
    const p2 = document.querySelector('.equipo-2');

    if (equipoActivo === 1) {
        p1.classList.add('activo');
        p2.classList.remove('activo');
    } else {
        p2.classList.add('activo');
        p1.classList.remove('activo');
    }
}

function iniciarTemporizador() {
    clearInterval(timerInterval);
    tiempoRestante = 12;
    document.getElementById('timer').innerText = tiempoRestante;
    document.getElementById('contenedor-timer').classList.remove('tiempo-bajo');

    timerInterval = setInterval(() => {
        tiempoRestante--;
        document.getElementById('timer').innerText = tiempoRestante;

        if (tiempoRestante <= 3) {
            document.getElementById('contenedor-timer').classList.add('tiempo-bajo');
        }

        if (tiempoRestante <= 0) {
            clearInterval(timerInterval);
            cambiarTurno(); // Cambio automático al terminar el tiempo
        }
    }, 1000);
}

function cambiarTurno() {
    equipoActivo = (equipoActivo === 1) ? 2 : 1;
    actualizarInterfazTurno();
    iniciarTemporizador();
}

function generarPregunta(equipo) {
    let n1, n2, res, txt, op;

    let max = dificultad === 1 ? 10 : (dificultad === 2 ? 50 : 100);
    n1 = Math.floor(Math.random() * max) + 1;
    n2 = Math.floor(Math.random() * max) + 1;

    op = operacionActual;
    if (op === 'mix') {
        const ops = ['suma', 'resta', 'multi'];
        op = ops[Math.floor(Math.random() * ops.length)];
    }

    if (op === 'suma') {
        res = n1 + n2;
        txt = `${n1} + ${n2}`;
    } else if (op === 'resta') {
        const mayor = Math.max(n1, n2);
        const menor = Math.min(n1, n2);
        res = mayor - menor;
        txt = `${mayor} - ${menor}`;
    } else {
        let maxMult = dificultad === 1 ? 10 : (dificultad === 2 ? 15 : 20);
        n1 = Math.floor(Math.random() * maxMult) + 2;
        n2 = Math.floor(Math.random() * maxMult) + 2;
        res = n1 * n2;
        txt = `${n1} × ${n2}`;
    }

    if (equipo === 1) {
        rtaCorrectaE1 = res;
        document.getElementById('pregunta-e1').innerText = txt;
        document.getElementById('resp-e1').value = '';
    } else {
        rtaCorrectaE2 = res;
        document.getElementById('pregunta-e2').innerText = txt;
        document.getElementById('resp-e2').value = '';
    }
}

function verificar(equipo) {
    // Solo permitir verificar si es el turno del equipo activo
    if (equipo !== equipoActivo) return;

    const input = document.getElementById(`resp-e${equipo}`);
    const valor = parseInt(input.value);

    // Si no hay respuesta, no hacer nada
    if (isNaN(valor)) return;

    const correcta = (equipo === 1) ? rtaCorrectaE1 : rtaCorrectaE2;

    if (valor === correcta) {
        mover(equipo);
        generarPregunta(equipo);
        // Pequeño feedback visual de acierto
        const panel = document.querySelector(`.equipo-${equipo}`);
        panel.classList.add('acierto');
        setTimeout(() => panel.classList.remove('acierto'), 300);
    } else {
        const oponente = (equipo === 1) ? 2 : 1;
        mover(oponente);
        generarPregunta(equipo);

        // Feedback visual de error (sacudida)
        const panel = document.querySelector(`.equipo-${equipo}`);
        panel.classList.add('error-sacudida');
        setTimeout(() => panel.classList.remove('error-sacudida'), 400);
    }
}

function mover(equipo) {
    const cuerda = document.getElementById('cuerda');

    porcentajePosicion = (equipo === 1) ? porcentajePosicion - paso : porcentajePosicion + paso;
    cuerda.style.left = porcentajePosicion + "%";

    const claseTiron = (equipo === 1) ? 'tiron-izquierda' : 'tiron-derecha';

    cuerda.classList.remove('tiron-izquierda', 'tiron-derecha');
    void cuerda.offsetWidth;
    cuerda.classList.add(claseTiron);

    // Remover la clase de tirón después de que termine la animación (400ms)
    // para que la animación continua 'cuerda-viva' pueda seguir activa.
    setTimeout(() => {
        cuerda.classList.remove('tiron-izquierda', 'tiron-derecha');
    }, 400);

    if (porcentajePosicion <= 10) finalizar("Equipo 1 (Azul)");
    if (porcentajePosicion >= 90) finalizar("Equipo 2 (Rojo)");
}

function manejarTeclado(e, inputId) {
    // Solo permitir escribir si es el turno
    const equipoClick = inputId.includes('e1') ? 1 : 2;
    if (equipoClick !== equipoActivo) return;

    if (!e.target.classList.contains('tecla')) return;
    const val = e.target.innerText;
    const input = document.getElementById(inputId);

    if (val === 'C') {
        input.value = '';
    } else {
        if (input.value.length < 5) input.value += val;
    }
}

function finalizar(ganador) {
    clearInterval(timerInterval);
    document.getElementById('texto-ganador').innerText = `¡${ganador} HA GANADO!`;
    document.getElementById('mensaje-victoria').style.display = 'flex';
}
