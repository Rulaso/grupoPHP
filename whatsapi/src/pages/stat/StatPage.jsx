import { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

function StatPage() {
  const [busqueda, setBusqueda] = useState('');
  const [orden, setOrden] = useState('asc');
  const [pagina, setPagina] = useState(1);
  const [usuarios, setUsuarios] = useState([]);
  const navigate = useNavigate();
  const [cantPaginas, setCantPaginas] = useState(0);

  const { usuario, token, estaLogueado } = useAuth();
  const esAdminBuscador = Boolean(usuario?.is_admin);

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
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        };
      
        const respuesta = await axios.get('http://localhost:80/usuarios', config);
        setCantPaginas(Math.ceil(respuesta.data.total / 5)); 
        setUsuarios(respuesta.data.usuarios ?? []);
      } catch (error) {
        console.error('Error al traer los usuarios: ', error);
      }
    };
    cargarUsuarios();
  }, [busqueda, orden, pagina, token] );

  const manejarCambioBusqueda = (evento) => {
    setBusqueda(evento.target.value);
  };

  const manejarPaginaAnterior = () => {
    setPagina((prev) => (prev > 1 ? prev -1 : 1));
  };

  const manejarPaginaSiguiente = () => {
    setPagina((prev) => prev +1);
  };

  const manejarBotonZ = (item) => {
    if (estaLogueado) {
      navigate(`/chat/${item.id}`, { state: { contacto: item} });
    } else {
      navigate('/login');
    }
  }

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

      <button type="button" onClick={manejarPaginaAnterior} disabled={pagina == 1}>Anterior</button>

      <span>Pagina: {pagina}</span>

      <button type="button" onClick={manejarPaginaSiguiente} disabled={cantPaginas <= pagina}>Siguiente</button>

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
                <button type="button" onClick={() => manejarBotonZ(item)}>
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