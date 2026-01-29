/**
 * PATRÓN PROTOTYPE (Implícito en las Clases ES6)
 * Definimos la clase Alumno. Los métodos definidos dentro de la clase 
 * (como mostrarResumen) se agregan automáticamente al "prototype", 
 * ahorrando memoria.
 */
class Alumno {
    constructor() {
        this.datosPersonales = {
            nombre: '',
            apellidos: '',
            nif: '',
            lenguaMaterna: '',
            idiomas: []
        };
        this.familiares = []; // Array de objetos
        this.direccion = {
            pais: '',
            ciudad: '',
            poblacion: '',
            direccionCompleta: '',
            cp: ''
        };
        this.datosAcademicos = {
            colegio: '',
            nivelAlcanzado: '',
            idiomasEstudiados: [],
            nivelSolicitado: ''
        };
        this.datosMedicos = {
            alergias: [],
            medicacion: ''
        };
    }


    //Método para generar el HTML del resumen.

    mostrarResumen() {
        // Generar lista de familiares
        const familiaresHTML = this.familiares.map(fam => 
            `<li>${fam.nombre} ${fam.apellidos} (${fam.parentesco || 'Familiar'}) - NIF: ${fam.nif}</li>`
        ).join('');

        return `
            <div class="container-fluid">
                <h5 class="text-primary border-bottom pb-2">1. Datos Personales</h5>
                <p><strong>Nombre:</strong> ${this.datosPersonales.nombre} ${this.datosPersonales.apellidos}</p>
                <p><strong>NIF:</strong> ${this.datosPersonales.nif}</p>
                <p><strong>Idiomas:</strong> ${this.datosPersonales.idiomas.join(', ')}</p>

                <h5 class="text-primary border-bottom pb-2 mt-3">2. Dirección</h5>
                <p>${this.direccion.direccionCompleta}</p>
                <p>${this.direccion.poblacion}, ${this.direccion.ciudad} (${this.direccion.pais})</p>
                <p><strong>CP:</strong> ${this.direccion.cp}</p>

                <h5 class="text-primary border-bottom pb-2 mt-3">3. Familiares Registrados</h5>
                <ul>${familiaresHTML || '<li>Sin familiares registrados</li>'}</ul>

                <h5 class="text-primary border-bottom pb-2 mt-3">4. Académico y Médico</h5>
                <p><strong>Nivel Solicitado:</strong> ${this.datosAcademicos.nivelSolicitado}</p>
                <p><strong>Alergias:</strong> ${this.datosMedicos.alergias.join(', ') || 'Ninguna'}</p>
            </div>
        `;
    }
}

/**
 * PATRÓN BUILDER
 * Se encarga de construir el objeto Alumno paso a paso.
 * Permite el "encadenamiento de métodos" (return this).
 */
class AlumnoBuilder {
    constructor() {
        this.alumno = new Alumno();
    }

    setDatosPersonales(nombre, apellidos, nif, lengua, idiomas) {
        this.alumno.datosPersonales.nombre = nombre;
        this.alumno.datosPersonales.apellidos = apellidos;
        this.alumno.datosPersonales.nif = nif;
        this.alumno.datosPersonales.lenguaMaterna = lengua;
        this.alumno.datosPersonales.idiomas = idiomas;
        return this;
    }

    addFamiliar(nombre, apellidos, nif, profesion, ciudadNacimiento, lengua) {
        const familiar = { nombre, apellidos, nif, profesion, ciudadNacimiento, lengua };
        this.alumno.familiares.push(familiar);
        return this;
    }

    setDireccion(pais, ciudad, poblacion, direccion, cp) {
        this.alumno.direccion = { pais, ciudad, poblacion, direccionCompleta: direccion, cp };
        return this;
    }

    setDatosAcademicos(colegio, nivelAlcanzado, idiomas, nivelSolicitado) {
        this.alumno.datosAcademicos = { colegio, nivelAlcanzado, idiomasEstudiados: idiomas, nivelSolicitado };
        return this;
    }

    setDatosMedicos(alergias, medicacion) {
        this.alumno.datosMedicos = { alergias, medicacion };
        return this;
    }

    
     //Devuelve el objeto Alumno ya construido
    
    build() {
        return this.alumno;
    }
}