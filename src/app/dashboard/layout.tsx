'use client';
import { useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import {
  LayoutDashboard, BookOpen, FileText, CalendarDays,
  BarChart3, Settings, LogOut, Sparkles, ChevronRight,
} from 'lucide-react';

const NAV = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/dashboard/analytics', label: 'Analytics', icon: BarChart3 },
  { divider: 'Logbooks' },
  { href: '/dashboard/logbook?lb=1', label: 'Log Book 1  (Wk 1–8)', icon: BookOpen },
  { href: '/dashboard/logbook?lb=2', label: 'Log Book 2  (Wk 9–16)', icon: BookOpen },
  { href: '/dashboard/logbook?lb=3', label: 'Log Book 3  (Wk 17–24)', icon: BookOpen },
  { divider: 'Documents' },
  { href: '/dashboard/report', label: 'Final Report', icon: FileText },
  { href: '/dashboard/tasks', label: 'Plan of Tasks', icon: CalendarDays },
  { divider: 'Account' },
  { href: '/dashboard/settings', label: 'Settings', icon: Settings },
] as const;

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !user) router.replace('/auth');
  }, [user, loading, router]);

  if (loading || !user) return (
    <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg0)' }}>
      <div className="spin" style={{ width: 32, height: 32, borderWidth: 3 }} />
    </div>
  );

  const isActive = (href: string) => {
    const base = href.split('?')[0];
    if (base === '/dashboard') return pathname === '/dashboard';
    return pathname.startsWith(base);
  };

  const initials = user.name.split(' ').slice(0, 2).map(n => n[0]).join('').toUpperCase();

  return (
    <div style={{ display: 'flex', height: '100vh', background: 'var(--bg0)', overflow: 'hidden' }}>
      {/* Sidebar */}
      <div className="sidebar">
        {/* Logo */}
        <div style={{ padding: '20px 16px 16px', borderBottom: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: 'var(--glow)', border: '1px solid rgba(99,102,241,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Sparkles size={18} style={{ color: 'var(--accent2)' }} />
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: 16 }}><span className="grad">InternTrack</span></div>
              <div style={{ fontSize: 10.5, color: 'var(--t3)' }}>UM FSKTM</div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: '12px 10px', overflowY: 'auto' }}>
          {NAV.map((item, i) => {
            if ('divider' in item) return (
              <div key={i} style={{ fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--t4)', padding: '14px 10px 5px' }}>
                {item.divider}
              </div>
            );
            const active = isActive(item.href);
            const Icon = item.icon;
            return (
              <Link key={item.href} href={item.href} className={`nav-item ${active ? 'active' : ''}`} style={{ marginBottom: 2 }}>
                <Icon size={15} style={{ flexShrink: 0 }} />
                <span style={{ flex: 1, fontSize: 13 }}>{item.label}</span>
                {active && <ChevronRight size={13} />}
              </Link>
            );
          })}
        </nav>

        {/* User */}
        <div style={{ padding: '12px 10px', borderTop: '1px solid var(--border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', borderRadius: 10, background: 'var(--bg3)', border: '1px solid var(--border)', marginBottom: 8 }}>
            <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'linear-gradient(135deg, var(--accent), var(--accent2))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, color: '#fff', flexShrink: 0 }}>
              {initials}
            </div>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontSize: 13, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{user.name.split(' ')[0]}</div>
              <div style={{ fontSize: 11, color: 'var(--t3)' }}>{user.matric || 'No matric'}</div>
            </div>
          </div>
          <button onClick={logout} className="btn btn-ghost" style={{ width: '100%', justifyContent: 'flex-start', fontSize: 13, color: 'var(--t3)' }}>
            <LogOut size={14} /> Sign Out
          </button>
        </div>
      </div>

      {/* Main */}
      <main style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
        <div style={{ flex: 1, padding: '32px', maxWidth: 1300, width: '100%', margin: '0 auto' }}>
          {children}
        </div>
      </main>
    </div>
  );
}
