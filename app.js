// ======================================================
// SALAMANCA RP
// CENTRO OFICIAL DE DOCUMENTACIÓN
// CATÁLOGO DE ARTÍCULOS 2.0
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

const contadorLateral = document.querySelector(".menu-estadisticas strong");

const enlaceTodosArticulos = document.querySelector(
    '.navegacion a[href="#listaArticulos"]'
);

const enlaceInicio = document.querySelector(
    '.navegacion a[href="#"]'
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
                "No se pudo cargar el archivo de artículos."
            );
        }

        articulos = await respuesta.json();

        if (!Array.isArray(articulos)) {
            throw new Error(
                "El archivo JSON no contiene una lista válida."
            );
        }

        cargarCategorias();

        actualizarContadorLateral();

        mostrarResultados();

        console.log(
            `[ARTÍCULOS] ${articulos.length} artículos cargados correctamente.`
        );

    } catch (error) {

        console.error("[ARTÍCULOS] Error:", error);

        listaArticulos.innerHTML = `
            <div class="mensaje-carga">
                <h3>No se pudo cargar el catálogo</h3>
                <p>
                    Comprueba que config/articulos.json existe
                    y contiene un JSON válido.
                </p>
            </div>
        `;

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

    filtroCategoria.innerHTML = `
        <option value="todas">Todas las categorías</option>
    `;

    categorias.forEach(categoria => {

        const opcion = document.createElement("option");

        opcion.value = categoria;

        opcion.textContent = categoria;

        filtroCategoria.appendChild(opcion);

    });

}


// ======================================================
// ACTUALIZAR CONTADOR LATERAL
// ======================================================

function actualizarContadorLateral() {

    if (!contadorLateral) {
        return;
    }

    contadorLateral.textContent = articulos.length;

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

        const activo = estaActivo(articulo);

        // Ocultar artículos inactivos si no está marcado.

        if (!incluirInactivos && !activo) {
            return false;
        }

        // Filtrar por categoría.

        if (
            categoria !== "todas" &&
            articulo.categoria !== categoria
        ) {
            return false;
        }

        // Buscar por código, nombre, descripción o categoría.

        const contenido = normalizarTexto([

            articulo.codigo,
            articulo.nombre,
            articulo.descripcion,
            articulo.categoria

        ].join(" "));

        return contenido.includes(busqueda);

    });

}


// ======================================================
// FORMATEAR SANCIONES
// ======================================================

function formatearValor(valor, unidad = "") {

    if (
        valor === null ||
        valor === undefined ||
        valor === "" ||
        valor === 0 ||
        valor === false
    ) {
        return "No";
    }

    if (
        valor === true ||
        valor === 1 ||
        valor === "1"
    ) {
        return "Sí";
    }

    return `${valor}${unidad}`;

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


    // CONTENEDOR DE SANCIONES

    const sanciones = document.createElement("div");

    sanciones.className = "articulo-sanciones";

    sanciones.style.cssText = `
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 9px;
        margin-top: 18px;
    `;


    // DATOS DE SANCIONES

    const datos = [

        ["Multa", formatearValor(articulo.multa, " €")],

        ["Prisión", formatearValor(articulo.prision)],

        ["Puntos", formatearValor(articulo.puntos)],

        [
            "Retirada de carnet",
            formatearValor(articulo.retirada_carnet)
        ],

        [
            "Incautación vehículo",
            formatearValor(articulo.incautacion_vehiculo)
        ],

        [
            "Retirada de armas",
            formatearValor(articulo.retirada_armas)
        ],

        [
            "Vehículo inmovilizado",
            formatearValor(articulo.vehiculo_inmovilizado)
        ]

    ];


    // GENERAR DATOS

    datos.forEach(([titulo, valor]) => {

        const elemento = document.createElement("div");

        elemento.style.cssText = `
            padding: 9px;
            background: #191c23;
            border: 1px solid #303540;
            border-radius: 6px;
        `;


        const etiqueta = document.createElement("span");

        etiqueta.style.cssText = `
            display: block;
            color: #a4a8b1;
            font-size: 10px;
            margin-bottom: 3px;
        `;

        etiqueta.textContent = titulo;


        const contenido = document.createElement("strong");

        contenido.style.cssText = `
            display: block;
            color: #edc65d;
            font-size: 12px;
        `;

        contenido.textContent = valor;


        elemento.append(etiqueta, contenido);

        sanciones.appendChild(elemento);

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


    // CONTADOR

    contadorResultados.textContent =
        `${resultados.length} de ${articulos.length} artículos encontrados`;


    // MENSAJE SIN RESULTADOS

    mensajeSinResultados.hidden =
        resultados.length !== 0;


    if (resultados.length === 0) {
        return;
    }


    // CREAR FRAGMENTO

    const fragmento = document.createDocumentFragment();


    resultados.forEach(articulo => {

        fragmento.appendChild(
            crearTarjeta(articulo)
        );

    });


    listaArticulos.appendChild(fragmento);

}


// ======================================================
// LIMPIAR FILTROS
// ======================================================

function restablecerFiltros() {

    buscador.value = "";

    filtroCategoria.value = "todas";

    mostrarInactivos.checked = false;

    actualizarCategoriaActiva();

    mostrarResultados();

}


// ======================================================
// ACTUALIZAR CATEGORÍA ACTIVA DEL MENÚ
// ======================================================

function actualizarCategoriaActiva() {

    const categoriaSeleccionada = filtroCategoria.value;

    botonesCategorias.forEach(boton => {

        const categoriaBoton = boton.dataset.categoria;

        boton.classList.toggle(
            "activo",
            categoriaSeleccionada !== "todas" &&
            categoriaBoton === categoriaSeleccionada
        );

    });

    if (categoriaSeleccionada === "todas") {

        if (enlaceTodosArticulos) {
            enlaceTodosArticulos.classList.add("activo");
        }

        return;
    }

    if (enlaceTodosArticulos) {
        enlaceTodosArticulos.classList.remove("activo");
    }

    if (enlaceInicio) {
        enlaceInicio.classList.remove("activo");
    }

}


// ======================================================
// EVENTOS DEL BUSCADOR
// ======================================================

buscador.addEventListener("input", () => {

    mostrarResultados();

});


// ======================================================
// EVENTOS DEL SELECTOR DE CATEGORÍAS
// ======================================================

filtroCategoria.addEventListener("change", () => {

    actualizarCategoriaActiva();

    mostrarResultados();

});


// ======================================================
// EVENTOS DE ARTÍCULOS INACTIVOS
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

        const categoria = boton.dataset.categoria;

        filtroCategoria.value = categoria;

        actualizarCategoriaActiva();

        mostrarResultados();

        document.getElementById("listaCatalogo")
            .scrollIntoView({
                behavior: "smooth",
                block: "start"
            });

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
