import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Clock, Car, DollarSign, Menu } from 'lucide-react';

// Abas fixas na parte de baixo da tela, só no celular. "Mais" abre o menu completo.
const TABS = [
  { to: '/', label: 'Painel', icon: LayoutDashboard, end: true },
  { to: '/agenda', label: 'Agenda', icon: Clock },
  { to: '/clientes', label: 'Clientes', icon: Car },
  { to: '/financeiro', label: 'Financeiro', icon: DollarSign }
];

const BottomNav = ({ onOpenMenu, menuOpen }) => (
  <nav className="bottom-nav" aria-label="Navegação principal">
    {TABS.map((tab) => {
      const Icon = tab.icon;
      return (
        <NavLink key={tab.to} to={tab.to} end={tab.end} className={({ isActive }) => `bottom-nav-item${isActive ? ' active' : ''}`}>
          <Icon size={22} aria-hidden="true" />
          <span>{tab.label}</span>
        </NavLink>
      );
    })}
    <button type="button" className={`bottom-nav-item${menuOpen ? ' active' : ''}`} onClick={onOpenMenu} aria-expanded={menuOpen} aria-label="Mais opções">
      <Menu size={22} aria-hidden="true" />
      <span>Mais</span>
    </button>
  </nav>
);

export default BottomNav;
