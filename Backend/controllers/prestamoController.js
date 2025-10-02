const Prestamo = require('../models/Prestamo');
const Libro = require('../models/Libro');

// Crear un nuevo préstamo
exports.createPrestamo = async (req, res) => {
    try {
        // Verificar que el libro esté disponible
        const libro = await Libro.findById(req.body.libro);
        
        if (!libro) {
            return res.status(404).json({ message: 'Libro no encontrado' });
        }

        if (libro.disponibilidad !== 'disponible') {
            return res.status(400).json({ 
                message: `El libro no está disponible. Estado actual: ${libro.disponibilidad}` 
            });
        }

        // Crear el préstamo
        const newPrestamo = new Prestamo(req.body);
        await newPrestamo.save();

        // ACTUALIZAR el estado del libro a "prestado"
        libro.disponibilidad = 'prestado';
        await libro.save();

        // Poblar los datos para la respuesta
        const prestamoCompleto = await Prestamo.findById(newPrestamo._id)
            .populate('libro')
            .populate('usuario');

        res.status(201).json({ 
            message: 'Préstamo creado exitosamente y libro marcado como prestado', 
            prestamo: prestamoCompleto 
        });
    } catch (error) {
        console.error('Error al crear préstamo:', error);
        res.status(400).json({ 
            message: 'Error al crear el préstamo', 
            error: error.message 
        });
    }
};

// Obtener todos los préstamos
exports.getPrestamos = async (req, res) => {
    try {
        const prestamos = await Prestamo.find()
            .populate('libro')
            .populate('usuario')
            .sort({ fechaPrestamo: -1 });
        res.status(200).json(prestamos);
    } catch (error) {
        res.status(500).json({ 
            message: 'Error al obtener los préstamos', 
            error: error.message 
        });
    }
};

// Obtener un préstamo por ID
exports.getPrestamoById = async (req, res) => {
    try {
        const prestamo = await Prestamo.findById(req.params.id)
            .populate('libro')
            .populate('usuario');
        
        if (!prestamo) {
            return res.status(404).json({ message: 'Préstamo no encontrado' });
        }
        
        res.status(200).json(prestamo);
    } catch (error) {
        res.status(500).json({ 
            message: 'Error al obtener el préstamo', 
            error: error.message 
        });
    }
};

// Actualizar un préstamo por ID
exports.updatePrestamo = async (req, res) => {
    try {
        const prestamo = await Prestamo.findById(req.params.id);
        
        if (!prestamo) {
            return res.status(404).json({ message: 'Préstamo no encontrado' });
        }

        // Si se está cambiando el estado a "devuelto", actualizar el libro
        if (req.body.estado === 'devuelto' && prestamo.estado !== 'devuelto') {
            await Libro.findByIdAndUpdate(prestamo.libro, {
                disponibilidad: 'disponible'
            });
        }

        // Si se está cambiando de devuelto a otro estado, marcar como prestado
        if (prestamo.estado === 'devuelto' && req.body.estado !== 'devuelto') {
            await Libro.findByIdAndUpdate(prestamo.libro, {
                disponibilidad: 'prestado'
            });
        }

        // Actualizar el préstamo
        const updatedPrestamo = await Prestamo.findByIdAndUpdate(
            req.params.id, 
            req.body, 
            { new: true }
        ).populate('libro').populate('usuario');

        res.status(200).json({ 
            message: 'Préstamo actualizado exitosamente', 
            prestamo: updatedPrestamo 
        });
    } catch (error) {
        res.status(400).json({ 
            message: 'Error al actualizar el préstamo', 
            error: error.message 
        });
    }
};

// Eliminar un préstamo por ID
exports.deletePrestamo = async (req, res) => {
    try {
        const prestamo = await Prestamo.findById(req.params.id);
        
        if (!prestamo) {
            return res.status(404).json({ message: 'Préstamo no encontrado' });
        }

        // Si el préstamo no está devuelto, liberar el libro
        if (prestamo.estado !== 'devuelto') {
            await Libro.findByIdAndUpdate(prestamo.libro, {
                disponibilidad: 'disponible'
            });
        }

        await Prestamo.findByIdAndDelete(req.params.id);
        
        res.status(200).json({ 
            message: 'Préstamo eliminado exitosamente y libro liberado' 
        });
    } catch (error) {
        res.status(500).json({ 
            message: 'Error al eliminar el préstamo', 
            error: error.message 
        });
    }
};