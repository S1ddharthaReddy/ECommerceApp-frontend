import { LogOut, Menu, ShoppingBag, X } from 'lucide-react';
import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { buttonClass } from '../common/button-styles';

export function Layout() {
  const { session, isAdmin, isCustomer, signOut } = useAuth();
  const [open, setOpen] = useState(false);
  const links = [
    session && ['/products', 'Products'],
    isCustomer && ['/cart', 'Cart'],
    isCustomer && ['/orders', 'Orders'],
    isCustomer && ['/cancellations', 'Cancellations'],
    isCustomer && ['/addresses', 'Addresses'],
    session && ['/profile', 'Profile'],
    isAdmin && ['/admin', 'Admin'],
    !session && ['/login', 'Sign in'],
    !session && ['/register', 'Create account'],
  ].filter(Boolean) as [string, string][];

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-line bg-surface">
        <nav className="mx-auto flex max-w-6xl flex-wrap items-center justify-between px-4 sm:px-6">
          <Link to="/" className="flex h-16 items-center gap-2 font-semibold">
            <ShoppingBag className="size-5 text-accent" aria-hidden />ECommerceApp
          </Link>
          <button className="lg:hidden" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}>
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
          <div className={`${open ? 'flex' : 'hidden'} w-full flex-col items-start gap-4 pb-4 lg:flex lg:w-auto lg:flex-row lg:items-center lg:gap-6 lg:pb-0`}>
            {links.map(([to, label]) => (
              <NavLink key={to} to={to} onClick={() => setOpen(false)}
                className={({ isActive }) => to === '/register' ? buttonClass() : `text-sm ${isActive ? 'text-ink' : 'text-muted hover:text-ink'}`}>
                {label}
              </NavLink>
            ))}
            {session && (
              <button onClick={() => { setOpen(false); signOut(); }} className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink">
                <LogOut className="size-4" aria-hidden />Sign out
              </button>
            )}
          </div>
        </nav>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6"><Outlet /></main>
      <footer className="border-t border-line px-4 py-6 text-center text-sm text-muted">ECommerceApp</footer>
    </div>
  );
}
