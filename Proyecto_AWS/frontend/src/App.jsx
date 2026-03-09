import { useEffect, useState } from 'react'
import './App.css';


function App(){

  //Estados 
  //1. Memoria para la lista de proyectos que viene de la base de datos
  const [proyectos, setProyectos] = useState([]);


  //2.Memoria para los campos del formulario
  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [categoria, setCategoria] = useState('Academico'); //Valor por defecto
  
  //----------Funciones de Comunicacion con la API-----------

  //Funcion para pedir los proyectos (GET)
  const cargarProyectos = () => {
    fetch('http://localhost:3000/api/proyectos')
    .then((respuesta) => respuesta.json())
    .then((datos) => setProyectos(datos))
    .catch((error) => console.error('Error al traer los proyectos:' , error));
  };

  //Se ejecutara automaticamente al abrir la pagina
  useEffect(() => {
    cargarProyectos();
  }, []);

  const manejarEnvio = async (evento) => {
    evento.preventDefault();
  


  const nuevoProyecto = {nombre, descripcion, categoria};
  try {
    const respuesta = await fetch('http://localhost:3000/api/proyectos', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json', //Le avisamos al backend que le mandamos JSON
      },
      body: JSON.stringify(nuevoProyecto), //Convertimso el JS a texto 
    });
  


  if (respuesta.ok) {
    //Si todo reposnde con exito (status 201):
    //Limpiamos las cajas de texto del formulario

    setNombre('');
    setDescripcion('');
    setCategoria('Academico');

    //Volvemos a pedir la lista de proyecto para que el nuevo aparezca
    cargarProyectos();
    } else {
    console.error('El backen reporto un error al guardar');
    }
  } catch (error) {
    console.error('Error de red al intentar guardar: ', error);
  }
};

//Funcion para eliminar un proyecto 
const eliminarProyecto = async (id) => {

  //Pedimos confirmacion al usuraio para evitar accidentes
  const confirmacion = window.confirm('¿Estas seguro de eliminar el proyecto?');
  if (!confirmacion) return; //Si dice que no, cancelamos la función

  try {
   //Hacemos la peticion DELETE enviando el ID
   const respuesta = await fetch(`http://localhost:3000/api/proyectos/${id}`, {
    method: 'DELETE',
   });


    if (respuesta.ok){
      //Si el back lo borro con exito, actualizamos la memoria de React
      //Filtramos la lsita para quedarnos solso con los poryectos no tengan ese ID
      setProyectos(proyectos.filter((proyecto) => proyecto.id !== id));
      window.confirm('Se elimino Correctamente el Proyecto');
    } else {
      console.error('Error al intentar eliminar el proyecto en el Backend');
    }
  }catch (error) {
      console.error('Error de red al eliminar:', error);
  }
};

  

//-------------------INTERFAZ GRAFICA------------------------------
return (
    <div className="contenedor-principal">
      <h1>Panel de Gestion de Proyectos</h1>

      {/* Seccion de Formulario */}
      <form onSubmit={manejarEnvio} style={{ border: '1px solid gray', padding: '20px', marginBottom: '20px'}}>
        <h2>Crear Nuevo Proyecto</h2>

        <div className='grupo-formulario'>
          <label>Nombre del Proyecto: </label>
          <input
            type='text'
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            required
            placeholder='Ej. Sistema De Inventario'
            />
        </div>

        <div className='grupo-formulario'>
          <label>Descripción: </label>
          <input
            type='text'
            value={descripcion}
            onChange={(e) => setDescripcion(e.target.value)}
            />
        </div>

        <div className='grupo-fomrulario'>
          <label>Categoría: </label>
          <select value={categoria} onChange={(e) => setCategoria(e.target.value)}>
            <option value="Academico">Academico</option>
            <option value="Profesional">Profesional</option>
          </select>
        </div>

        <button type='submit'>Guardar Proyecto</button>
      </form>

      {/* Seleccion 2: Lista de Proyectos */}
      <h2>Mis Proyectos Registrados</h2>
      {proyectos.length === 0 ? (
        <p>No hay proyectos registrados o cargando...</p> 
      ) : (
        <div className='lista-proyectos'>
          {proyectos.map((proyecto) => (
            <div key={proyecto.id} className='tarjeta-proyecto'>
              <h3>{proyecto.nombre}</h3>
              <p>{proyecto.descripcion}</p>
              <span className='etiqueta-categoria'>
                Categoría: {proyecto.categoria}
              </span>

              {/*Boton de eliminar */}
              <button onClick={() => eliminarProyecto(proyecto.id)}
                style={{ backgroundColor: 'var(--color-acento)', marginTop: '15px' }}
                >
                  Eliminar Proyecto
              </button>
            </div>
          ))}
        </div>
       )}
  </div>
);
}




export default App;





