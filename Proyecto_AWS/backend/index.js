
// 1. Cargamos las variables ocultas del archivo .env
require('dotenv').config();


const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');



//Inicializar la aplicacion de express 
const app = express();
const PORT = 3000;


//Middlewares (Configuraciones Base)
//Comunicacion de frontend(React) con backend
app.use(cors());

//Datos enviados en formato JSON
app.use(express.json());

//Configuracion de conexiones usando variables seguras
const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT,
});


console.log('Intentando conectar al host:', process.env.DB_HOST);



//Prueba de conexion 
pool.connect()
    .then((client) => {
         console.log('Conectado exitosamente a PostgreSQl');

         //Instruccion Para crear la tabla si no existe
         const createTableQuery = 
            `CREATE TABLE IF NOT EXISTS proyectos (
                id SERIAL PRIMARY KEY,
                nombre VARCHAR(100) NOT NULL,
                descripcion TEXT,
                categoria VARCHAR(50), -- Ej:'Academico' o 'Profesional'
                fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
        `;
        
        return client.query(createTableQuery).then(() => {
            console.log('Tabla "proyectos" verificada y lista para usarse');
            client.release(); //Devolvemos la conexion al pool 
        });
    })
    .catch(err => console.error('Error de conexion a PostgreSQl', err.stack));



// Rutas (EndPoints)
//Ruta de prueba 
app.get('/api/status', (req, res) => {
    res.json({
        mensaje: 'El servidor backend funciona correctamente!',
       estado: 'Ok'
    });
});

//Rutas para proyectos
//Crear un nuevo proyecto (POST)
app.post('/api/proyectos', async (req, res) =>{
    try {
        //Extraer los datos que nos envia el frontend
        const { nombre , descripcion, categoria } = req.body;

        //Validacion que el nombre venga en la peticion
        if(!nombre){
            return res.status(400).json({ error: 'El nombre del proeycto es obligatorio '});
        }
    
        //Consuta al SQL parametrizada por seguridad($1 , $2 ,$3)
        const query = `
        INSERT INTO proyectos (nombre, descripcion , categoria)
        VALUES ($1, $2, $3)
        RETURNING *; -- La base de datos nos devuelve el proeycto recien creado
        `;
    
        const values = [nombre, descripcion, categoria];

        //Ejecuta la consulta usando el pool de conecciones
        const result = await pool.query(query, values);

        //Devuelve el proyecto creado con un codigo 201(Created)
        res.status(201).json(result.rows[0]);

    } catch (error){
        console.error('Error al crear el proyecto: ', error);
        res.status(500).json({error: 'Error interno del servidor'});

    }
});


//Obtener todos los proyecto (GET)
app.get('/api/proyectos', async (req, res) =>{
    try{
        const query = 'SELECT * FROM proyectos ORDER BY fecha_creacion DESC';
        const result = await pool.query(query);

        res.json(result.rows);
    } catch (error) {
        console.error('Error al obtener los proyectos', error);
        res.status(500).json({error: 'Error interno del servidor'});
    }
});



// 3.Eliminar un proyecto (DELETE)
app.delete('/api/proyectos/:id', async(req, res) => {
    try {
        //Extraemos el Id dinamico que vienen en la URL
        const { id } =req.params;

        //Ejecutamos la consulta SQL para borrar, usando $1 por seguridad
        const query = 'DELETE FROM proyectos WHERE id = $1 RETURNING *';
        const result = await pool.query(query, [id]);

        //Si rowCount es 0, Significa que el ID no existia en la base de datos
        if(result.rowCount === 0){
            return res.status(404).json({ error: 'Proyecto no encontrado'});
        }

        //Delvolvemos un mensaje de exito 
        res.json({ mensaje: 'Proyecto eliminado correctamente', proyectoEliminado: result.rows[0]});

    } catch (error){
        console.error('Error al eliminar el proyecto:', error);
        res.status(500).json({ error: 'Error interno del servidor'})
    }

});

// Actualiza proyecto (PUT)
app.put('/api/proyectos/:id', async (req, res) =>{
    try{
        const { id } = req.params; 
        const { nombre, descripcion, categoria } = req.body;
        
        //Instruccion SQL para actualizar ($1, $2, $3 sonlos datos y $4 es el ID)
        const query = `
            UPDATE proyectos
            SET nombre = $1, descripcion = $2, categoria = $3
            WHERE id = $4
            RETURNING *;
            `;
        const values = [nombre, descripcion, categoria, id];


        const result = await pool.query(query, values);

        if(result.rowCount === 0){
            return res.status(404).json({error: 'Proyecto no encontrado' });
        }
        res.json(result.rows[0]);
    } catch (error) {
        console.error('Error al actualizar proyecto:', error);
        req.status(500).json({ error: 'Error interno del servidor'});
    }
});




// Iniciar el servidor 
app.listen(PORT, () =>{
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
});




