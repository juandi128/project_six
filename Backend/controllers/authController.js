const AuthUser = require('../models/AuthUser');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Registrar un nuevo usuario
exports.register = async (req, res) => {
    console.log('--- Inicia el proceso de registro ---');
    const { username, email, password } = req.body;
    console.log('Datos recibidos:', { username, email, password: '***' });

    try {
        console.log('Paso 1: Verificando si el email ya existe...');
        let user = await AuthUser.findOne({ email });
        if (user) {
            console.log('Error: El correo electrónico ya está registrado.');
            return res.status(400).json({ message: 'El correo electrónico ya está registrado' });
        }
        console.log('Email no encontrado, continuando...');

        console.log('Paso 2: Verificando si el nombre de usuario ya está en uso...');
        user = await AuthUser.findOne({ username });
        if (user) {
            console.log('Error: El nombre de usuario ya está en uso.');
            return res.status(400).json({ message: 'El nombre de usuario ya está en uso' });
        }
        console.log('Nombre de usuario no encontrado, continuando...');

        console.log('Paso 3: Creando una nueva instancia de usuario...');
        user = new AuthUser({
            username,
            email,
            password,
        });
        console.log('Instancia creada.');

        console.log('Paso 4: Hasheando la contraseña...');
        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(password, salt);
        console.log('Contraseña hasheada.');

        console.log('Paso 5: Intentando guardar el usuario en la base de datos...');
        await user.save();
        console.log('¡Éxito! Usuario guardado en la base de datos.');

        console.log('Paso 5.1: Verificando si el usuario se guardó correctamente...');
        try {
            const savedUser = await AuthUser.findById(user.id);
            if (savedUser) {
                console.log('¡Verificación exitosa! Usuario encontrado en la base de datos:', savedUser);
            } else {
                console.error('¡Error de verificación! No se pudo encontrar al usuario guardado en la base de datos.');
            }
        } catch (verificationError) {
            console.error('Error durante la verificación:', verificationError);
        }

        console.log('Paso 6: Creando el token JWT...');
        const payload = {
            user: {
                id: user.id,
            },
        };

        jwt.sign(
            payload,
            process.env.JWT_SECRET || 'your_jwt_secret',
            { expiresIn: '1h' },
            (err, token) => {
                if (err) {
                    console.error('Error al firmar el token JWT:', err);
                    throw err;
                }
                console.log('Token JWT creado y enviado.');
                res.status(201).json({ token });
            }
        );
    } catch (error) {
        console.error('--- ERROR CATASTRÓFICO EN EL BLOQUE TRY-CATCH ---');
        console.error('Objeto de error completo:', error);
        res.status(500).send('Error en el servidor. Revisa la consola del backend para más detalles.');
    }
};

// Iniciar sesión
exports.login = async (req, res) => {
    console.log('--- Inicia el proceso de login ---');
    const { email, password } = req.body;
    console.log('Datos recibidos:', { email, password: '***' });

    try {
        console.log('Paso 1: Buscando usuario por email...');
        const user = await AuthUser.findOne({ email });
        if (!user) {
            console.log('Error: Usuario no encontrado con ese email.');
            return res.status(400).json({ message: 'Credenciales inválidas' });
        }
        console.log('Usuario encontrado:', user.username);

        console.log('Paso 2: Comparando contraseñas...');
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            console.log('Error: La contraseña no coincide.');
            return res.status(400).json({ message: 'Credenciales inválidas' });
        }
        console.log('¡Contraseña correcta!');

        console.log('Paso 3: Creando el token JWT...');
        const payload = {
            user: {
                id: user.id,
            },
        };

        jwt.sign(
            payload,
            process.env.JWT_SECRET || 'your_jwt_secret',
            { expiresIn: '1h' },
            (err, token) => {
                if (err) throw err;
                res.json({ token });
            }
        );
    } catch (error) {
        console.error(error.message);
        res.status(500).send('Error en el servidor');
    }
};

// Obtener el usuario autenticado
exports.getLoggedInUser = async (req, res) => {
    try {
        const user = await AuthUser.findById(req.user.id).select('-password');
        res.json(user);
    } catch (error) {
        console.error(error.message);
        res.status(500).send('Error en el servidor');
    }
};