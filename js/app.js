// Expresiones regulares para validaciones
const regexNIF = /^[0-9]{8}[TRWAGMYFPDXBNJZSQVHLCKE]$/i; 
const regexCP = /^(?:0[1-9]|[1-4]\d|5[0-2])\d{3}$/; 

// Variable global para guardar los datos y usarlos en la cascada
let datosGeograficosGlobal = [];

document.addEventListener('DOMContentLoaded', () => {
    cargarDatos();
});

async function cargarDatos() {
    try {
        const response = await fetch('js/data.json'); 
        if (!response.ok) {
            throw new Error(`Error HTTP: ${response.status}`);
        }
        const datos = await response.json();

        // Guardamos datos para la lógica de cascada
        datosGeograficosGlobal = datos.datos_geograficos;

        // --- 1. CARGA DE DESPLEGABLES SIMPLES ---
        
        // Alumno
        cargarSelect('alumnoLengua', datos.idiomas);
        cargarCheckboxes('alumnoIdiomas', datos.idiomas, 'idiomas');


        // Académicos
        cargarSelect('acadNivel', datos.niveles_estudio);
        cargarSelect('acadSolicitado', datos.niveles_estudio);
        cargarCheckboxes('acadIdiomas', datos.idiomas, 'acad_idiomas');

        // Médicos
        cargarCheckboxes('medAlergias', datos.alergias, 'alergias');

        // Familiares (Por clase)
        document.querySelectorAll('.familiar-profesion').forEach(sel => cargarSelectElemento(sel, datos.profesiones));
        document.querySelectorAll('.familiar-lengua').forEach(sel => cargarSelectElemento(sel, datos.idiomas));

        // --- 2. CARGA DE DATOS GEOGRÁFICOS ---
        
        // Rellenar PAÍS (Dirección)
        const selectPais = document.getElementById('direccionPais'); 
        if (selectPais) {
            const listaPaises = datos.datos_geograficos.map(item => item.pais);
            cargarSelectElemento(selectPais, listaPaises);
        }

        // Rellenar CIUDAD DE NACIMIENTO (Familiares)
        const todasLasCiudades = [];
        datos.datos_geograficos.forEach(pais => {
            pais.ciudades.forEach(ciudad => {
                todasLasCiudades.push(`${ciudad.nombre} (${pais.pais})`);
            });
        });
        document.querySelectorAll('.familiar-ciudad').forEach(sel => cargarSelectElemento(sel, todasLasCiudades));

        console.log("Datos cargados correctamente");

    } catch (error) {
        console.error('Error cargando datos:', error);
    }
}

// --- FUNCIONES AUXILIARES ---

function cargarSelect(idElemento, arrayDatos) {
    const select = document.getElementById(idElemento);
    if (select) {
        cargarSelectElemento(select, arrayDatos);
    } else {
        console.warn(`Elemento con ID '${idElemento}' no encontrado.`);
    }
}

function cargarSelectElemento(elementoSelect, arrayDatos) {
    const primeraOpcion = elementoSelect.firstElementChild; // Guardar "Seleccione..."
    elementoSelect.innerHTML = ''; 
    if(primeraOpcion) elementoSelect.appendChild(primeraOpcion);

    arrayDatos.forEach(dato => {
        const option = document.createElement('option');
        option.value = dato;
        option.textContent = dato;
        elementoSelect.appendChild(option);
    });
}

// --- 3. LÓGICA DE CASCADA (EVENTOS) ---

// Cambio de PAÍS -> Carga Ciudades
const elPais = document.getElementById('direccionPais');
if (elPais) {
    elPais.addEventListener('change', (e) => {
        const paisSeleccionado = e.target.value;
        const selectCiudad = document.getElementById('direccionCiudad');
        const selectPoblacion = document.getElementById('direccionPoblacion');

        // Resetear
        cargarSelectElemento(selectCiudad, []);
        cargarSelectElemento(selectPoblacion, []); 
        selectCiudad.disabled = true;
        selectPoblacion.disabled = true;

        if (paisSeleccionado) {
            const datosPais = datosGeograficosGlobal.find(d => d.pais === paisSeleccionado);
            if (datosPais && datosPais.ciudades) {
                const nombresCiudades = datosPais.ciudades.map(c => c.nombre);
                cargarSelectElemento(selectCiudad, nombresCiudades);
                selectCiudad.disabled = false;
            }
        }
    });
}

// Cambio de CIUDAD -> Carga Poblaciones
const laCiudad = document.getElementById('direccionCiudad');
if (laCiudad) {
    laCiudad.addEventListener('change', (e) => {
        const ciudadSeleccionada = e.target.value;
        const paisSeleccionado = document.getElementById('direccionPais').value;
        const selectPoblacion = document.getElementById('direccionPoblacion');

        //Resetear
        cargarSelectElemento(selectPoblacion, []);
        selectPoblacion.disabled = true;

        if (ciudadSeleccionada && paisSeleccionado) {
            const datosPais = datosGeograficosGlobal.find(d => d.pais === paisSeleccionado);
            const datosCiudad = datosPais.ciudades.find(c => c.nombre === ciudadSeleccionada);
            
            if (datosCiudad && datosCiudad.poblaciones) {
                cargarSelectElemento(selectPoblacion, datosCiudad.poblaciones);
                selectPoblacion.disabled = false;
            }
        }
    });
}

// GESTIÓN DINÁMICA DE FAMILIARES

const btnAddFamiliar = document.getElementById('btnAddFamiliar');
const contenedorFamiliares = document.getElementById('contenedorFamiliares');

if (btnAddFamiliar && contenedorFamiliares) {
    btnAddFamiliar.addEventListener('click', () => {
        // 1. Clonar el primer elemento
        // Usamos el primero como "plantilla" porque ya tiene los selects llenos
        const original = contenedorFamiliares.querySelector('.familiar-entry');
        const nuevoFamiliar = original.cloneNode(true);

        // 2. Limpiar los valores de los inputs del clon
        nuevoFamiliar.querySelectorAll('input').forEach(input => input.value = '');
        nuevoFamiliar.querySelectorAll('select').forEach(select => select.selectedIndex = 0);

        // 3. Configurar el botón de eliminar
        const btnEliminar = nuevoFamiliar.querySelector('.btn-eliminar-familiar');
        if (btnEliminar) {
            btnEliminar.classList.remove('d-none'); // Hacemos visible el botón
            
            // Añadir evento para borrar este elemento específico
            btnEliminar.addEventListener('click', () => {
                nuevoFamiliar.remove();
            });
        }

        // 4. Añadir al DOM
        contenedorFamiliares.appendChild(nuevoFamiliar);
    });
}

// 4. LÓGICA DE VALIDACIÓN Y ENVÍO (BUILDER)

const formulario = document.getElementById('registroForm');

formulario.addEventListener('submit', function(event) {
    // 1. Detener el envío tradicional
    event.preventDefault();
    event.stopPropagation();

    // Limpiar validaciones previas visuales
    formulario.classList.add('was-validated');

    // 2. Validar NIF y código postal
    const nifAlumno = document.getElementById('alumnoNIF');
    const cpDireccion = document.getElementById('direccionCP');
    let esValido = true;

    // A) Validar NIF Alumno 
    if (!validarLetraNIF(nifAlumno.value)) {
        nifAlumno.setCustomValidity("NIF Incorrecto"); // Marca el input como inválido
        // Forzamos mostrar el error visualmente si Bootstrap no lo hace automaticamente
        nifAlumno.parentElement.querySelector('.invalid-feedback').textContent = "La letra del NIF no corresponde al número.";
        nifAlumno.parentElement.querySelector('.invalid-feedback').style.display = 'block';
        esValido = false;
    } else {
        nifAlumno.setCustomValidity(""); // Reseteo
        const feedback = nifAlumno.parentElement.querySelector('.invalid-feedback');
        if(feedback) feedback.style.display = 'none';
    }

    // B) Validar Código Postal
    if (!regexCP.test(cpDireccion.value)) {
        cpDireccion.setCustomValidity("CP Incorrecto");
        esValido = false;
    } else {
        cpDireccion.setCustomValidity("");
    }

    // C) Validar NIFs de Familiares 
    document.querySelectorAll('.familiar-nif').forEach(inputNif => {
        if (!validarLetraNIF(inputNif.value)) {
            inputNif.setCustomValidity("NIF Incorrecto");
            esValido = false;
            alert(`El NIF del familiar ${inputNif.value} es incorrecto.`);
        } else {
            inputNif.setCustomValidity("");
        }
    });

    // 3. Si todo es válido, construye el objeto
    if (formulario.checkValidity() && esValido) {
        crearObjetoAlumno();
    } else {
        // Si falla algo obligatorio (required), el navegador lo mostrará con was-validated
        console.log("Formulario no válido");
    }
});

/**
 * Recoge datos y usa el builder
 */
function crearObjetoAlumno() {
    const builder = new AlumnoBuilder();

    // A. Datos Personales
    const nombre = document.getElementById('alumnoNombre').value;
    const apellidos = document.getElementById('alumnoApellidos').value;
    const nif = document.getElementById('alumnoNIF').value;
    const lengua = document.getElementById('alumnoLengua').value;
    // Helper para obtener valores de un multiselect
    const idiomas = obtenerValoresMultiples('alumnoIdiomas');

    builder.setDatosPersonales(nombre, apellidos, nif, lengua, idiomas);

    // B. Familiares (Recorremos los elementos del DOM)
    document.querySelectorAll('.familiar-entry').forEach(entry => {
        const nom = entry.querySelector('.familiar-nombre').value;
        const ape = entry.querySelector('.familiar-apellidos').value;
        const dni = entry.querySelector('.familiar-nif').value;
        const prof = entry.querySelector('.familiar-profesion').value;
        const ciu = entry.querySelector('.familiar-ciudad').value;
        const len = entry.querySelector('.familiar-lengua').value;
        
        // Añadimos al familiar usando el método del builder
        builder.addFamiliar(nom, ape, dni, prof, ciu, len);
    });

    // C. Dirección
    const pais = document.getElementById('direccionPais').value;
    const ciudad = document.getElementById('direccionCiudad').value;
    const poblacion = document.getElementById('direccionPoblacion').value;
    const dirCompleta = document.getElementById('direccionCompleta').value;
    const cp = document.getElementById('direccionCP').value;

    builder.setDireccion(pais, ciudad, poblacion, dirCompleta, cp);

    // D. Académicos
    const colegio = document.getElementById('acadColegio').value;
    const nivel = document.getElementById('acadNivel').value;
    const idiomasAcad = obtenerValoresMultiples('acadIdiomas');
    const solicitado = document.getElementById('acadSolicitado').value;

    builder.setDatosAcademicos(colegio, nivel, idiomasAcad, solicitado);

    // E. Médicos
    const alergias = obtenerValoresMultiples('medAlergias');
    const medicacion = document.getElementById('medMedicacion').value;

    builder.setDatosMedicos(alergias, medicacion);

    // F. Hacer y mostrar en el modal
    const alumnoFinal = builder.build();
    mostrarModalResumen(alumnoFinal);
}

/**
 * Inyecta el HTML del prototipo en el modal y lo muestra
 */
function mostrarModalResumen(alumno) {
    const modalBody = document.getElementById('modalBodyContent');
    
    // Usamos el método del prototype definido en clases.js
    modalBody.innerHTML = alumno.mostrarResumen();

    // Abrir modal usando Bootstrap
    const modalElement = document.getElementById('resumenModal');
    const modalBootstrap = new bootstrap.Modal(modalElement);
    modalBootstrap.show();
}

// 5. FUNCIONES DE UTILIDAD (Helpers)

/**
 * Valida la letra del NIF
 */
function validarLetraNIF(nif) {
    if (!nif || nif.length < 9) return false;
    
    // Normalizar
    nif = nif.toUpperCase();
    const numero = nif.substring(0, nif.length - 1); // Números
    const letra = nif.charAt(nif.length - 1);       // Letra
    const letrasValidas = "TRWAGMYFPDXBNJZSQVHLCKE";

    if (isNaN(numero)) return false; // Si la parte numérica no es un número

    const indice = parseInt(numero) % 23;
    const letraCorrecta = letrasValidas.charAt(indice);

    return letra === letraCorrecta;
}

/**
 * Obtiene array de valores de un grupo de checkboxes
 */
function obtenerValoresMultiples(idContenedor) {
    const contenedor = document.getElementById(idContenedor);
    if (!contenedor) return [];

    // Buscamos todos los inputs tipo checkbox que estén marcados (:checked)
    const checkboxesMarcados = contenedor.querySelectorAll('input[type="checkbox"]:checked');
    
    // Convertimos la lista de nodos en un array de sus valores
    return Array.from(checkboxesMarcados).map(cb => cb.value);
}


// 6. CONFIRMACIÓN FINAL

document.getElementById('btnConfirmar').addEventListener('click', () => {
    // 1. Cerrar el modal
    const modalElement = document.getElementById('resumenModal');
    const modalBootstrap = bootstrap.Modal.getInstance(modalElement);
    modalBootstrap.hide();

    // 2. Simular envío 
    alert("Los datos del alumno han sido registrados y enviados al sistema correctamente.");

    // 3. Limpiar el formulario y las validaciones visuales
    const formulario = document.getElementById('registroForm');
    formulario.reset();
    formulario.classList.remove('was-validated');

    // 4. Resetear manualmente los selects dependientes
    document.getElementById('direccionCiudad').innerHTML = '<option value="">Seleccione País primero...</option>';
    document.getElementById('direccionCiudad').disabled = true;
    document.getElementById('direccionPoblacion').innerHTML = '<option value="">Seleccione Ciudad primero...</option>';
    document.getElementById('direccionPoblacion').disabled = true;

});

/**
 * Genera una lista de checkboxes dentro de un div
 */
function cargarCheckboxes(idContenedor, arrayDatos, nombreGrupo) {
    const contenedor = document.getElementById(idContenedor);
    if (!contenedor) return;

    contenedor.innerHTML = ''; // Limpiar

    arrayDatos.forEach((dato, index) => {
        // Crear wrapper para cada línea
        const divCheck = document.createElement('div');
        divCheck.className = 'form-check';

        // Crear el input checkbox
        const input = document.createElement('input');
        input.type = 'checkbox';
        input.className = 'form-check-input';
        input.value = dato;
        // El ID debe ser único, usamos el nombre del grupo y el índice
        input.id = `${nombreGrupo}_${index}`;
        input.name = nombreGrupo;

        // Crear la etiqueta (label)
        const label = document.createElement('label');
        label.className = 'form-check-label';
        label.htmlFor = `${nombreGrupo}_${index}`; // Vincula label con input
        label.textContent = dato;

        // Añadir al DOM
        divCheck.appendChild(input);
        divCheck.appendChild(label);
        contenedor.appendChild(divCheck);
    });
}