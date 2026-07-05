import React from 'react';
import { NavLink } from 'react-router-dom';
import { Compass, Layout, User, Settings } from 'lucide-react';

export default function Sidebar() {
  const links = [
    { name: 'Marketplace', path: '/marketplace', icon: Compass },
    { name: 'Dashboard', path: '/dashboard', icon: Layout },
    { name: 'My Profile', path: '/profile', icon: User },
    { name: 'Settings', path: '/settings', icon: Settings },
  ];

  return (
    <aside className="hidden lg:flex flex-col w-64 bg-dark-card border-r border-dark-border min-h-[calc(100vh-5rem)] p-4 shrink-0">
      <nav className="space-y-1.5 w-full">
        {links.map((link) => {
          const Icon = link.icon;
          return (
            <NavLink
              key={link.path}
              to={link.path}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 text-sm font-semibold rounded-xl transition duration-200 ${
                  isActive
                    ? 'bg-brand-600/10 border border-brand-500/20 text-brand-400'
                    : 'text-dark-muted hover:text-gray-200 hover:bg-dark-border/20 border border-transparent'
                }`
              }
            >
              <Icon className="w-4.5 h-4.5" />
              {link.name}
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
}
