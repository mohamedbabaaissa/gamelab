import {api} from './http';
export const LOW_STOCK_THRESHOLD=15;
export async function getOverview(){const s=await api.get('/stats');return {revenue:s.revenue,ordersCount:s.orders,customersCount:s.customers,productsCount:s.products,lowStockCount:s.lowStockCount||0,topProducts:s.topProducts||[],lowStock:s.lowStock||[],recentOrders:s.recentOrders||[],salesMonthly:s.salesMonthly||[],salesWeekly:s.salesWeekly||[]};}
