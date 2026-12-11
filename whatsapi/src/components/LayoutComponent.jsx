import { Outlet } from 'react-router-dom';

import HeaderComponent from './HeaderComponent';
import NavBarComponent from './NavBarComponent';
import FooterComponent from './FooterComponent';

import '../assets/styles/Layout.css';

function LayoutComponent() {
  return (
    <div className="layout">

      <HeaderComponent />
      <NavBarComponent />

      <main className="layout-contenido">
        <Outlet />
      </main>

      <FooterComponent />

    </div>
  );
}

export default LayoutComponent;