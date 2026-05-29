import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getMyBookings, cancelBooking } from '@/api/bookingApi'
import { useAuthStore } from '@/store/authStore'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'
import type { Booking } from '@/types'
import { QRCodeSVG } from 'qrcode.react'
import { TicketDownload } from '@/components/TicketDownload'
import { NoBookingsIllustration } from '@/components/EmptyState'
import { 
  Ticket, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  MapPin, 
  CalendarDays, 
  CreditCard, 
  Maximize2, 
  X,
  AlertTriangle,
  SearchX
} from 'lucide-react'

// ── Status config ────────────────────────────────────────────────────────────
const statusConfig = {
  CONFIRMED: { label: 'Confirmed', icon: CheckCircle2, cls: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400' },
  CANCELLED: { label: 'Cancelled', icon: XCircle, cls: 'bg-red-50 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-400' },
  PENDING:   { label: 'Pending',   icon: Clock, cls: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-400' },
}

// ── Skeleton card ────────────────────────────────────────────────────────────
function SkeletonCard() {
  return (
    <div className="bg-card border border-border rounded-[1.5rem] p-6 shadow-sm animate-pulse">
      <div className="flex justify-between mb-6">
        <div className="flex-1">
          <div className="h-6 bg-muted rounded-md w-1/3 mb-3" />
          <div className="h-5 bg-muted rounded-md w-1/2 mb-2" />
          <div className="h-4 bg-muted rounded-md w-2/5" />
        </div>
        <div className="w-24 h-24 bg-muted rounded-2xl" />
      </div>
      <div className="flex gap-3 pt-5 border-t border-border/50">
        <div className="h-10 bg-muted rounded-xl flex-1" />
        <div className="h-10 bg-muted rounded-xl flex-1" />
      </div>
    </div>
  )
}

// ── Booking card ─────────────────────────────────────────────────────────────
function BookingCard({
  booking,
  username,
  onCancelClick,
  isCancelling,
}: {
  booking: Booking
  username: string
  onCancelClick: (id: number) => void
  isCancelling: boolean
}) {
  const navigate = useNavigate()
  const [showQR, setShowQR] = useState(false)

  const config = statusConfig[booking.status as keyof typeof statusConfig] ??
    { label: booking.status, icon: Clock, cls: 'bg-muted text-muted-foreground border-border' }
  const StatusIcon = config.icon

  const isConfirmed = booking.status === 'CONFIRMED'
  const isEventExpired = booking.eventDate ? new Date(booking.eventDate) < new Date() : false

  return (
    <>
      <div className="bg-card border border-border rounded-[1.5rem] overflow-hidden shadow-sm hover:shadow-soft transition-all duration-300 group">

        {/* Status stripe at top */}
        <div className={`h-1.5 w-full ${
          isConfirmed ? 'bg-emerald-500' :
          booking.status === 'CANCELLED' ? 'bg-red-500' : 'bg-amber-500'
        }`} />

        <div className="p-6 sm:p-8">
          {/* Header row */}
          <div className="flex items-start justify-between gap-6 mb-6">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2.5 flex-wrap mb-3">
                <span className={`inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider px-3 py-1.5 rounded-md border ${config.cls}`}>
                  <StatusIcon className="w-3.5 h-3.5" />
                  {config.label}
                </span>
                
                {isEventExpired && isConfirmed && (
                  <span className="text-[11px] font-bold uppercase tracking-wider px-3 py-1.5 rounded-md bg-zinc-100 text-zinc-600 border border-zinc-200">
                    Ended
                  </span>
                )}
                {!booking.isCancellable && isConfirmed && (
                  <span className="text-[11px] font-bold uppercase tracking-wider px-3 py-1.5 rounded-md bg-orange-50 text-orange-600 border border-orange-200">
                    Non-refundable
                  </span>
                )}
              </div>
              
              <h3 className="text-xl sm:text-2xl font-extrabold text-foreground tracking-tight line-clamp-1 mb-1 group-hover:text-primary transition-colors">
                {booking.eventName ?? `Event #${booking.eventId}`}
              </h3>
              <p className="text-[13px] font-medium text-muted-foreground flex items-center gap-1.5">
                <Ticket className="w-3.5 h-3.5" /> Ticket #{booking.bookingId}
              </p>
            </div>

            {/* QR code — click to expand */}
            {isConfirmed && (
              <button
                onClick={() => setShowQR(true)}
                className="relative bg-white p-2.5 rounded-2xl border border-border shrink-0 hover:shadow-soft hover:border-primary/30 transition-all group/qr"
                title="Click to enlarge QR"
              >
                <QRCodeSVG
                  value={`${window.location.origin}/verify/${booking.bookingId}`}
                  size={64}
                  level="H"
                  includeMargin={false}
                />
                <div className="absolute inset-0 bg-black/40 rounded-2xl opacity-0 group-hover/qr:opacity-100 flex items-center justify-center transition-opacity backdrop-blur-[2px]">
                  <Maximize2 className="w-6 h-6 text-white drop-shadow-md" />
                </div>
              </button>
            )}
          </div>

          {/* Details grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-x-6 gap-y-4 mb-8 p-4 bg-muted/20 rounded-2xl border border-border/50">
            {booking.eventDate && (
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5 mb-1">
                  <CalendarDays className="w-3.5 h-3.5" /> Date
                </p>
                <p className="text-sm font-bold text-foreground">
                  {new Date(booking.eventDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                </p>
              </div>
            )}
            {booking.location && (
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5 mb-1">
                  <MapPin className="w-3.5 h-3.5" /> Location
                </p>
                <p className="text-sm font-bold text-foreground line-clamp-1">{booking.location}</p>
              </div>
            )}
            {booking.ticketPrice !== undefined && (
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5 mb-1">
                  <CreditCard className="w-3.5 h-3.5" /> Price
                </p>
                <p className="text-sm font-bold text-foreground">₹{booking.ticketPrice}</p>
              </div>
            )}
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5 mb-1">
                <Clock className="w-3.5 h-3.5" /> Booked On
              </p>
              <p className="text-sm font-bold text-foreground">
                {new Date(booking.bookingDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex flex-wrap gap-3 pt-6 border-t border-border/60">
            {isConfirmed && (
              <TicketDownload booking={booking} username={username} />
            )}

            <Button
              variant="outline"
              className="rounded-xl font-bold px-6 shadow-sm"
              onClick={() => navigate(`/events/${booking.eventId}`)}
            >
              View Event
            </Button>

            {isConfirmed && booking.isCancellable && !isEventExpired && (
              <Button
                variant="destructive"
                className="rounded-xl font-bold ml-auto px-6 bg-red-50 text-red-600 border border-red-200 hover:bg-red-100 hover:border-red-300 shadow-sm"
                onClick={() => onCancelClick(booking.bookingId)}
                disabled={isCancelling}
              >
                {isCancelling ? 'Cancelling...' : 'Cancel Booking'}
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* QR expand modal */}
      {showQR && (
        <div
          className="fixed inset-0 z-50 bg-background/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200"
          onClick={() => setShowQR(false)}
        >
          <div 
            className="bg-card border border-border rounded-[2rem] p-8 sm:p-12 shadow-soft flex flex-col items-center gap-6 animate-in zoom-in-95 duration-200 relative max-w-sm w-full"
            onClick={e => e.stopPropagation()}
          >
            <button 
              onClick={() => setShowQR(false)}
              className="absolute top-4 right-4 w-8 h-8 bg-muted hover:bg-muted/80 rounded-full flex items-center justify-center text-muted-foreground transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
            
            <div className="bg-white p-6 rounded-3xl border border-border shadow-sm">
              <QRCodeSVG
                value={`${window.location.origin}/verify/${booking.bookingId}`}
                size={220}
                level="H"
                includeMargin={false}
              />
            </div>
            
            <div className="text-center space-y-1">
              <p className="text-2xl font-extrabold text-foreground tracking-tight">Ticket #{booking.bookingId}</p>
              <p className="text-sm font-medium text-muted-foreground">{booking.eventName}</p>
            </div>
            
            <div className="bg-muted/50 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider text-muted-foreground w-full text-center mt-2 border border-border/50">
              Scan at venue entry
            </div>
          </div>
        </div>
      )}
    </>
  )
}

// ── Main page ─────────────────────────────────────────────────────────────────
function MyBookingsPage() {
  const { token, user } = useAuthStore()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [filter, setFilter] = useState<'ALL' | 'CONFIRMED' | 'CANCELLED'>('ALL')
  
  // FIXED: Added missing state variable
  const [bookingToCancel, setBookingToCancel] = useState<number | null>(null)

  const { data: bookings, isLoading, isError } = useQuery({
    queryKey: ['my-bookings'],
    queryFn: getMyBookings,
    enabled: !!token,
  })

  const cancelMutation = useMutation({
    mutationFn: (id: number) => cancelBooking(id),
    onSuccess: () => {
      toast.success('Booking cancelled.')
      queryClient.invalidateQueries({ queryKey: ['my-bookings'] })
      setBookingToCancel(null) // Close modal on success
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to cancel.')
      setBookingToCancel(null) // Close modal on error
    },
  })

  const filtered = bookings?.filter(b =>
    filter === 'ALL' ? true : b.status === filter
  ) ?? []

  const counts = {
    ALL: bookings?.length ?? 0,
    CONFIRMED: bookings?.filter(b => b.status === 'CONFIRMED').length ?? 0,
    CANCELLED: bookings?.filter(b => b.status === 'CANCELLED').length ?? 0,
  }

  // ── Loading ────────────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="min-h-screen bg-background pb-20">
        <div className="max-w-3xl mx-auto px-6 py-12">
          <div className="h-10 bg-muted rounded-lg w-1/3 mb-3 animate-pulse" />
          <div className="h-5 bg-muted rounded-md w-1/2 mb-12 animate-pulse" />
          <div className="flex flex-col gap-6">
            {[1, 2, 3].map(i => <SkeletonCard key={i} />)}
          </div>
        </div>
      </div>
    )
  }

  // ── Error ──────────────────────────────────────────────────────────────
  if (isError) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center bg-muted/20 p-12 rounded-3xl border border-border/50 max-w-md">
          <div className="w-20 h-20 rounded-2xl bg-destructive/10 flex items-center justify-center text-destructive mx-auto mb-6">
            <AlertTriangle className="w-10 h-10" />
          </div>
          <p className="text-foreground font-extrabold text-2xl tracking-tight mb-2">Failed to load bookings</p>
          <p className="text-muted-foreground text-sm font-medium">Please check your connection and try again.</p>
          <Button variant="outline" className="mt-8 rounded-xl font-bold px-8 py-6" onClick={() => navigate('/')}>
            Back to Events
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background pb-20 relative">
      <div className="max-w-4xl mx-auto px-6 py-12">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-10">
          <div>
            <h1 className="text-4xl font-extrabold text-foreground tracking-tight">My Bookings</h1>
            <p className="text-muted-foreground text-base mt-2 font-medium">
              You have {counts.ALL} ticket{counts.ALL !== 1 ? 's' : ''} in total.
            </p>
          </div>
          <Button onClick={() => navigate('/')} className="rounded-xl font-bold py-6 px-6 shadow-sm hidden sm:flex">
            Book More Events
          </Button>
        </div>

        {/* Filter tabs */}
        {counts.ALL > 0 && (
          <div className="flex gap-2 p-1.5 bg-muted/50 rounded-2xl mb-8 w-fit border border-border/50 backdrop-blur-sm">
            {(['ALL', 'CONFIRMED', 'CANCELLED'] as const).map(tab => (
              <button
                key={tab}
                onClick={() => setFilter(tab)}
                className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 ${
                  filter === tab
                    ? 'bg-background text-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                }`}
              >
                {tab === 'ALL' ? 'All Tickets' : tab === 'CONFIRMED' ? 'Confirmed' : 'Cancelled'}
                <span className={`ml-2 px-2 py-0.5 rounded-md text-[10px] ${filter === tab ? 'bg-muted text-foreground' : 'bg-border text-muted-foreground'}`}>
                  {counts[tab]}
                </span>
              </button>
            ))}
          </div>
        )}

        {/* Empty state (Absolute Zero Bookings) */}
        {counts.ALL === 0 && (
          <div className="flex flex-col items-center justify-center py-24 gap-4 text-center bg-card border border-border rounded-[2rem] shadow-sm">
            <NoBookingsIllustration />
            <p className="text-foreground font-extrabold text-2xl tracking-tight mt-4">No bookings yet</p>
            <p className="text-muted-foreground text-base font-medium max-w-sm">Browse events and book your first ticket to see it here.</p>
            <Button onClick={() => navigate('/')} className="mt-6 rounded-xl font-bold px-8 py-6 shadow-soft">
              Discover Events
            </Button>
          </div>
        )}

        {/* Filtered empty state */}
        {counts.ALL > 0 && filtered.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 px-6 gap-3 text-center bg-muted/20 border border-border/50 rounded-[2rem]">
            <div className="w-16 h-16 rounded-2xl bg-muted/50 flex items-center justify-center text-muted-foreground mb-2">
              <SearchX className="w-8 h-8" />
            </div>
            <p className="text-foreground font-bold text-lg">No {filter.toLowerCase()} tickets found</p>
            <button onClick={() => setFilter('ALL')} className="text-sm font-bold text-primary hover:text-primary/80 transition-colors mt-2">
              View all bookings
            </button>
          </div>
        )}

        {/* Booking cards */}
        <div className="flex flex-col gap-6">
          {filtered.map((booking: Booking) => (
            <BookingCard
              key={booking.bookingId}
              booking={booking}
              username={user?.username ?? 'Attendee'}
              onCancelClick={(id) => setBookingToCancel(id)}
              isCancelling={cancelMutation.isPending && bookingToCancel === booking.bookingId}
            />
          ))}
        </div>

      </div>

      {/* FIXED: ── Premium Custom Cancellation Modal ── (Must be inside the main container!) */}
      {bookingToCancel !== null && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-card border border-border shadow-soft rounded-[1.5rem] w-full max-w-md p-8 flex flex-col gap-5 animate-in zoom-in-95 duration-200">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-red-100 flex items-center justify-center text-red-600 shrink-0 border border-red-200">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-foreground tracking-tight mb-1">Cancel Booking?</h2>
                <p className="text-sm font-medium text-muted-foreground leading-relaxed">
                  Are you sure you want to cancel this booking? Your seat will be released and this action cannot be undone.
                </p>
              </div>
            </div>
            <div className="flex gap-3 mt-4">
              <Button variant="outline" disabled={cancelMutation.isPending} className="flex-1 rounded-xl py-5 font-semibold shadow-sm" onClick={() => setBookingToCancel(null)}>
                Keep Ticket
              </Button>
              <Button disabled={cancelMutation.isPending} className="flex-1 rounded-xl py-5 font-semibold bg-red-600 hover:bg-red-700 text-white shadow-soft" onClick={() => cancelMutation.mutate(bookingToCancel)}>
                {cancelMutation.isPending ? 'Cancelling...' : 'Yes, Cancel'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default MyBookingsPage