/* ==========================================
   ANIVERSARIO - JAVASCRIPT COMPLETO
   ========================================== */

const CONTRASENA_SECRETA = "172026";
// Inicio del contador: 17 de agosto de 2026 a las 00:00:00
const FECHA_INICIO = new Date(2026, 7, 17, 0, 0, 0);

// Los MP3 están en la carpeta musica/
const PLAYLIST = [
    { titulo: "Que lo nuestro se quede nuestro - Fara Fara Duo", archivo: "musica/cancion1.mp3" },
    { titulo: "La Magia de Conectar - Edén Muñoz", archivo: "musica/cancion2.mp3" },
    { titulo: "EoO - Bad Bunny", archivo: "musica/cancion3.mp3" }
];

const audio = document.getElementById("audio-fondo");
const btnIniciar = document.getElementById("btn-iniciar");
const inputPassword = document.getElementById("input-password");
const errorPassword = document.getElementById("error-password");
const accesoWrapper = document.querySelector(".acceso-corazon-wrapper");
const candadoCorazon = document.getElementById("candado-corazon");
const pantallaInicio = document.getElementById("pantalla-inicio");
const appPrincipal = document.getElementById("app-principal");
const barraMusica = document.getElementById("barra-musica");
const nombreCancion = document.getElementById("nombre-cancion");
const btnPlayPause = document.getElementById("btn-play-pause");
const btnPrev = document.getElementById("btn-prev");
const btnNext = document.getElementById("btn-next");
const botonesSeccion = document.querySelectorAll(".btn-cancion-seccion");

let indiceCancion = -1;
let observerSecciones = null;
let ultimoApartadoAuto = null;
let usuarioInicioMusica = false;
let destellosIniciados = false;

audio.preload = "auto";
audio.volume = 0.85;

function mostrarNombre(mensaje) {
    nombreCancion.textContent = mensaje;
}

function marcarBotonActivo(indice) {
    botonesSeccion.forEach((boton) => {
        boton.classList.toggle("activa", Number(boton.dataset.cancion) === indice);
    });
}

async function seleccionarYReproducir(indice, porAccionUsuario = false) {
    if (!PLAYLIST.length) return;

    const nuevoIndice = (indice + PLAYLIST.length) % PLAYLIST.length;
    const cancion = PLAYLIST[nuevoIndice];
    const cambio = nuevoIndice !== indiceCancion;

    indiceCancion = nuevoIndice;
    barraMusica.classList.remove("oculto");
    marcarBotonActivo(indiceCancion);
    mostrarNombre(cancion.titulo);

    if (cambio) {
        audio.pause();
        audio.currentTime = 0;
        audio.src = cancion.archivo;
        audio.load();
    }

    if (!porAccionUsuario && !usuarioInicioMusica) {
        btnPlayPause.textContent = "▶️";
        mostrarNombre(cancion.titulo + " · Pulsa reproducir");
        return;
    }

    try {
        await audio.play();
        usuarioInicioMusica = true;
        btnPlayPause.textContent = "⏸️";
        mostrarNombre(cancion.titulo);
    } catch (error) {
        btnPlayPause.textContent = "▶️";
        console.error("No se pudo reproducir " + cancion.archivo, error);
        if (error.name === "NotAllowedError") {
            mostrarNombre("Pulsa ▶️ para iniciar la música");
        } else {
            mostrarNombre("No se pudo cargar: " + cancion.titulo);
        }
    }
}

function detenerYCortarMusica() {
    audio.pause();
    audio.currentTime = 0;
    indiceCancion = -1;
    barraMusica.classList.add("oculto");
    btnPlayPause.textContent = "▶️";
    marcarBotonActivo(-1);
}

// Botón central de reproducir / pausar
btnPlayPause.addEventListener("click", async () => {
    if (indiceCancion === -1) {
        await seleccionarYReproducir(0, true);
        return;
    }

    if (!audio.paused) {
        audio.pause();
        btnPlayPause.textContent = "▶️";
        return;
    }

    try {
        usuarioInicioMusica = true;
        await audio.play();
        btnPlayPause.textContent = "⏸️";
        mostrarNombre(PLAYLIST[indiceCancion].titulo);
    } catch (error) {
        console.error("Error al reproducir:", error);
        mostrarNombre("No se pudo iniciar. Revisa el archivo MP3.");
    }
});

// Siguiente y anterior
btnNext.addEventListener("click", () => {
    seleccionarYReproducir(indiceCancion < 0 ? 0 : indiceCancion + 1, true);
});

btnPrev.addEventListener("click", () => {
    seleccionarYReproducir(indiceCancion < 0 ? PLAYLIST.length - 1 : indiceCancion - 1, true);
});

// Si termina una canción, pasa a la siguiente
audio.addEventListener("ended", () => {
    seleccionarYReproducir(indiceCancion + 1, true);
});

audio.addEventListener("play", () => { btnPlayPause.textContent = "⏸️"; });
audio.addEventListener("pause", () => { btnPlayPause.textContent = "▶️"; });
audio.addEventListener("error", () => {
    btnPlayPause.textContent = "▶️";
    console.error("Error de archivo de audio:", audio.currentSrc, audio.error);
    mostrarNombre("Error de audio: comprueba la carpeta musica");
});

// Botones de música dentro de cada capítulo
botonesSeccion.forEach((boton) => {
    boton.addEventListener("click", () => {
        seleccionarYReproducir(Number(boton.dataset.cancion), true);
    });
});

// Cambio de canción al entrar a un capítulo y corte al avanzar a apartados sin música (como tras EoO)
function activarObservadorSecciones() {
    const secciones = document.querySelectorAll(".seccion");
    if (observerSecciones) observerSecciones.disconnect();

    observerSecciones = new IntersectionObserver((entradas) => {
        entradas.forEach((entrada) => {
            if (!entrada.isIntersecting) return;
            entrada.target.classList.add("visible");

            const id = entrada.target.dataset.seccion;
            if (!id || id === ultimoApartadoAuto) return;

            const apartadoAnterior = ultimoApartadoAuto;
            ultimoApartadoAuto = id;

            if (id === "fifa") {
                detenerYCortarMusica();
                return;
            }

            const indiceAuto = entrada.target.dataset.cancionAuto;
            if (indiceAuto !== undefined) {
                seleccionarYReproducir(Number(indiceAuto), false);
            } else if (apartadoAnterior === "uni" || id === "notas" || id === "carta") {
                detenerYCortarMusica();
            }
        });
    }, { threshold: 0.35 });

    secciones.forEach((seccion) => observerSecciones.observe(seccion));
}

// Destellos flotantes
function crearDestello() {
    const destello = document.createElement("div");
    const simbolos = ["✨", "💙", "💜", "💛", "🫧"];
    destello.className = "destello";
    destello.textContent = simbolos[Math.floor(Math.random() * simbolos.length)];
    destello.style.left = Math.random() * 100 + "vw";
    destello.style.fontSize = (Math.random() * 10 + 12) + "px";
    destello.style.animationDuration = (Math.random() * 3 + 4) + "s";
    document.body.appendChild(destello);
    setTimeout(() => destello.remove(), 7000);
}

// Contraseña
function validarContrasena() {
    if (inputPassword.value.trim() !== CONTRASENA_SECRETA) {
        errorPassword.textContent = "Contraseña incorrecta ✨";
        inputPassword.value = "";
        accesoWrapper.classList.remove("vibrar");
        void accesoWrapper.offsetWidth;
        accesoWrapper.classList.add("vibrar");
        return;
    }

    errorPassword.textContent = "";
    usuarioInicioMusica = true;
    candadoCorazon.classList.add("desbloqueado");
    setTimeout(() => pantallaInicio.classList.add("desvanecer"), 320);

    setTimeout(() => {
        pantallaInicio.classList.add("oculto");
        appPrincipal.classList.remove("oculto");
        activarObservadorSecciones();
        if (!destellosIniciados) {
            destellosIniciados = true;
            setInterval(crearDestello, 1100);
        }
    }, 950);
}

btnIniciar.addEventListener("click", validarContrasena);
inputPassword.addEventListener("keydown", (evento) => {
    if (evento.key === "Enter") validarContrasena();
});

// Contador desde el 17 de agosto de 2026
function actualizarContador() {
    const diferencia = Math.max(0, Date.now() - FECHA_INICIO.getTime());

    const valores = {
        dias: Math.floor(diferencia / 86400000),
        horas: Math.floor((diferencia / 3600000) % 24),
        minutos: Math.floor((diferencia / 60000) % 60),
        segundos: Math.floor((diferencia / 1000) % 60)
    };

    Object.entries(valores).forEach(([id, valor]) => {
        const elemento = document.getElementById(id);
        if (elemento) elemento.textContent = String(valor).padStart(2, "0");
    });
}
actualizarContador();
setInterval(actualizarContador, 1000);

// Carta interactiva
const sobre = document.getElementById("sobre");
if (sobre) sobre.addEventListener("click", () => sobre.classList.toggle("abierto"));

console.log("Página de aniversario cargada correctamente 💗");
console.log("Canciones configuradas:", PLAYLIST.map(cancion => cancion.archivo));