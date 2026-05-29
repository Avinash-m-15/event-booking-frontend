import { useQuery } from '@tanstack/react-query'
import { getCurrentUser } from '@/api/authApi'
import { getMyBookings } from '@/api/bookingApi'
import { useAuthStore } from '@/store/authStore'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'
import { 
  User, Mail, Shield, Ticket, CheckCircle2, XCircle, 
  Search, CalendarDays, Settings, LogOut, ChevronRight
} from 'lucide-react'

function ProfilePage() {
  const { logout, role } = useAuthStore()
  const navigate = useNavigate()

  const { data: user, isLoading, isError } = useQuery({
    queryKey: ['current-user'],
    queryFn: getCurrentUser,
  })

  const { data: bookings } = useQuery({
    queryKey: ['my-bookings'],
    queryFn: getMyBookings,
  })

  const handleLogout = () => {
    logout()
    toast.success('Logged out successfully.')
    navigate('/login')
  }

  // ── Stats derived from bookings ──────────────────────────────────────────
  const totalBookings = bookings?.length ?? 0
  const confirmedBookings = bookings?.filter(b => b.status === 'CONFIRMED').length ?? 0
  const cancelledBookings = bookings?.filter(b => b.status === 'CANCELLED').length ?? 0

  const roleConfig = {
    ROLE_ADMIN: { label: 'Admin', cls: 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-900/30 dark:text-purple-400' },
    ROLE_ORGANIZER: { label: 'Organizer', cls: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-400' },
    ROLE_USER: { label: 'Member', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400' },
  }
  const roleInfo = roleConfig[role as keyof typeof roleConfig] ?? { label: role ?? 'User', cls: 'bg-muted text-muted-foreground border-border' }

  // ── Loading ──────────────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="min-h-screen bg-background pb-20">
        <div className="max-w-2xl mx-auto px-6 py-12">
          <div className="bg-card border border-border rounded-[1.5rem] p-8 animate-pulse shadow-sm">
            <div className="flex items-center gap-6 mb-8">
              <div className="w-24 h-24 rounded-2xl bg-muted" />
              <div className="flex-1">
                <div className="h-6 bg-muted rounded-md w-1/3 mb-3" />
                <div className="h-4 bg-muted rounded-md w-1/2" />
              </div>
            </div>
            <div className="space-y-4">
              {[1, 2, 3].map(i => <div key={i} className="h-16 bg-muted rounded-xl" />)}
            </div>
          </div>
        </div>
      </div>
    )
  }

  // ── Error ────────────────────────────────────────────────────────────────
  if (isError || !user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center bg-muted/20 p-12 rounded-3xl border border-border/50">
          <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center mx-auto mb-4 text-muted-foreground">
            <User className="w-8 h-8" />
          </div>
          <p className="text-foreground font-bold text-lg">Failed to load profile</p>
          <p className="text-muted-foreground text-sm font-medium mt-1">Please check your connection and try again.</p>
          <Button variant="outline" className="mt-6 rounded-xl font-bold px-6" onClick={() => navigate('/')}>
            Back to Home
          </Button>
        </div>
      </div>
    )
  }

  const avatarLetter = user.username.charAt(0).toUpperCase()

  return (
    <div className="min-h-screen bg-background pb-20">
      <div className="max-w-3xl mx-auto px-6 py-12">

        {/* ── Header ── */}
        <div className="mb-8">
          <h1 className="text-4xl font-extrabold text-foreground tracking-tight">My Profile</h1>
          <p className="text-muted-foreground text-base mt-2 font-medium">Manage your account details and preferences.</p>
        </div>

        {/* ── Avatar card ── */}
        <div className="bg-card border border-border rounded-[1.5rem] p-8 mb-6 shadow-sm hover:shadow-soft transition-shadow">
          <div className="flex flex-col sm:flex-row sm:items-center gap-6">
            {/* Avatar */}
            <div className="relative shrink-0 w-fit">
              <div className="w-24 h-24 rounded-[1.25rem] bg-gradient-to-br from-primary to-blue-600 flex items-center justify-center text-4xl font-extrabold text-white shadow-sm">
                {avatarLetter}
              </div>
              {/* Online indicator */}
              <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-emerald-500 rounded-full border-4 border-card" />
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-3 flex-wrap mb-1">
                <h2 className="text-2xl font-extrabold text-foreground tracking-tight">{user.username}</h2>
                <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md border ${roleInfo.cls}`}>
                  {roleInfo.label}
                </span>
              </div>
              <p className="text-sm font-medium text-muted-foreground truncate">{user.email}</p>
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground mt-3">Member ID #{user.id}</p>
            </div>
          </div>
        </div>

        {/* ── Booking stats ── */}
        <div className="grid grid-cols-3 gap-4 sm:gap-6 mb-6">
          {[
            { label: 'Total Bookings', value: totalBookings, icon: Ticket, color: 'text-primary' },
            { label: 'Confirmed', value: confirmedBookings, icon: CheckCircle2, color: 'text-emerald-500' },
            { label: 'Cancelled', value: cancelledBookings, icon: XCircle, color: 'text-red-500' },
          ].map(({ label, value, icon: Icon, color }) => (
            <div key={label} className="bg-card border border-border rounded-[1.25rem] p-5 text-center shadow-sm">
              <Icon className={`w-6 h-6 mx-auto mb-3 ${color}`} />
              <p className="text-3xl font-extrabold text-foreground tracking-tight">{value}</p>
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground mt-1">{label}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          {/* ── Account details ── */}
          <div className="bg-card border border-border rounded-[1.25rem] shadow-sm overflow-hidden h-fit">
            <div className="px-6 py-5 border-b border-border/50 bg-muted/20">
              <h3 className="text-sm font-bold text-foreground uppercase tracking-wider">Account Details</h3>
            </div>
            <div className="divide-y divide-border/50">
              {[
                { label: 'Username', value: user.username, icon: User },
                { label: 'Email', value: user.email, icon: Mail },
                { label: 'Member ID', value: `#${user.id}`, icon: Shield },
              ].map(({ label, value, icon: Icon }) => (
                <div key={label} className="flex flex-col px-6 py-4">
                  <div className="flex items-center gap-2 mb-1.5">
                    <Icon className="w-4 h-4 text-muted-foreground" />
                    <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">{label}</span>
                  </div>
                  <span className="text-sm font-bold text-foreground ml-6">{value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* ── Quick actions ── */}
          <div className="bg-card border border-border rounded-[1.25rem] shadow-sm overflow-hidden h-fit">
            <div className="px-6 py-5 border-b border-border/50 bg-muted/20">
              <h3 className="text-sm font-bold text-foreground uppercase tracking-wider">Quick Actions</h3>
            </div>
            <div className="divide-y divide-border/50">
              {[
                { label: 'Browse Events', desc: 'Discover upcoming events', icon: Search, path: '/' },
                { label: 'My Bookings', desc: 'View and manage your tickets', icon: CalendarDays, path: '/my-bookings' },
                ...(role === 'ROLE_ADMIN' || role === 'ROLE_ORGANIZER'
                  ? [{ label: 'Admin Panel', desc: 'Manage events and attendees', icon: Settings, path: '/admin' }]
                  : []),
              ].map(({ label, desc, icon: Icon, path }) => (
                <button
                  key={path}
                  onClick={() => navigate(path)}
                  className="w-full flex items-center gap-4 px-6 py-4 hover:bg-muted/40 transition-colors text-left group"
                >
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0 group-hover:scale-110 transition-transform">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-foreground tracking-tight">{label}</p>
                    <p className="text-[12px] font-medium text-muted-foreground mt-0.5">{desc}</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors" />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* ── Sign out ── */}
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 py-4 rounded-[1.25rem] border-2 border-destructive/20 text-destructive text-sm font-bold hover:bg-destructive hover:text-white transition-all duration-300"
        >
          <LogOut className="w-4 h-4" /> Sign out of EventBook
        </button>

      </div>
    </div>
  )
}

export default ProfilePage