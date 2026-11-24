import { StrictMode } from 'react'; 
//Ayuda a detectar posibles problemas durante el desarrollo.
import { createRoot } from 'react-dom/client';
//Permite crear la raiz de nuestra aplicacion react dentro del doc HTML

import App from './App.jsx';
import './assets/styles/global.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);

//.render() muestra nuestro componente principal App

