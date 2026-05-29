import { useState, useRef, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'
import { useTheme } from '@/components/ThemeProvider'
import { 
  Home, 
  CalendarDays, 
  User as UserIcon, 
  Settings, 
  LogOut, 
  Menu, 
  X, 
  ChevronDown,
  Sun,
  Moon
} from 'lucide-react'

function Navbar() {
  const { token, user, role, logout } = useAuthStore()
  const { theme, setTheme } = useTheme()
  const navigate = useNavigate()
  const location = useLocation()
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  const isAdmin = role === 'ROLE_ADMIN' || role === 'ROLE_ORGANIZER'

  const isActive = (path: string) =>
    location.pathname === path
      ? 'text-primary font-semibold'
      : 'text-muted-foreground hover:text-foreground font-medium'

  // Close dropdown on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  // Close mobile menu on route change
  useEffect(() => {
    setMobileOpen(false)
  }, [location.pathname])

  const handleLogout = () => {
    logout()
    toast.success('Logged out successfully.')
    navigate('/login')
    setDropdownOpen(false)
  }

  const avatarLetter = user?.username?.charAt(0).toUpperCase() ?? user?.email?.charAt(0).toUpperCase() ?? '?'

  return (
    <>
      <nav className="sticky top-0 z-50 w-full border-b border-border bg-background/80 backdrop-blur-xl transition-all duration-300">
        <div className="max-w-5xl mx-auto px-6 h-16 flex items-center justify-between">

          {/* ── Logo ── */}
          <Link to="/" className="flex items-center gap-2.5 shrink-0 group">
            <div className="relative w-8 h-8 flex items-center justify-center">
              {/* Back layer (rotates on hover) */}
              <div className="absolute inset-0 bg-primary/20 rounded-xl rotate-6 group-hover:rotate-12 transition-transform duration-300" />
              {/* Front layer */}
              <div className="absolute inset-0 bg-primary rounded-xl flex items-center justify-center shadow-sm">
                <span className="text-white font-bold text-[13px] tracking-tight">EB</span>
              </div>
            </div>
            <span className="font-bold text-foreground text-lg tracking-tight">EventBook</span>
          </Link>

          {/* ── Desktop nav links (logged in) ── */}
          {token && (
            <div className="hidden md:flex items-center gap-8">
              <Link to="/" className={`text-sm transition-colors ${isActive('/')}`}>
                Events
              </Link>
              <Link to="/my-bookings" className={`text-sm transition-colors ${isActive('/my-bookings')}`}>
                My Bookings
              </Link>
              {isAdmin && (
                <Link to="/admin" className={`text-sm transition-colors ${isActive('/admin')}`}>
                  Admin
                </Link>
              )}
            </div>
          )}

          {/* ── Right side ── */}
          <div className="flex items-center gap-3">

            {/* ── Theme Toggle Button ── */}
            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="w-9 h-9 rounded-xl border border-transparent hover:bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {token ? (
              <>
                {/* Avatar dropdown */}
                <div className="relative" ref={dropdownRef}>
                  <button
                    onClick={() => setDropdownOpen(o => !o)}
                    className="flex items-center gap-2.5 pl-3 pr-2 py-1.5 rounded-xl hover:bg-muted transition-colors border border-transparent hover:border-border"
                  >
                    <div className="hidden sm:block text-right">
                      <p className="text-xs font-semibold text-foreground leading-none">{user?.username}</p>
                      <p className="text-[11px] text-muted-foreground leading-none mt-1">{user?.email}</p>
                    </div>
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-bold text-primary ring-2 ring-transparent transition-all">
                      {avatarLetter}
                    </div>
                    <ChevronDown className="w-4 h-4 text-muted-foreground hidden sm:block" />
                  </button>

                  {/* Dropdown menu */}
                  {dropdownOpen && (
                    <div className="absolute right-0 top-full mt-2 w-56 bg-card border border-border rounded-xl shadow-soft overflow-hidden z-50 animate-in fade-in zoom-in-95 duration-200">

                      {/* User info header */}
                      <div className="px-4 py-3 border-b border-border bg-muted/30">
                        <p className="text-sm font-semibold text-foreground">{user?.username}</p>
                        <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
                        <span className={`inline-block mt-2 text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full font-bold ${
                          isAdmin
                            ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400'
                            : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                        }`}>
                          {role?.replace('ROLE_', '')}
                        </span>
                      </div>

                      {/* Menu items */}
                      <div className="py-1.5 px-1.5">
                        {[
                          { label: 'Browse Events', path: '/', icon: Home },
                          { label: 'My Bookings', path: '/my-bookings', icon: CalendarDays },
                          { label: 'Profile', path: '/profile', icon: UserIcon },
                          ...(isAdmin ? [{ label: 'Admin Panel', path: '/admin', icon: Settings }] : []),
                        ].map(({ label, path, icon: Icon }) => (
                          <button
                            key={path}
                            onClick={() => { navigate(path); setDropdownOpen(false) }}
                            className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors ${
                              location.pathname === path
                                ? 'bg-primary/10 text-primary font-medium'
                                : 'text-foreground hover:bg-muted'
                            }`}
                          >
                            <Icon className="w-4 h-4" />
                            {label}
                          </button>
                        ))}
                      </div>

                      {/* Logout */}
                      <div className="border-t border-border p-1.5">
                        <button
                          onClick={handleLogout}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-destructive hover:bg-destructive/10 transition-colors font-medium"
                        >
                          <LogOut className="w-4 h-4" />
                          Sign out
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Mobile hamburger */}
                <button
                  onClick={() => setMobileOpen(o => !o)}
                  className="md:hidden w-9 h-9 rounded-xl hover:bg-muted flex items-center justify-center text-foreground transition-colors"
                >
                  {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                </button>
              </>
            ) : (
              <>
                <Button variant="ghost" size="sm" onClick={() => navigate('/login')} className="rounded-xl font-semibold">
                  Sign in
                </Button>
                <Button size="sm" onClick={() => navigate('/register')} className="rounded-xl font-semibold shadow-soft">
                  Get Started
                </Button>
              </>
            )}
          </div>

        </div>

        {/* ── Mobile menu ── */}
        {mobileOpen && token && (
          <div className="md:hidden border-t border-border bg-background/95 backdrop-blur-xl animate-in slide-in-from-top-2">
            <div className="max-w-5xl mx-auto px-6 py-4 flex flex-col gap-1">
              {[
                { label: 'Browse Events', path: '/', icon: Home },
                { label: 'My Bookings', path: '/my-bookings', icon: CalendarDays },
                { label: 'Profile', path: '/profile', icon: UserIcon },
                ...(isAdmin ? [{ label: 'Admin Panel', path: '/admin', icon: Settings }] : []),
              ].map(({ label, path, icon: Icon }) => (
                <Link
                  key={path}
                  to={path}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition-colors ${
                    location.pathname === path
                      ? 'bg-primary/10 text-primary font-medium'
                      : 'text-foreground hover:bg-muted font-medium'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </Link>
              ))}
              <button
                onClick={handleLogout}
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-destructive hover:bg-destructive/10 text-left transition-colors mt-2 border-t border-border font-medium"
              >
                <LogOut className="w-4 h-4" />
                Sign out
              </button>
            </div>
          </div>
        )}
      </nav>
    </>
  )
}

export default Navbar