import { Link } from 'react-router-dom';
import Button from '../../components/Button';
import { useI18n } from '../../i18n/I18nContext';
import '../notfound/NotFound.css';

/** Shown when a signed-in account opens an area its role cannot use (e.g. a customer visiting /admin). */
function Forbidden() {
  const { t } = useI18n();
  return (
    <main className="notfound">
      <div className="container notfound__inner">
        <span className="notfound__code">403</span>
        <h1 className="notfound__heading">{t('forbidden.heading')}</h1>
        <p className="notfound__text">{t('forbidden.text')}</p>
        <Link to="/"><Button>{t('forbidden.home')}</Button></Link>
      </div>
    </main>
  );
}

export default Forbidden;
