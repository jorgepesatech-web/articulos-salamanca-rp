// ======================================================
// SALAMANCA RP
// CENTRO OFICIAL DE DOCUMENTACIÓN
// CATÁLOGO DE ARTÍCULOS 4.0
// ======================================================


// ======================================================
// ELEMENTOS DEL DOM
// ======================================================

const buscador = document.getElementById("buscador");
const filtroCategoria = document.getElementById("filtroCategoria");
const mostrarInactivos = document.getElementById("mostrarInactivos");

const listaArticulos = document.getElementById("listaArticulos");
const contadorResultados = document.getElementById("contadorResultados");
const mensajeSinResultados = document.getElementById("mensajeSinResultados");
const limpiarFiltros = document.getElementById("limpiarFiltros");
const resultadosBusqueda = document.getElementById("resultadosBusqueda");

const botonesCategorias = document.querySelectorAll(".categoria-enlace");

const accesosCategoria = document.querySelectorAll(
    ".acceso-tarjeta[data-categoria]"
);

const contadorLateral = document.querySelector(
    ".menu-estadisticas strong"
);

const enlaceTodosArticulos = document.querySelector(
    '.navegacion a[href="#listaArticulos"]'
);

const enlaceInicio = document.querySelector(
    '.navegacion a[href="#"]'
);

const tarjetasIndicadores = document.querySelectorAll(
    ".panel-indicadores .indicador-tarjeta"
);


// ======================================================
// VARIABLES
// ======================================================

let articulos = [];
let resultadosActuales = [];
let indiceResultadoSeleccionado = -1;


// ======================================================
// CONFIGURACIÓN VISUAL DE CATEGORÍAS
// ======================================================

const configuracionCategorias = {

    "Tráfico": {
        icono: "▣",
        imagen: "./imagenes/portada.png",
        clase: "categoria-trafico"
    },

    "Orden Público": {
        icono: "♜",
        imagen: "./imagenes/portada.png",
        clase: "categoria-orden-publico"
    },

    "Robos y Asaltos": {
        icono: "◈",
        imagen: "./imagenes/portada.png",
        clase: "categoria-robos"
    },

    "Integridad Personal": {
        icono: "♙",
        imagen: "./imagenes/portada.png",
        clase: "categoria-integridad"
    },

    "Armas y Objetos": {
        icono: "⚒",
        imagen: "./imagenes/portada.png",
        clase: "categoria-armas"
    },

    "Divisas y Patrimonio": {
        icono: "▤",
        imagen: "./imagenes/portada.png",
        clase: "categoria-divisas"
    },

    "Salud Pública": {
        icono: "✚",
        imagen: "./imagenes/portada.png",
        clase: "categoria-salud"
    },

    "Documentación y Licencias": {
        icono: "▣",
        imagen: "./imagenes/portada.png",
        clase: "categoria-documentacion"
    },

    "Administración y Autoridad": {
        icono: "♜",
        imagen: "./imagenes/portada.png",
        clase: "categoria-administracion"
    }

};


// ======================================================
// CARGAR ARTÍCULOS
// ======================================================

async function cargarArticulos() {

    try {

        const respuesta = await fetch("./config/articulos.json");

        if (!respuesta.ok) {
            throw new Error(
                `Error HTTP ${respuesta.status}: no se pudo cargar el catálogo.`
            );
        }

        const datos = await respuesta.json();

        if (!Array.isArray(datos)) {
            throw new Error(
                "El archivo JSON no contiene una lista válida."
            );
        }

        articulos = datos;

        cargarCategorias();

        actualizarEstadisticas();

        actualizarContadorLateral();

        actualizarCategoriaActiva();

        mostrarResultados();

        console.log(
            `[ARTÍCULOS] ${articulos.length} artículos cargados correctamente.`
        );

    } catch (error) {

        console.error("[ARTÍCULOS] Error:", error);

        listaArticulos.replaceChildren();

        const mensaje = document.createElement("div");
        mensaje.className = "mensaje-carga";

        const titulo = document.createElement("h3");
        titulo.textContent = "No se pudo cargar el catálogo";

        const descripcion = document.createElement("p");
        descripcion.textContent =
            "Comprueba que config/articulos.json existe y contiene un JSON válido.";

        mensaje.append(titulo, descripcion);

        listaArticulos.appendChild(mensaje);

        contadorResultados.textContent =
            "Error al cargar los artículos";

    }

}


// ======================================================
// CARGAR CATEGORÍAS
// ======================================================

function cargarCategorias() {

    const categorias = [
        ...new Set(
            articulos
                .map(articulo => articulo.categoria)
                .filter(Boolean)
        )
    ];

    categorias.sort((a, b) =>
        a.localeCompare(b, "es")
    );

    filtroCategoria.replaceChildren();

    const opcionTodas = document.createElement("option");

    opcionTodas.value = "todas";
    opcionTodas.textContent = "Todas las categorías";

    filtroCategoria.appendChild(opcionTodas);

    categorias.forEach(categoria => {

        const opcion = document.createElement("option");

        opcion.value = categoria;
        opcion.textContent = categoria;

        filtroCategoria.appendChild(opcion);

    });

}


// ======================================================
// ESTADÍSTICAS
// ======================================================

function actualizarEstadisticas() {

    const total = articulos.length;

    const activos = articulos.filter(estaActivo).length;

    const categorias = new Set(
        articulos
            .map(articulo => articulo.categoria)
            .filter(Boolean)
    ).size;

    const valores = [
        total,
        categorias,
        activos
    ];

    tarjetasIndicadores.forEach((tarjeta, indice) => {

        const valor = tarjeta.querySelector(".indicador-valor");

        if (valor && valores[indice] !== undefined) {

            valor.textContent = indice === 2
                ? String(valores[indice])
                : String(valores[indice]).padStart(2, "0");

        }

    });

    const descripciones = [
        "Artículos registrados",
        "Categorías documentales",
        "Artículos activos"
    ];

    tarjetasIndicadores.forEach((tarjeta, indice) => {

        const descripcion = tarjeta.querySelector(
            ".indicador-descripcion"
        );

        if (descripcion && descripciones[indice]) {
            descripcion.textContent = descripciones[indice];
        }

    });

    document.documentElement.dataset.totalArticulos = total;
    document.documentElement.dataset.articulosActivos = activos;
    document.documentElement.dataset.articulosInactivos = total - activos;
    document.documentElement.dataset.totalCategorias = categorias;

}


// ======================================================
// CONTADOR LATERAL
// ======================================================

function actualizarContadorLateral() {

    if (contadorLateral) {
        contadorLateral.textContent = articulos.length;
    }

}


// ======================================================
// NORMALIZAR TEXTO
// ======================================================

function normalizarTexto(texto) {

    return String(texto ?? "")
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .trim();

}


// ======================================================
// COMPROBAR ESTADO DEL ARTÍCULO
// ======================================================

function estaActivo(articulo) {

    return (
        articulo.activo === true ||
        articulo.activo === 1 ||
        articulo.activo === "1"
    );

}


// ======================================================
// FILTRAR ARTÍCULOS
// ======================================================

function filtrarArticulos() {

    const busqueda = normalizarTexto(buscador.value);

    const categoria = filtroCategoria.value;

    const incluirInactivos = mostrarInactivos.checked;

    return articulos.filter(articulo => {

        if (!incluirInactivos && !estaActivo(articulo)) {
            return false;
        }

        if (
            categoria !== "todas" &&
            articulo.categoria !== categoria
        ) {
            return false;
        }

        const contenido = normalizarTexto([

            articulo.codigo,
            articulo.nombre,
            articulo.descripcion,
            articulo.categoria,
            articulo.multa,
            articulo.prision,
            articulo.puntos

        ].join(" "));

        return contenido.includes(busqueda);

    });

}


// ======================================================
// FORMATEAR CANTIDADES
// ======================================================

function formatearCantidad(valor, unidad = "") {

    if (
        valor === null ||
        valor === undefined ||
        valor === ""
    ) {
        return "No especificado";
    }

    if (typeof valor === "number") {

        return valor === 0
            ? "No"
            : `${valor}${unidad}`;

    }

    if (typeof valor === "boolean") {
        return valor ? "Sí" : "No";
    }

    const texto = String(valor).trim();

    if (!texto) {
        return "No especificado";
    }

    if (texto.toLowerCase() === "true") {
        return "Sí";
    }

    if (texto.toLowerCase() === "false") {
        return "No";
    }

    return `${texto}${unidad}`;

}


// ======================================================
// FORMATEAR OPCIONES BOOLEANAS
// ======================================================

function formatearBooleano(valor) {

    if (
        valor === true ||
        valor === 1 ||
        valor === "1" ||
        String(valor).toLowerCase() === "true"
    ) {
        return "Sí";
    }

    if (
        valor === false ||
        valor === 0 ||
        valor === "0" ||
        String(valor).toLowerCase() === "false" ||
        valor === null ||
        valor === undefined ||
        valor === ""
    ) {
        return "No";
    }

    return String(valor);

}


// ======================================================
// CREAR ELEMENTO DE SANCIÓN
// ======================================================

function crearDatoSancion(titulo, valor) {

    const elemento = document.createElement("div");

    elemento.className = "sancion-elemento";

    const etiqueta = document.createElement("span");

    etiqueta.className = "sancion-etiqueta";
    etiqueta.textContent = titulo;

    const contenido = document.createElement("strong");

    contenido.className = "sancion-valor";
    contenido.textContent = valor;

    elemento.append(etiqueta, contenido);

    return elemento;

}


// ======================================================
// OBTENER CONFIGURACIÓN DE CATEGORÍA
// ======================================================

function obtenerConfiguracionCategoria(categoria) {

    return configuracionCategorias[categoria] || {
        icono: "▤",
        imagen: "./imagenes/portada.png",
        clase: "categoria-general"
    };

}


// ======================================================
// CREAR TARJETA DE ARTÍCULO
// ======================================================

function crearTarjeta(articulo) {

    const activo = estaActivo(articulo);

    const configuracion = obtenerConfiguracionCategoria(
        articulo.categoria
    );

    const tarjeta = document.createElement("article");

    tarjeta.className = "articulo";

    if (!activo) {
        tarjeta.classList.add("articulo-inactivo");
    }

    tarjeta.dataset.codigo = articulo.codigo || "";
    tarjeta.dataset.categoria = articulo.categoria || "";


    // ==================================================
    // PARTE VISUAL
    // ==================================================

    const visual = document.createElement("div");

    visual.className = `articulo-visual ${configuracion.clase}`;

    visual.style.backgroundImage = `
        linear-gradient(
            90deg,
            rgba(9,11,15,.94),
            rgba(9,11,15,.35)
        ),
        url("${configuracion.imagen}")
    `;


    // CÓDIGO

    const codigo = document.createElement("span");

    codigo.className = "articulo-codigo";
    codigo.textContent = articulo.codigo || "SIN CÓDIGO";


    // ESTADO

    const estado = document.createElement("span");

    estado.className = `articulo-estado ${activo ? "activo" : "inactivo"}`;
    estado.textContent = activo ? "ACTIVO" : "INACTIVO";

    visual.append(codigo, estado);


    // ==================================================
    // CONTENIDO
    // ==================================================

    const contenido = document.createElement("div");

    contenido.className = "articulo-contenido";


    // NOMBRE

    const nombre = document.createElement("h3");

    nombre.className = "articulo-nombre";

    nombre.textContent =
        articulo.nombre || "Artículo sin nombre";


    // DESCRIPCIÓN

    const descripcion = document.createElement("p");

    descripcion.className = "articulo-descripcion";

    descripcion.textContent =
        articulo.descripcion || "Sin descripción disponible.";


    // CATEGORÍA

    const categoria = document.createElement("span");

    categoria.className = "articulo-categoria";

    categoria.textContent =
        `${configuracion.icono} ${articulo.categoria || "Sin categoría"}`;


    // ==================================================
    // SANCIONES
    // ==================================================

    const sanciones = document.createElement("div");

    sanciones.className = "articulo-sanciones";


    const datos = [

        [
            "Multa",
            formatearCantidad(articulo.multa, " €")
        ],

        [
            "Prisión",
            formatearCantidad(articulo.prision)
        ],

        [
            "Puntos",
            formatearCantidad(articulo.puntos)
        ],

        [
            "Retirada de carnet",
            formatearBooleano(articulo.retirada_carnet)
        ],

        [
            "Incautación de vehículo",
            formatearBooleano(articulo.incautacion_vehiculo)
        ],

        [
            "Retirada de armas",
            formatearBooleano(articulo.retirada_armas)
        ],

        [
            "Vehículo inmovilizado",
            formatearBooleano(articulo.vehiculo_inmovilizado)
        ]

    ];


    datos.forEach(([titulo, valor]) => {

        sanciones.appendChild(
            crearDatoSancion(titulo, valor)
        );

    });


    // ==================================================
    // MONTAR CONTENIDO
    // ==================================================

    contenido.append(
        nombre,
        descripcion,
        categoria,
        sanciones
    );


    // ==================================================
    // MONTAR TARJETA
    // ==================================================

    tarjeta.append(
        visual,
        contenido
    );

    return tarjeta;

}


// ======================================================
// MOSTRAR RESULTADOS
// ======================================================

function mostrarResultados() {

    const resultados = filtrarArticulos();

    listaArticulos.replaceChildren();

    contadorResultados.textContent =
        `${resultados.length} de ${articulos.length} artículos encontrados`;

    mensajeSinResultados.hidden =
        resultados.length !== 0;

    if (resultados.length === 0) {
        return;
    }

    const fragmento = document.createDocumentFragment();

    resultados.forEach(articulo => {

        fragmento.appendChild(
            crearTarjeta(articulo)
        );

    });

    listaArticulos.appendChild(fragmento);

}


// ======================================================
// ACTUALIZAR NAVEGACIÓN ACTIVA
// ======================================================

function actualizarCategoriaActiva() {

    const categoriaSeleccionada = filtroCategoria.value;

    botonesCategorias.forEach(boton => {

        boton.classList.toggle(
            "activo",
            categoriaSeleccionada !== "todas" &&
            boton.dataset.categoria === categoriaSeleccionada
        );

    });

    accesosCategoria.forEach(boton => {

        boton.classList.toggle(
            "activo",
            categoriaSeleccionada !== "todas" &&
            boton.dataset.categoria === categoriaSeleccionada
        );

    });

    if (enlaceTodosArticulos) {

        enlaceTodosArticulos.classList.toggle(
            "activo",
            categoriaSeleccionada === "todas"
        );

    }

    if (enlaceInicio) {
        enlaceInicio.classList.remove("activo");
    }

}


// ======================================================
// SELECCIONAR CATEGORÍA
// ======================================================

function seleccionarCategoria(categoria) {

    filtroCategoria.value = categoria;

    buscador.value = "";

    ocultarResultadosBusqueda();

    actualizarCategoriaActiva();

    mostrarResultados();

    document.getElementById("listaCatalogo")
        .scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

}


// ======================================================
// RESTABLECER FILTROS
// ======================================================

function restablecerFiltros() {

    buscador.value = "";

    filtroCategoria.value = "todas";

    mostrarInactivos.checked = false;

    ocultarResultadosBusqueda();

    actualizarCategoriaActiva();

    mostrarResultados();

}


// ======================================================
// OCULTAR RESULTADOS DE BÚSQUEDA
// ======================================================

function ocultarResultadosBusqueda() {

    if (!resultadosBusqueda) {
        return;
    }

    resultadosBusqueda.hidden = true;

    resultadosBusqueda.replaceChildren();

    resultadosActuales = [];

    indiceResultadoSeleccionado = -1;

}


// ======================================================
// CREAR RESULTADO DEL BUSCADOR
// ======================================================

function crearResultadoBusqueda(articulo, indice) {

    const boton = document.createElement("button");

    boton.type = "button";
    boton.className = "resultado-busqueda";
    boton.setAttribute("role", "option");

    boton.addEventListener("mouseenter", () => {

        indiceResultadoSeleccionado = indice;

        actualizarSeleccionBusqueda();

    });

    boton.addEventListener("click", () => {

        seleccionarArticulo(articulo);

    });


    const nombre = document.createElement("strong");

    nombre.textContent =
        articulo.nombre || "Artículo sin nombre";


    const codigo = document.createElement("small");

    codigo.textContent =
        articulo.codigo || "SIN CÓDIGO";


    const categoria = document.createElement("span");

    categoria.textContent =
        articulo.categoria || "Sin categoría";


    boton.append(
        nombre,
        codigo,
        categoria
    );

    return boton;

}


// ======================================================
// ACTUALIZAR SELECCIÓN DEL BUSCADOR
// ======================================================

function actualizarSeleccionBusqueda() {

    if (!resultadosBusqueda) {
        return;
    }

    const botones = resultadosBusqueda.querySelectorAll(
        ".resultado-busqueda"
    );

    botones.forEach((boton, indice) => {

        const seleccionado =
            indice === indiceResultadoSeleccionado;

        boton.setAttribute(
            "aria-selected",
            String(seleccionado)
        );

        if (seleccionado) {
            boton.scrollIntoView({
                block: "nearest"
            });
        }

    });

}


// ======================================================
// MOSTRAR SUGERENCIAS
// ======================================================

function mostrarResultadosBusqueda() {

    if (!resultadosBusqueda) {
        return;
    }

    const busqueda = normalizarTexto(buscador.value);

    if (busqueda.length < 2) {

        ocultarResultadosBusqueda();

        return;

    }

    resultadosActuales = articulos
        .filter(articulo => {

            if (!mostrarInactivos.checked && !estaActivo(articulo)) {
                return false;
            }

            const contenido = normalizarTexto([

                articulo.codigo,
                articulo.nombre,
                articulo.descripcion,
                articulo.categoria

            ].join(" "));

            return contenido.includes(busqueda);

        })
        .slice(0, 8);

    resultadosBusqueda.replaceChildren();

    indiceResultadoSeleccionado = -1;

    if (resultadosActuales.length === 0) {

        const mensaje = document.createElement("div");

        mensaje.className = "resultado-busqueda";

        mensaje.textContent = "No se encontraron coincidencias.";

        resultadosBusqueda.appendChild(mensaje);

        resultadosBusqueda.hidden = false;

        return;

    }

    resultadosActuales.forEach((articulo, indice) => {

        resultadosBusqueda.appendChild(
            crearResultadoBusqueda(articulo, indice)
        );

    });

    resultadosBusqueda.hidden = false;

}


// ======================================================
// SELECCIONAR ARTÍCULO DESDE EL BUSCADOR
// ======================================================

function seleccionarArticulo(articulo) {

    buscador.value = articulo.codigo || articulo.nombre;

    filtroCategoria.value = articulo.categoria || "todas";

    ocultarResultadosBusqueda();

    actualizarCategoriaActiva();

    mostrarResultados();

    const tarjetas = listaArticulos.querySelectorAll(".articulo");

    const tarjeta = [...tarjetas].find(elemento =>
        elemento.dataset.codigo === String(articulo.codigo || "")
    );

    if (!tarjeta) {
        return;
    }

    tarjeta.classList.add("destacado");

    tarjeta.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

    setTimeout(() => {

        tarjeta.classList.remove("destacado");

    }, 3500);

}


// ======================================================
// EVENTO DEL BUSCADOR
// ======================================================

buscador.addEventListener("input", () => {

    actualizarCategoriaActiva();

    mostrarResultados();

    mostrarResultadosBusqueda();

});


// ======================================================
// TECLADO DEL BUSCADOR
// ======================================================

buscador.addEventListener("keydown", evento => {

    if (!resultadosBusqueda || resultadosBusqueda.hidden) {
        return;
    }

    if (evento.key === "ArrowDown") {

        evento.preventDefault();

        indiceResultadoSeleccionado = Math.min(
            indiceResultadoSeleccionado + 1,
            resultadosActuales.length - 1
        );

        actualizarSeleccionBusqueda();

    }

    if (evento.key === "ArrowUp") {

        evento.preventDefault();

        indiceResultadoSeleccionado = Math.max(
            indiceResultadoSeleccionado - 1,
            0
        );

        actualizarSeleccionBusqueda();

    }

    if (evento.key === "Enter") {

        if (indiceResultadoSeleccionado >= 0) {

            evento.preventDefault();

            seleccionarArticulo(
                resultadosActuales[indiceResultadoSeleccionado]
            );

        }

    }

    if (evento.key === "Escape") {

        ocultarResultadosBusqueda();

    }

});


// ======================================================
// CERRAR SUGERENCIAS AL HACER CLIC FUERA
// ======================================================

document.addEventListener("click", evento => {

    if (
        resultadosBusqueda &&
        !buscador.contains(evento.target) &&
        !resultadosBusqueda.contains(evento.target)
    ) {

        ocultarResultadosBusqueda();

    }

});


// ======================================================
// EVENTO DEL SELECTOR DE CATEGORÍAS
// ======================================================

filtroCategoria.addEventListener("change", () => {

    actualizarCategoriaActiva();

    mostrarResultados();

    ocultarResultadosBusqueda();

});


// ======================================================
// EVENTO DE ARTÍCULOS INACTIVOS
// ======================================================

mostrarInactivos.addEventListener("change", () => {

    mostrarResultados();

    mostrarResultadosBusqueda();

});


// ======================================================
// EVENTO: LIMPIAR FILTROS
// ======================================================

if (limpiarFiltros) {

    limpiarFiltros.addEventListener("click", () => {

        restablecerFiltros();

    });

}


// ======================================================
// EVENTOS DEL MENÚ LATERAL
// ======================================================

botonesCategorias.forEach(boton => {

    boton.addEventListener("click", () => {

        seleccionarCategoria(boton.dataset.categoria);

    });

});


// ======================================================
// EVENTOS DE ACCESOS RÁPIDOS
// ======================================================

accesosCategoria.forEach(boton => {

    boton.addEventListener("click", () => {

        seleccionarCategoria(boton.dataset.categoria);

    });

});


// ======================================================
// EVENTO: TODOS LOS ARTÍCULOS
// ======================================================

if (enlaceTodosArticulos) {

    enlaceTodosArticulos.addEventListener("click", () => {

        restablecerFiltros();

        enlaceTodosArticulos.classList.add("activo");

        if (enlaceInicio) {
            enlaceInicio.classList.remove("activo");
        }

    });

}


// ======================================================
// EVENTO: INICIO
// ======================================================

if (enlaceInicio) {

    enlaceInicio.addEventListener("click", () => {

        restablecerFiltros();

        enlaceInicio.classList.add("activo");

        if (enlaceTodosArticulos) {
            enlaceTodosArticulos.classList.remove("activo");
        }

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

    });

}


// ======================================================
// INICIO DEL SISTEMA
// ======================================================

cargarArticulos();
