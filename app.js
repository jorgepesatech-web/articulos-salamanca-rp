// ======================================================
// SALAMANCA RP
// CENTRO OFICIAL DE DOCUMENTACIÓN
// CATÁLOGO DE ARTÍCULOS 3.0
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

    const inactivos = total - activos;

    const categorias = new Set(
        articulos
            .map(articulo => articulo.categoria)
            .filter(Boolean)
    ).size;

    // Indicadores del panel.

    const valores = [
        total,
        categorias,
        activos
    ];

    tarjetasIndicadores.forEach((tarjeta, indice) => {

        const valor = tarjeta.querySelector(".indicador-valor");

        if (valor && valores[indice] !== undefined) {
            valor.textContent = String(valores[indice]).padStart(2, "0");
        }

    });

    // Descripciones de los indicadores.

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

    // Guardar estadísticas para posibles ampliaciones.

    document.documentElement.dataset.totalArticulos = total;
    document.documentElement.dataset.articulosActivos = activos;
    document.documentElement.dataset.articulosInactivos = inactivos;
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

    elemento.style.cssText = `
        min-width: 0;
        padding: 10px;
        background: #15191f;
        border: 1px solid #343944;
        border-radius: 7px;
    `;

    const etiqueta = document.createElement("span");

    etiqueta.style.cssText = `
        display: block;
        color: #a0a5b0;
        font-size: 9px;
        margin-bottom: 4px;
    `;

    etiqueta.textContent = titulo;

    const contenido = document.createElement("strong");

    contenido.style.cssText = `
        display: block;
        color: #f0cf70;
        font-size: 11px;
        overflow-wrap: anywhere;
    `;

    contenido.textContent = valor;

    elemento.append(etiqueta, contenido);

    return elemento;

}


// ======================================================
// CREAR TARJETA DE ARTÍCULO
// ======================================================

function crearTarjeta(articulo) {

    const activo = estaActivo(articulo);

    const tarjeta = document.createElement("article");

    tarjeta.className = "articulo";


    // CABECERA

    const cabecera = document.createElement("div");

    cabecera.className = "articulo-cabecera";


    // CÓDIGO

    const codigo = document.createElement("span");

    codigo.className = "articulo-codigo";

    codigo.textContent = articulo.codigo || "SIN CÓDIGO";


    // ESTADO

    const estado = document.createElement("span");

    estado.className =
        `articulo-estado ${activo ? "activo" : "inactivo"}`;

    estado.textContent = activo ? "ACTIVO" : "INACTIVO";

    cabecera.append(codigo, estado);


    // NOMBRE

    const nombre = document.createElement("h3");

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
        articulo.categoria || "Sin categoría";


    // SANCIONES

    const sanciones = document.createElement("div");

    sanciones.className = "articulo-sanciones";

    sanciones.style.cssText = `
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 9px;
        margin-top: 15px;
    `;


    // DATOS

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


    // GENERAR DATOS

    datos.forEach(([titulo, valor]) => {

        sanciones.appendChild(
            crearDatoSancion(titulo, valor)
        );

    });


    // MONTAR TARJETA

    tarjeta.append(
        cabecera,
        nombre,
        descripcion,
        categoria,
        sanciones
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

    actualizarCategoriaActiva();

    mostrarResultados();

}


// ======================================================
// EVENTO DEL BUSCADOR
// ======================================================

buscador.addEventListener("input", () => {

    actualizarCategoriaActiva();

    mostrarResultados();

});


// ======================================================
// EVENTO DEL SELECTOR DE CATEGORÍAS
// ======================================================

filtroCategoria.addEventListener("change", () => {

    actualizarCategoriaActiva();

    mostrarResultados();

});


// ======================================================
// EVENTO DE ARTÍCULOS INACTIVOS
// ======================================================

mostrarInactivos.addEventListener("change", () => {

    mostrarResultados();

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

        if (enlaceInicio) {
            enlaceInicio.classList.remove("activo");
        }

        enlaceTodosArticulos.classList.add("activo");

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
