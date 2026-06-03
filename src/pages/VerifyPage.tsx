import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { verifyBooking } from '@/api/bookingApi'
import { Button } from '@/components/ui/button'
import { 
  CheckCircle2,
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
  
  // State to capture the specific error message from Spring Boot
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  // ── 1. Swap useQuery for useMutation ──
  const verifyMutation = useMutation({
    mutationFn: (bookingId: number) => verifyBooking(bookingId),
    onError: (error: any) => {
      // Capture the exact error (e.g., "TICKET FRAUD ALERT: Already scanned!")
      setErrorMsg(error.response?.data?.message || 'Invalid ticket or system error.')
    }
  })

  // ── 2. Fire the mutation exactly ONCE when the page loads ──
  useEffect(() => {
    if (id) {
      verifyMutation.mutate(Number(id))
    }
  }, [id])

  // ── Loading State ────────────────────────────────────────────────────────
  if (verifyMutation.isPending) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6">
        <Loader2 className="w-10 h-10 text-primary animate-spin mb-4" />
        <p className="text-foreground font-bold text-lg tracking-tight">Verifying ticket...</p>
        <p className="text-muted-foreground text-sm font-medium mt-1">Checking secure database</p>
      </div>
    )
  }

  // ── Error / Fraud / Not Found State ──────────────────────────────────────
  if (verifyMutation.isError || (!verifyMutation.isPending && !verifyMutation.data)) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <div className="w-full max-w-md bg-card border border-border shadow-soft rounded-[1.5rem] p-8 text-center animate-in zoom-in-95 duration-300">
          <div className="w-20 h-20 rounded-2xl bg-red-50 flex items-center justify-center text-red-600 mx-auto mb-6 border border-red-100">
            {errorMsg?.includes('FRAUD') ? <AlertTriangle className="w-10 h-10" /> : <ShieldAlert className="w-10 h-10" />}
          </div>
          <p className="text-2xl font-extrabold text-foreground tracking-tight mb-2">Access Denied</p>
          
          {/* Display the actual Spring Boot Error Message */}
          <div className="bg-red-50/50 border border-red-100 rounded-xl p-4 mb-8">
            <p className="text-red-700 text-sm font-bold leading-relaxed">
              {errorMsg}
            </p>
          </div>
          
          <Button onClick={() => navigate('/admin')} variant="outline" className="w-full rounded-xl py-6 font-bold shadow-sm">
            Back to Scanner
          </Button>
        </div>
      </div>
    )
  }

  // ── Success State (Ticket is Valid & Now Checked-In) ─────────────────────
  const booking = verifyMutation.data
  
  // Since the mutation succeeded, we know Spring Boot validated it completely.
  const banner = {
    icon: CheckCircle2,
    title: 'Access Granted',
    desc: 'Ticket verified and attendee checked in.',
    cls: 'bg-emerald-50 border-emerald-200 text-emerald-700',
    iconCls: 'text-emerald-600',
  }

  const BannerIcon = banner.icon

  return (
    <div className="min-h-screen bg-muted/30 flex flex-col items-center py-12 px-4 sm:px-6">
      <div className="w-full max-w-md">
        
        <button 
          onClick={() => navigate('/admin')} // Return directly to scanner
          className="flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors mb-6 group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" /> Back to Dashboard
        </button>

        <div className="bg-card border border-border shadow-soft rounded-[1.5rem] overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
          
          <div className={`p-8 text-center border-b ${banner.cls}`}>
            <BannerIcon className={`w-16 h-16 mx-auto mb-4 ${banner.iconCls}`} />
            <h1 className="text-3xl font-extrabold tracking-tight mb-2">
              {banner.title}
            </h1>
            <p className="text-sm font-semibold opacity-90">
              {banner.desc}
            </p>
          </div>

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

            <div className="mt-8 pt-6 border-t border-border/60 flex items-center justify-between">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-0.5">Booking ID</p>
                <p className="text-sm font-bold text-foreground">#{booking.bookingId}</p>
              </div>
              <div className="text-right">
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-1">Status</p>
                <span className="inline-flex items-center px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider border bg-emerald-50 text-emerald-700 border-emerald-200">
                  {booking.status}
                </span>
              </div>
            </div>

            {/* Added a big button at the bottom to easily scan the next person */}
            <div className="mt-8">
              <Button onClick={() => navigate('/admin')} className="w-full rounded-xl py-6 font-bold shadow-soft">
                Scan Next Person
              </Button>
            </div>

          </div>
        </div>

      </div>
    </div>
  )
}

export default VerifyPage