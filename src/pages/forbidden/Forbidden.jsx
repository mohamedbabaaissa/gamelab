import { Link } from 'react-router-dom';
import Button from '../../components/Button';
import '../notfound/NotFound.css';

/** Shown when a signed-in account opens an area its role cannot use (e.g. a customer visiting /admin). */
function Forbidden() {
  return (
    <main className="notfound">
      <div className="container notfound__inner">
        <span className="notfound__code">403</span>
        <h1 className="notfound__heading">Access denied</h1>
        <p className="notfound__text">Your account does not have permission to open this page.</p>
        <Link to="/"><Button>Back to home</Button></Link>
      </div>
    </main>
  );
}

export default Forbidden;
