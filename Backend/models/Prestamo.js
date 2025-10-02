const mongoose = require('mongoose');

const prestamoSchema = new mongoose.Schema({
    libro: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'Libro', 
        required: true 
    },
    usuario: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: 'User', 
        required: true 
    },
    fechaPrestamo: { 
        type: Date, 
        required: true,
        default: Date.now 
    },
    fechaDevolucion: { 
        type: Date, 
        required: true 
    },
    estado: { 
        type: String, 
        enum: ['pendiente', 'en_prestamo', 'devuelto', 'retrasado', 'cancelado'], 
        default: 'en_prestamo' // Cambiado de 'pendiente' a 'en_prestamo'
    },
    observaciones: {
        type: String,
        default: ''
    },
    renovaciones: {
        type: Number,
        default: 0,
        max: 3
    },
    multa: {
        type: Number,
        default: 0,
        min: 0
    },
    terminosAceptados: {
        type: Boolean,
        required: true,
        default: false
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Prestamo', prestamoSchema);