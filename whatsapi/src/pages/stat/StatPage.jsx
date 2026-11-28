import { useState, useEffect } from 'react';
import axios from 'axios';

function StatPage(){
  const [busqueda, setBusqueda] = useState('');
  const [orden, setOrden] = useState('asc');
  const [pagina, setPagina] = useState(1);
  const [usuarios, setUsuarios] = useState([]);

  
  const estaLogueado = Boolean(localStorage.getItem('token')); //esto debe estar guardado en el almacenamiento
  const esAdminBuscador = Boolean(localStorage.getItem('is_admin')); //esto lo tengo que preguntar desde el backend
  useEffect(() => { 
    const cargarUsuarios = async () => {
      try {
        const config = {
          params: {
            search: busqueda,
            order: orden,
            limit: 5,
            offset: (pagina -1) * 5,
          },
          headers: estaLogueado ? { Authorization: `Bearer ${estaLogueado}` } : {} ,
        };
      
        const respuesta = await axios.get('http://localhost:80/usuarios', config);
        setUsuarios(respuesta.data.usuarios ?? []);
      } catch (error) {
        console.error('Error al traer los usuarios: ', error);
      }
    };
    cargarUsuarios();
  }, [busqueda, orden, pagina] );

  const manejarCambioBusqueda = (evento) => {
    setBusqueda(evento.target.value);
  };

  const manejarPaginaAnterior = () => {
    setPagina((prev) => (prev > 1 ? prev -1 : 1));
  };

  const manejarPaginaSiguiente = () => {
    setPagina((prev) => prev +1);
  };

return (
  <main>
    <section> 
      <input
        type="text"
        value={busqueda}
        onChange={manejarCambioBusqueda}
        placeholder="Buscar usuario..."
      />

      <select 
        value={orden}
        onChange={(evento) => setOrden(evento.target.value)}
      >
        <option value="asc">Ascendente</option>
        <option value="desc">Descendente</option>
      </select>

      <button type="button" onClick={manejarPaginaAnterior}>Anterior</button>

      <span>Pagina: {pagina}</span>

      <button type="button" onClick={manejarPaginaSiguiente}>Siguiente</button>

    </section>

    <section>
      <table>
        <thead>
          <tr>
            <th>Nombre</th>
            <th>privacidad</th>
            {esAdminBuscador && <th> Cantidad de chats </th>}
            <th>Accion</th>
          </tr>
        </thead>
        <tbody>
          {usuarios.map((item) => (
            <tr 
              key={item.id}
              className={!item.es_publico ? 'usuario privado' : ' '}
            >
              <td>
                {item.nombre} {item.is_admin ? '⭐' : ''}
              </td>
              <td>{item.es_publico ? 'Publico': 'Privado'}</td>
              {esAdminBuscador && <td>{item.cantidad_chats ?? 0}</td>}
              <td>
                <button type="button">
                  {estaLogueado ? 'Chat' : ' Ir a login'}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  </main>
)
}
export default StatPage;

/*function StatPage() {
  return <h2>Listado de usuarios</h2>;
}*/