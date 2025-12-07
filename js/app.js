/*
Autor: Byron Melo
Fecha: 06/12/2025
Versión: 1.0
Descripción:
Controlador principal de la interfaz (Frontend) desarrollado con Vue.js 3.
Este script gestiona el estado reactivo de la aplicación y maneja la comunicación
con la API REST (Backend) a través de la librería Axios.
Implementa toda la lógica CRUD (Create, Read, Update, Delete/Deactivate) y la búsqueda unitaria.
*/

// Desestructuración para obtener la función createApp del objeto global Vue
const { createApp } = Vue;

createApp({
    // 1. ESTADO REACTIVO DE LA APLICACIÓN
    // Todas las variables retornadas aquí son observadas por Vue para actualizar el DOM automáticamente.
    data() {
        return {
            // Configuración del Endpoint base de la API REST
            apiUrl: 'http://localhost:8080/GestionEstudiantesAPI/api/estudiantes',

            // Arreglo que almacena la lista principal de estudiantes (vinculado a la tabla)
            estudiantes: [],

            // Variables específicas para el módulo de búsqueda por ID
            busquedaId: '',
            estudianteEncontrado: null,
            errorBusqueda: false,

            // Modelo del formulario (mapea exactamente a la clase Estudiante del Backend)
            form: {
                id: null,
                cedula: '',
                nombre: '',
                correo: '',
                edad: ''
            },

            // Banderas de estado de la interfaz
            editando: false, // true = Modo Edición (PUT), false = Modo Creación (POST)
            mensaje: '',     // Texto para alertas de feedback
            tipoAlerta: 'alert-info' // Clase CSS de Bootstrap para el color de la alerta
        }
    },

    // 2. CICLO DE VIDA (MOUNTED)
    // Se ejecuta automáticamente cuando el componente se ha renderizado en el navegador.
    mounted() {
        // Carga inicial de datos al abrir la aplicación
        this.listarEstudiantes();
    },

    // 3. MÉTODOS Y LÓGICA DE NEGOCIO
    methods: {

        /**
         * Realiza una petición GET /{id} para buscar un estudiante específico.
         * Maneja los estados de éxito y error (404 Not Found).
         */
        buscarPorId() {
            if (!this.busquedaId) return; // Validación básica

            // Reiniciar estado de búsqueda
            this.estudianteEncontrado = null;
            this.errorBusqueda = false;

            axios.get(`${this.apiUrl}/${this.busquedaId}`)
                .then(response => {
                    this.estudianteEncontrado = response.data;
                })
                .catch(error => {
                    // Si el backend retorna 404 u otro error, activamos la bandera de error
                    this.errorBusqueda = true;
                });
        },

        /**
         * Obtiene el listado completo de estudiantes desde la API (GET /).
         * Actualiza el arreglo reactivo 'estudiantes'.
         */
        listarEstudiantes() {
            axios.get(this.apiUrl)
                .then(response => {
                    this.estudiantes = response.data;
                })
                .catch(error => console.error("Error cargando listado:", error));
        },

        /**
         * Método centralizado para guardar información.
         * Decide si ejecutar una creación (POST) o una actualización (PUT)
         * basándose en la bandera 'this.editando'.
         */
        guardarEstudiante() {
            if (this.editando) {
                // --- LÓGICA DE ACTUALIZACIÓN (PUT) ---
                axios.put(`${this.apiUrl}/${this.form.id}`, this.form)
                    .then(() => {
                        this.mostrarMensaje("Estudiante actualizado correctamente", "alert-success");
                        this.listarEstudiantes(); // Refrescar tabla
                        this.limpiarFormulario(); // Resetear formulario
                    })
                    .catch(() => this.mostrarMensaje("Error al actualizar el registro", "alert-danger"));
            } else {
                // --- LÓGICA DE CREACIÓN (POST) ---
                axios.post(this.apiUrl, this.form)
                    .then(() => {
                        this.mostrarMensaje("Estudiante registrado exitosamente", "alert-success");
                        this.listarEstudiantes();
                        this.limpiarFormulario();
                    })
                    .catch(error => {
                        // Captura de errores personalizados del Backend (ej: Cédula Inválida)
                        if (error.response && error.response.data && error.response.data.error) {
                            this.mostrarMensaje(error.response.data.error, "alert-danger");
                        } else {
                            this.mostrarMensaje("Error al guardar. Verifique los datos.", "alert-danger");
                        }
                    });
            }
        },

        /**
         * Cambia el estado lógico (Activo/Inactivo) de un estudiante.
         * Consume el endpoint específico PUT /{id}/estado.
         * @param {number} id - ID del estudiante
         * @param {number} nuevoEstado - 1 para activar, 0 para desactivar
         */
        cambiarEstado(id, nuevoEstado) {
            axios.put(`${this.apiUrl}/${id}/estado?activo=${nuevoEstado}`)
                .then(() => this.listarEstudiantes());
        },

        /**
         * Carga los datos de un estudiante seleccionado en el formulario.
         * Prepara la interfaz para el modo "Edición".
         * @param {Object} estudiante - El objeto estudiante de la fila seleccionada
         */
        cargarParaEditar(estudiante) {
            // Usamos el spread operator {...} para crear una copia superficial del objeto.
            // Esto evita que al escribir en el input se modifique la tabla en tiempo real.
            this.form = { ...estudiante };
            this.editando = true;
        },

        /**
         * Restablece el formulario a su estado inicial (limpio).
         * Vuelve la interfaz al modo "Creación".
         */
        limpiarFormulario() {
            this.form = { id: null, cedula: '', nombre: '', correo: '', edad: '' };
            this.editando = false;
            // Limpiar mensaje de alerta tras 3 segundos para mejorar UX
            setTimeout(() => this.mensaje = '', 3000);
        },

        /**
         * Utilidad para mostrar alertas temporales en la interfaz.
         * @param {string} texto - Mensaje a mostrar
         * @param {string} tipo - Clase CSS de Bootstrap (ej: alert-success)
         */
        mostrarMensaje(texto, tipo) {
            this.mensaje = texto;
            this.tipoAlerta = tipo;
            setTimeout(() => this.mensaje = '', 5000);
        }
    }
}).mount('#app'); // Montaje de la aplicación en el div con id="app"