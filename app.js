// ======================================================
// SALAMANCA RP
// CATÁLOGO DE ARTÍCULOS
// ======================================================

const buscador = document.getElementById("buscador");
const filtroCategoria = document.getElementById("filtroCategoria");
const mostrarInactivos = document.getElementById("mostrarInactivos");

const listaArticulos = document.getElementById("listaArticulos");
const contadorResultados = document.getElementById("contadorResultados");
const mensajeSinResultados = document.getElementById("mensajeSinResultados");

let articulos = [];

// ======================================================
// CARGAR ARTÍCULOS
// ======================================================

async function cargarArticulos() {
    try {
        const respuesta = await fetch("./config/articulos.json");

        if (!respuesta.ok) {
            throw new Error("No se pudo cargar el archivo de artículos.");
        }

        articulos = await respuesta.json();

        if (!Array.isArray(articulos)) {
            throw new Error("El archivo JSON no contiene una lista válida.");
        }

        cargarCategorias();
        mostrarResultados();

    } catch (error) {
        console.error("[ARTÍCULOS] Error:", error);

        listaArticulos.innerHTML = `
            <div class="mensaje-carga">
                <h3>No se pudo cargar el catálogo</h3>
                <p>Comprueba que config/articulos.json existe y contiene un JSON válido.</p>
            </div>
        `;

        contadorResultados.textContent = "Error al cargar los artículos";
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

    categorias.sort((a, b) => a.localeCompare(b, "es"));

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
// COMPROBAR ESTADO
// ======================================================

function estaActivo(articulo) {
    return articulo.activo === true ||
        articulo.activo === 1 ||
        articulo.activo === "1";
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

        if (!incluirInactivos && !activo) {
            return false;
        }

        if (categoria !== "todas" && articulo.categoria !== categoria) {
            return false;
        }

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

    if (valor === true || valor === 1 || valor === "1") {
        return "Sí";
    }

    return `${valor}${unidad}`;
}

// ======================================================
// CREAR TARJETA
// ======================================================

function crearTarjeta(articulo) {
    const activo = estaActivo(articulo);

    const tarjeta = document.createElement("article");
    tarjeta.className = "articulo";

    const cabecera = document.createElement("div");
    cabecera.className = "articulo-cabecera";

    const codigo = document.createElement("span");
    codigo.className = "articulo-codigo";
    codigo.textContent = articulo.codigo || "SIN CÓDIGO";

    const estado = document.createElement("span");
    estado.className = `articulo-estado ${activo ? "activo" : "inactivo"}`;
    estado.textContent = activo ? "ACTIVO" : "INACTIVO";

    cabecera.append(codigo, estado);

    const nombre = document.createElement("h3");
    nombre.textContent = articulo.nombre || "Artículo sin nombre";

    const descripcion = document.createElement("p");
    descripcion.className = "articulo-descripcion";
    descripcion.textContent = articulo.descripcion || "Sin descripción disponible.";

    const categoria = document.createElement("span");
    categoria.className = "articulo-categoria";
    categoria.textContent = articulo.categoria || "Sin categoría";

    const sanciones = document.createElement("div");
    sanciones.style.cssText = `
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 9px;
        margin-top: 18px;
    `;

    const datos = [
        ["Multa", formatearValor(articulo.multa, " €")],
        ["Prisión", formatearValor(articulo.prision)],
        ["Puntos", formatearValor(articulo.puntos)],
        ["Retirada de carnet", formatearValor(articulo.retirada_carnet)],
        ["Incautación vehículo", formatearValor(articulo.incautacion_vehiculo)],
        ["Retirada de armas", formatearValor(articulo.retirada_armas)],
        ["Vehículo inmovilizado", formatearValor(articulo.vehiculo_inmovilizado)]
    ];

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
            color: #f1f1f1;
            font-size: 12px;
        `;
        contenido.textContent = valor;

        elemento.append(etiqueta, contenido);
        sanciones.appendChild(elemento);
    });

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

    mensajeSinResultados.hidden = resultados.length !== 0;

    if (resultados.length === 0) {
        return;
    }

    const fragmento = document.createDocumentFragment();

    resultados.forEach(articulo => {
        fragmento.appendChild(crearTarjeta(articulo));
    });

    listaArticulos.appendChild(fragmento);
}

// ======================================================
// EVENTOS
// ======================================================

buscador.addEventListener("input", mostrarResultados);

filtroCategoria.addEventListener("change", mostrarResultados);

mostrarInactivos.addEventListener("change", mostrarResultados);

// ======================================================
// INICIO
// ======================================================

cargarArticulos();