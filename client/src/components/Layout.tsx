import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  Home,
  BookOpen,
  Import,
  Calendar,
  ShoppingCart,
  Tags,
  ChefHat,
} from 'lucide-react';

const navItems = [
  { key: '/', icon: Home, label: 'Dashboard' },
  { key: '/recipes', icon: BookOpen, label: 'Recipes' },
  { key: '/import', icon: Import, label: 'Import Recipe' },
  { key: '/meal-plans', icon: Calendar, label: 'Meal Planner' },
  { key: '/meal-plans/shopping-list', icon: ShoppingCart, label: 'Shopping List' },
  { key: '/categories', icon: Tags, label: 'Categories' },
];

export default function Layout() {
  const navigate = useNavigate();
  const location = useLocation();

  const isActive = (key: string) => {
    if (key === '/') return location.pathname === '/';
    return location.pathname.startsWith(key);
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {/* Sidebar */}
      <aside style={styles.sidebar}>
        {/* Brand block */}
        <div style={styles.brandBlock}>
          <div style={styles.logoTile}>
            <ChefHat size={24} color="#EAF0EC" strokeWidth={1.8} />
          </div>
          <div>
            <div style={styles.eyebrow}>HOME KITCHEN</div>
            <div style={styles.brandTitle}>Hearth</div>
          </div>
        </div>

        {/* Menu label */}
        <div style={styles.menuLabel}>MENU</div>

        {/* Nav items */}
        <nav style={styles.nav}>
          {navItems.map(({ key, icon: Icon, label }) => {
            const active = isActive(key);
            return (
              <button
                key={key}
                onClick={() => navigate(key)}
                style={{
                  ...styles.navItem,
                  ...(active ? styles.navItemActive : {}),
                }}
              >
                {active && <div style={styles.activeBar} />}
                <Icon
                  size={18}
                  strokeWidth={1.8}
                  color={active ? '#EAF0EC' : '#9FB1A6'}
                  style={{ flexShrink: 0 }}
                />
                <span
                  style={{
                    color: active ? '#EAF0EC' : '#9FB1A6',
                    fontWeight: active ? 600 : 400,
                    fontSize: 14,
                    transition: 'color 140ms ease-out',
                  }}
                >
                  {label}
                </span>
              </button>
            );
          })}
        </nav>

        {/* User chip pinned to bottom */}
        <div style={styles.userChip}>
          <div style={styles.userAvatar}>
            <span style={{ fontSize: 13, fontWeight: 600, color: '#fff' }}>LT</span>
          </div>
          <div>
            <div style={{ color: '#EAF0EC', fontSize: 13, fontWeight: 500, lineHeight: '18px' }}>
              Linh Tran
            </div>
            <div style={{ color: '#7E8C84', fontSize: 11, lineHeight: '14px' }}>
              linh.tran@email.com
            </div>
          </div>
        </div>
      </aside>

      {/* Content area */}
      <main style={styles.content}>
        <div style={styles.contentInner}>
          <Outlet />
        </div>
      </main>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  sidebar: {
    width: 256,
    minWidth: 256,
    backgroundColor: '#273338',
    display: 'flex',
    flexDirection: 'column',
    position: 'sticky',
    top: 0,
    height: '100vh',
    overflowY: 'auto',
  },
  brandBlock: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    padding: '24px 20px 20px',
  },
  logoTile: {
    width: 42,
    height: 42,
    borderRadius: 10,
    backgroundColor: '#2B5748',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  eyebrow: {
    fontSize: 9,
    fontWeight: 600,
    letterSpacing: '1.5px',
    color: '#7E8C84',
    lineHeight: '12px',
  },
  brandTitle: {
    fontSize: 18,
    fontWeight: 700,
    color: '#EAF0EC',
    lineHeight: '24px',
  },
  menuLabel: {
    fontSize: 10,
    fontWeight: 600,
    letterSpacing: '1.5px',
    color: '#7E8C84',
    padding: '16px 20px 8px',
  },
  nav: {
    display: 'flex',
    flexDirection: 'column',
    gap: 2,
    padding: '0 10px',
    flex: 1,
  },
  navItem: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    padding: '10px 14px',
    borderRadius: 8,
    border: 'none',
    background: 'transparent',
    cursor: 'pointer',
    position: 'relative',
    width: '100%',
    textAlign: 'left',
    fontFamily: 'Montserrat, sans-serif',
    transition: 'background-color 140ms ease-out',
  },
  navItemActive: {
    backgroundColor: '#20292D',
  },
  activeBar: {
    position: 'absolute',
    left: 0,
    top: '50%',
    transform: 'translateY(-50%)',
    width: 3,
    height: 20,
    borderRadius: 2,
    backgroundColor: '#9CB080',
  },
  userChip: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    padding: '16px 20px',
    borderTop: '1px solid #20292D',
    marginTop: 'auto',
  },
  userAvatar: {
    width: 34,
    height: 34,
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #9CB080, #2B5748)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  content: {
    flex: 1,
    backgroundColor: '#F1F5EC',
    minHeight: '100vh',
    overflowY: 'auto',
  },
  contentInner: {
    maxWidth: 1340,
    margin: '0 auto',
    padding: '38px 44px',
  },
};
