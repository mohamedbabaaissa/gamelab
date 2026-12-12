import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PageHeader, StatusBadge, AsyncBoundary } from './AdminUI';
import { IconDollar, IconOrders, IconUsers, IconBox } from './icons';
import { ORDER_TONE, formatMoney, formatDate } from './adminData';
import * as statsService from '../services/statsService';
import useAsync from '../hooks/useAsync';
import { useAuth } from '../auth/AuthContext';

function AdminDashboard() {
  const query = useAsync(() => statsService.getOverview(), []);
  return (
    <>
      <PageHeader title="Dashboard" subtitle="A quick look at how GameLab is doing." />
      <AsyncBoundary query={query} label="Loading statistics…">
        {query.data && <DashboardBody stats={query.data} />}
      </AsyncBoundary>
    </>
  );
}

function DashboardBody({ stats: data }) {
  const { can } = useAuth();
  const [range, setRange] = useState('monthly');

  const stats = [
    { label: 'Total Revenue', value: formatMoney(data.revenue), note: '+12.4% vs last month', icon: IconDollar },
    { label: 'Total Orders', value: data.ordersCount, note: '+8 this week', icon: IconOrders },
    { label: 'Total Customers', value: data.customersCount, note: 'registered accounts', icon: IconUsers },
    { label: 'Total Products', value: data.productsCount, note: `${data.lowStockCount} low on stock`, icon: IconBox },
  ];

  const series = range === 'monthly' ? data.salesMonthly : data.salesWeekly;
  const max = Math.max(...series.map((d) => d.value), 1);
  const total = series.reduce((s, d) => s + d.value, 0);

  const topProducts = data.topProducts;
  const topMax = topProducts[0]?.reviews || 1;
  const lowStock = data.lowStock;
  const recent = data.recentOrders;

  return (
    <>

      <section className="adm-stats" aria-label="Key statistics">
        {stats.map(({ label, value, note, icon: Icon }) => (
          <article className="adm-stat" key={label}>
            <span className="adm-stat__icon"><Icon /></span>
            <div className="adm-stat__body">
              <span className="adm-stat__label">{label}</span>
              <strong className="adm-stat__value">{value}</strong>
              <span className="adm-stat__note">{note}</span>
            </div>
          </article>
        ))}
      </section>

      <div className="adm-grid adm-grid--2-1">
        <section className="adm-card">
          <div className="adm-card__head">
            <div>
              <h2 className="adm-card__title">Sales Overview</h2>
              <p className="adm-card__sub">{formatMoney(total)} {range === 'monthly' ? 'this year' : 'last 7 days'}</p>
            </div>
            <div className="adm-seg" role="tablist" aria-label="Chart range">
              {[['monthly', 'Monthly'], ['weekly', 'Weekly']].map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={range === key}
                  className={`adm-seg__btn ${range === key ? 'adm-seg__btn--on' : ''}`}
                  onClick={() => setRange(key)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          <div className="adm-chart" role="img" aria-label="Sales bar chart">
            {series.map((d, i) => (
              <div className="adm-chart__col" key={`${d.label}-${i}`} title={`${d.label}: ${formatMoney(d.value)}`}>
                <div className="adm-chart__track">
                  <div className="adm-chart__bar" style={{ height: `${Math.max((d.value / max) * 100, d.value ? 3 : 0)}%` }} />
                </div>
                <span className="adm-chart__label">
                  <span className="adm-chart__full">{d.label}</span>
                  <span className="adm-chart__short">{d.short}</span>
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="adm-card">
          <div className="adm-card__head">
            <h2 className="adm-card__title">Top Products</h2>
          </div>
          <ul className="adm-toplist">
            {topProducts.map((p, i) => (
              <li key={p.id} className="adm-toplist__item">
                <span className="adm-toplist__rank">{i + 1}</span>
                <div className="adm-toplist__body">
                  <span className="adm-toplist__name">{p.name}</span>
                  <div className="adm-meter"><span style={{ width: `${(p.reviews / topMax) * 100}%` }} /></div>
                </div>
                <span className="adm-toplist__meta">{p.reviews.toLocaleString()} sold</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="adm-grid adm-grid--2-1">
        <section className="adm-card adm-card--flush">
          <div className="adm-card__head adm-card__head--pad">
            <h2 className="adm-card__title">Recent Orders</h2>
            {can('orders.view') && <Link to="/admin/orders" className="adm-link">View all</Link>}
          </div>
          <div className="adm-tablewrap">
            <table className="adm-table">
              <thead>
                <tr><th>Order</th><th>Customer</th><th>Date</th><th>Total</th><th>Status</th></tr>
              </thead>
              <tbody>
                {recent.map((o) => (
                  <tr key={o.id}>
                    <td className="adm-strong">#{o.id}</td>
                    <td>{o.customer}</td>
                    <td>{formatDate(o.date)}</td>
                    <td>{formatMoney(o.total)}</td>
                    <td><StatusBadge tone={ORDER_TONE[o.status]}>{o.status}</StatusBadge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="adm-card">
          <div className="adm-card__head">
            <h2 className="adm-card__title">Low Stock Products</h2>
            {can('inventory.view') && <Link to="/admin/inventory" className="adm-link">Inventory</Link>}
          </div>
          {lowStock.length === 0 ? (
            <p className="adm-empty">All products are well stocked.</p>
          ) : (
            <ul className="adm-lowlist">
              {lowStock.map((p) => (
                <li key={p.id} className="adm-lowlist__item">
                  <img src={p.image} alt="" className="adm-thumb adm-thumb--sm" loading="lazy" />
                  <span className="adm-lowlist__name">{p.name}</span>
                  <StatusBadge tone={p.stock <= 5 ? 'danger' : 'warning'}>{p.stock} left</StatusBadge>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}

export default AdminDashboard;
