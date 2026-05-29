import { useParams, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { verifyBooking } from '@/api/bookingApi'
import { Button } from '@/components/ui/button'
import { 
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  Loader2, 
  User, 
  CalendarDays, 
  MapPin, 
  Ticket, 
  ShieldAlert,
  ArrowLeft
} from 'lucide-react'

function VerifyPage() {
  const { id } = useParams()
  const navigate = useNavigate()

  const { data: booking, isLoading, isError } = useQuery({
    queryKey: ['verify', id],
    queryFn: () => verifyBooking(Number(id)),
    enabled: !!id,
    retry: false, // Don't retry if it fails (likely invalid ID)
  })

  // ── Loading State ────────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6">
        <Loader2 className="w-10 h-10 text-primary animate-spin mb-4" />
        <p className="text-foreground font-bold text-lg tracking-tight">Verifying ticket...</p>
        <p className="text-muted-foreground text-sm font-medium mt-1">Please wait a moment</p>
      </div>
    )
  }

  // ── Error / Not Found State ──────────────────────────────────────────────
  if (isError || !booking) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <div className="w-full max-w-md bg-card border border-border shadow-soft rounded-[1.5rem] p-8 text-center animate-in zoom-in-95 duration-300">
          <div className="w-20 h-20 rounded-2xl bg-red-50 flex items-center justify-center text-red-600 mx-auto mb-6 border border-red-100">
            <ShieldAlert className="w-10 h-10" />
          </div>
          <p className="text-2xl font-extrabold text-foreground tracking-tight mb-2">Invalid Ticket</p>
          <p className="text-muted-foreground text-sm font-medium leading-relaxed mb-8">
            This QR code is invalid, or the booking does not exist in our system. Do not allow entry.
          </p>
          <Button onClick={() => navigate('/')} variant="outline" className="w-full rounded-xl py-6 font-bold shadow-sm">
            Back to Home
          </Button>
        </div>
      </div>
    )
  }

  // ── Validation Logic ─────────────────────────────────────────────────────
  const isConfirmed = booking.status === 'CONFIRMED'
  const isCancelled = booking.status === 'CANCELLED'
  const isExpired = booking.eventDate ? new Date(booking.eventDate) < new Date() : false
  const isValid = isConfirmed && !isExpired 

  // ── Banner Config ────────────────────────────────────────────────────────
  const banner = isValid ? {
    icon: CheckCircle2,
    title: 'Valid Ticket',
    desc: 'This ticket is verified and valid for entry.',
    cls: 'bg-emerald-50 border-emerald-200 text-emerald-700',
    iconCls: 'text-emerald-600',
  } : isCancelled ? {
    icon: XCircle,
    title: 'Cancelled Ticket',
    desc: 'This ticket was cancelled. Do not allow entry.',
    cls: 'bg-red-50 border-red-200 text-red-700',
    iconCls: 'text-red-600',
  } : isExpired ? {
    icon: AlertTriangle,
    title: 'Event Ended',
    desc: 'This event has already taken place.',
    cls: 'bg-orange-50 border-orange-200 text-orange-700',
    iconCls: 'text-orange-600',
  } : {
    icon: XCircle,
    title: 'Invalid Ticket',
    desc: 'This ticket is not valid for entry.',
    cls: 'bg-red-50 border-red-200 text-red-700',
    iconCls: 'text-red-600',
  }

  const BannerIcon = banner.icon

  return (
    <div className="min-h-screen bg-muted/30 flex flex-col items-center py-12 px-4 sm:px-6">
      
      <div className="w-full max-w-md">
        
        {/* Optional Back Button */}
        <button 
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors mb-6 group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> Back
        </button>

        <div className="bg-card border border-border shadow-soft rounded-[1.5rem] overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
          
          {/* Status Banner */}
          <div className={`p-8 text-center border-b ${banner.cls}`}>
            <BannerIcon className={`w-16 h-16 mx-auto mb-4 ${banner.iconCls}`} />
            <h1 className="text-3xl font-extrabold tracking-tight mb-2">
              {banner.title}
            </h1>
            <p className="text-sm font-semibold opacity-90">
              {banner.desc}
            </p>
          </div>

          {/* Booking Details */}
          <div className="p-6 sm:p-8">
            <h2 className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider mb-6 flex items-center gap-2">
              <Ticket className="w-4 h-4" /> Ticket Details
            </h2>

            <div className="space-y-5">
              
              <div className="flex gap-4 items-start">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
                  <User className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-0.5">Attendee</p>
                  <p className="text-base font-bold text-foreground">{booking.username || 'N/A'}</p>
                </div>
              </div>

              <div className="flex gap-4 items-start">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
                  <Ticket className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-0.5">Event Name</p>
                  <p className="text-base font-bold text-foreground">{booking.eventName || 'N/A'}</p>
                </div>
              </div>

              <div className="flex gap-4 items-start">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
                  <CalendarDays className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-0.5">Date & Time</p>
                  <p className="text-base font-bold text-foreground">
                    {booking.eventDate ? new Date(booking.eventDate).toLocaleString('en-IN', {
                      weekday: 'short', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit'
                    }) : 'N/A'}
                  </p>
                </div>
              </div>

              <div className="flex gap-4 items-start">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-0.5">Location</p>
                  <p className="text-base font-bold text-foreground">{booking.location || 'N/A'}</p>
                </div>
              </div>

            </div>

            {/* Footer data */}
            <div className="mt-8 pt-6 border-t border-border/60 flex items-center justify-between">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-0.5">Booking ID</p>
                <p className="text-sm font-bold text-foreground">#{booking.bookingId}</p>
              </div>
              <div className="text-right">
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-1">Status</p>
                <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider border ${
                  isConfirmed ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-red-50 text-red-700 border-red-200'
                }`}>
                  {booking.status}
                </span>
              </div>
            </div>

          </div>
        </div>

      </div>
    </div>
  )
}

export default VerifyPage