import '../assets/styles/Footer.css';

function FooterComponent() {
  return (
    <footer className="footer">
      <p>WhatsAPI - Seminario de Lenguajes</p>
      <p>Juarez Medina Edgardo - Roveta Tiago </p>
      <p>{new Date().getFullYear()}</p> 
    </footer>
  );
}
//{} permiten ejecutar expresiones de JS en JSX
export default FooterComponent;