import { useState, useCallback } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useSession } from '@/hooks/useSession';
import { Button, MobileToggleButton } from '@/components/Button';

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `px-3 py-2 rounded hover:bg-gray-100 ${isActive ? 'text-blue-600 font-medium' : 'text-gray-700'}`;

export function Header() {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const navigate = useNavigate();
  const { user, logout } = useSession();

  const closeMobile = useCallback(() => {
    setIsMobileOpen(false);
  }, []);

  const handleLogout = useCallback(async () => {
    try {
      await logout();
      navigate('/login', { replace: true, state: { suppressReturnTo: true } });
    } finally {
      setIsMobileOpen(false);
    }
  }, [logout, navigate]);

  return (
    <header className="w-full max-w-none sticky top-0 z-40 border-b bg-white">
      <div className="mx-auto max-w-6xl px-4">
        <div className="flex h-14 items-center justify-between">
          <Link to="/" onClick={closeMobile} className="flex items-center gap-2 no-underline">
            <img
              src="/favicon-lion.webp"
              alt="Rugiet"
              className="w-6 h-6 object-contain"
              width={24}
              height={24}
            />
            <span className="text-sm font-semibold text-gray-800">Rugiet Team Project Tracker</span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden items-center gap-1 md:flex">
            {user ? (
              <>
                <NavLink to="/" className={navLinkClass} onClick={closeMobile}>
                  Home
                </NavLink>
                <NavLink to="/projects" className={navLinkClass} onClick={closeMobile}>
                  Projects
                </NavLink>
                <NavLink to="/users" className={navLinkClass} onClick={closeMobile}>
                  Users
                </NavLink>
                <Button type="button" onClick={handleLogout} className="ml-2">
                  Logout
                </Button>
              </>
            ) : (
              <>
                <NavLink to="/" className={navLinkClass} onClick={closeMobile}>
                  Home
                </NavLink>
                <NavLink to="/login" className={navLinkClass} onClick={closeMobile}>
                  Login
                </NavLink>
              </>
            )}
          </nav>

          <MobileToggleButton
            isMobileOpen={isMobileOpen}
            onClick={() => {
              setIsMobileOpen((prevIsMobileOpen) => !prevIsMobileOpen);
            }}
          />
        </div>

        {/* Mobile nav */}
        <div className={`md:hidden ${isMobileOpen ? 'block' : 'hidden'} pb-3`}>
          <div className="flex flex-col gap-1">
            {user ? (
              <>
                <NavLink to="/" className={navLinkClass} onClick={closeMobile}>
                  Home
                </NavLink>
                <NavLink to="/projects" className={navLinkClass} onClick={closeMobile}>
                  Projects
                </NavLink>
                <NavLink to="/tasks" className={navLinkClass} onClick={closeMobile}>
                  Tasks
                </NavLink>
                <NavLink to="/users" className={navLinkClass} onClick={closeMobile}>
                  Users
                </NavLink>
                <Button type="button" onClick={handleLogout} className="text-left">
                  Logout
                </Button>
              </>
            ) : (
              <>
                <NavLink to="/" className={navLinkClass} onClick={closeMobile}>
                  Home
                </NavLink>
                <NavLink to="/login" className={navLinkClass} onClick={closeMobile}>
                  Login
                </NavLink>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
