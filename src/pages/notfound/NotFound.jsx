import { Link } from 'react-router-dom';
import Button from '../../components/Button';
import './NotFound.css';

function NotFound() {
  return (
    <main className="notfound">
      <div className="container notfound__inner">
        <span className="notfound__code">404</span>
        <h1 className="notfound__heading">Page not found</h1>
        <p className="notfound__text">The page you're looking for doesn't exist or has moved.</p>
        <Link to="/"><Button>Back to home</Button></Link>
      </div>
    </main>
  );
}

export default NotFound;
