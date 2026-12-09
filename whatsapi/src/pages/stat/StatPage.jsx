import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { obtenerUsuarios } from '../../services/usuarioService';
import '../../assets/styles/StatPage.css';

function StatPage() {
  const [busqueda, setBusqueda] = useState('');
  const [orden, setOrden] = useState('asc');
  const [pagina, setPagina] = useState(1);
  const [usuarios, setUsuarios] = useState([]);
  const [cantPaginas, setCantPaginas] = useState(0);
  const navigate = useNavigate();

  const { usuario, token, estaLogueado } = useAuth();
  const esAdminBuscador = Boolean(usuario?.is_admin);

  useEffect(() => {
    const cargarUsuarios = async () => {
      try {
        const limite = 5;
        const data = await obtenerUsuarios({
          busqueda,
          orden,
          pagina,
          limite,
          token,
        });

        setCantPaginas(Math.ceil((data.total ?? 0) / limite));
        setUsuarios(data.usuarios ?? []);
      } catch (error) {
        console.error('Error al traer los usuarios: ', error);
      }
    };

    cargarUsuarios();
  }, [busqueda, orden, pagina, token]);

  const manejarCambioBusqueda = (evento) => {
    setBusqueda(evento.target.value);
    setPagina(1);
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
  <main className="stat-page">
    <section className="stat-controles"> 
      <input
        className="stat-buscador"
        type="text"
        value={busqueda}
        onChange={manejarCambioBusqueda}
        placeholder="Buscar usuario..."
      />

      <select 
        className="stat-orden"
        value={orden}
        onChange={(evento) => setOrden(evento.target.value)}
      >
        <option value="asc">Ascendente</option>
        <option value="desc">Descendente</option>
      </select>

      <button className="stat-btn-paginacion" type="button" onClick={manejarPaginaAnterior} disabled={pagina == 1}>Anterior</button>

      <span className="stat-pagina-actual">Pagina: {pagina}</span>

      <button className="stat-btn-paginacion" type="button" onClick={manejarPaginaSiguiente} disabled={cantPaginas <= pagina}>Siguiente</button>

    </section>

    <section className="stat-tabla-contenedor">
      <table className="stat-tabla">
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
                <button className="stat-btn-accion" type="button" onClick={() => manejarBotonZ(item)}>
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