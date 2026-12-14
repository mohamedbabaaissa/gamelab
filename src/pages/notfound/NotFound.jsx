import { Link } from 'react-router-dom';
import Button from '../../components/Button';
import { useI18n } from '../../i18n/I18nContext';
import './NotFound.css';

function NotFound() {
  const { t } = useI18n();
  return (
    <main className="notfound">
      <div className="container notfound__inner">
        <span className="notfound__code">404</span>
        <h1 className="notfound__heading">{t('notfound.heading')}</h1>
        <p className="notfound__text">{t('notfound.text')}</p>
        <Link to="/"><Button>{t('notfound.home')}</Button></Link>
      </div>
    </main>
  );
}

export default NotFound;
