import { Ban, CreditCard, LayoutDashboard, MessageSquare, Package, RotateCcw, ShoppingCart, Store, Tags, Users } from 'lucide-react';
import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

const links = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/customers', label: 'Customers', icon: Users },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/categories', label: 'Categories', icon: Tags },
  { to: '/admin/orders', label: 'Orders', icon: ShoppingCart },
  { to: '/admin/payments', label: 'Payments', icon: CreditCard },
  { to: '/admin/cancellations', label: 'Cancellations', icon: Ban },
  { to: '/admin/refunds', label: 'Refunds', icon: RotateCcw },
  { to: '/admin/feedback', label: 'Feedback', icon: MessageSquare },
];

export function AdminLayout() {
  const { session, signOut } = useAuth();
  return (
    <div className="min-h-dvh md:grid md:grid-cols-[14rem_1fr]">
      <aside className="border-b border-line bg-surface md:border-r md:border-b-0">
        <p className="px-4 py-4 font-semibold">Admin</p>
        <nav className="flex gap-1 overflow-x-auto px-2 pb-2 md:flex-col">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} end={to === '/admin'}
              className={({ isActive }) => `flex items-center gap-2 rounded-lg px-3 py-2 text-sm whitespace-nowrap ${isActive ? 'bg-canvas font-medium' : 'text-muted hover:text-ink'}`}>
              <Icon className="size-4" aria-hidden />{label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <div className="min-w-0">
        <header className="flex h-14 items-center justify-between gap-4 border-b border-line bg-surface px-4 text-sm sm:px-6">
          <NavLink to="/" className="flex items-center gap-2 text-muted hover:text-ink"><Store className="size-4" aria-hidden />Storefront</NavLink>
          <span className="flex items-center gap-4">
            <span className="hidden text-muted sm:inline">{session?.customerName}</span>
            <button onClick={signOut} className="text-muted hover:text-ink">Sign out</button>
          </span>
        </header>
        <main className="p-4 sm:p-6"><Outlet /></main>
      </div>
    </div>
  );
}
