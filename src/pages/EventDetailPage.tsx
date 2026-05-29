import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { getEventById } from '@/api/eventApi'
import { useAuthStore } from '@/store/authStore'
import { Button } from '@/components/ui/button'
import { PaymentButton } from '@/components/PaymentButton' // 1. IMPORT ADDED
import { 
  MapPin, 
  Calendar, 
  User as UserIcon, 
  Users, 
  Ticket, 
  ChevronLeft, 
  AlertTriangle, 
  X, 
  ShieldCheck, 
  RefreshCcw, 
  Lock
} from 'lucide-react'


function EventDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { token } = useAuthStore()

  const [showWarningModal, setShowWarningModal] = useState(false)
  const [showPaymentModal, setShowPaymentModal] = useState(false)
  // Removed isProcessingPayment state

  const { data: event, isLoading, isError } = useQuery({
    queryKey: ['event', id],
    queryFn: () => getEventById(Number(id)),
    enabled: !!id,
  })


  const handleBookClick = () => {
    if (!token) { navigate('/login'); return }
    if (event?.isCancellable === false) {
      setShowWarningModal(true)
    } else {
      setShowPaymentModal(true)
    }
  }

  // Removed handlePaymentSubmit mock function entirely

  // ── Loading ──────────────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-4xl mx-auto px-6 py-12">
          <div className="h-4 w-24 bg-muted rounded-md animate-pulse mb-8" />
          <div className="w-full h-[22rem] bg-muted rounded-[1.5rem] animate-pulse mb-8" />
          <div className="h-10 w-2/3 bg-muted rounded-lg animate-pulse mb-4" />
          <div className="h-4 w-full bg-muted rounded-md animate-pulse mb-2" />
          <div className="h-4 w-5/6 bg-muted rounded-md animate-pulse" />
        </div>
      </div>
    )
  }

  // ── Error ────────────────────────────────────────────────────────────────
  if (isError || !event) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center bg-muted/20 p-12 rounded-3xl border border-border/50">
          <div className="w-16 h-16 rounded-2xl bg-muted flex items-center justify-center text-muted-foreground mx-auto mb-4">
            <AlertTriangle className="w-8 h-8" />
          </div>
          <p className="text-foreground font-bold text-lg">Event not found</p>
          <p className="text-muted-foreground text-sm font-medium mt-1">This event may have been removed.</p>
          <Button variant="outline" className="mt-6 rounded-xl font-semibold" onClick={() => navigate('/')}>
            Back to Events
          </Button>
        </div>
      </div>
    )
  }

  const isExpired = new Date(event.eventDate) < new Date()
  const isSoldOut = event.availableSeats === 0
  const isDisabled = isSoldOut || isExpired
  const seatsPercent = Math.round((event.availableSeats / event.totalSeats) * 100)
  const seatsColor =
    seatsPercent > 50 ? 'bg-emerald-500' :
    seatsPercent > 20 ? 'bg-amber-500' : 'bg-red-500'

  const bookingBtnLabel = isExpired
    ? 'Event Ended'
    : isSoldOut
    ? 'Sold Out'
    : `Book Now · ₹${event.ticketPrice}`

  return (
    <div className="min-h-screen bg-background pb-28">
      <div className="max-w-5xl mx-auto px-6 py-10">

        {/* Back */}
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors mb-8 group"
        >
          <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          Back to events
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">

          {/* ── Left column — main content ── */}
          <div className="lg:col-span-2">

            {/* Hero image */}
            {event.imageUrl ? (
              <div className="w-full h-72 sm:h-[26rem] rounded-[1.5rem] overflow-hidden border border-border mb-8 shadow-sm relative group">
                <img
                  src={(event.imageUrl as string)}
                  alt={event.eventName}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                />
              </div>
            ) : (
              <div className="w-full h-72 sm:h-[26rem] rounded-[1.5rem] bg-gradient-to-br from-primary/5 to-primary/10 flex items-center justify-center mb-8 border border-border/50">
                <Ticket className="w-20 h-20 text-primary/20" />
              </div>
            )}

            {/* Status badges */}
            <div className="flex items-center gap-2.5 mb-5 flex-wrap">
              {isExpired && (
                <span className="text-xs px-3 py-1.5 rounded-full bg-zinc-100 text-zinc-600 font-bold uppercase tracking-wider border border-zinc-200">
                  Ended
                </span>
              )}
              {isSoldOut && !isExpired && (
                <span className="text-xs px-3 py-1.5 rounded-full bg-red-50 text-red-600 font-bold uppercase tracking-wider border border-red-100">
                  Sold Out
                </span>
              )}
              {!isExpired && !isSoldOut && (
                <span className="text-xs px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-700 font-bold uppercase tracking-wider border border-emerald-100">
                  Upcoming
                </span>
              )}
              <span className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full font-bold uppercase tracking-wider border ${
                event.isCancellable
                  ? 'bg-blue-50 text-blue-700 border-blue-100'
                  : 'bg-orange-50 text-orange-700 border-orange-100'
              }`}>
                {event.isCancellable ? <RefreshCcw className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                {event.isCancellable ? 'Refundable' : 'Non-refundable'}
              </span>
            </div>

            <h1 className="text-4xl sm:text-5xl font-extrabold text-foreground mb-4 tracking-tight leading-[1.1]">
              {event.eventName}
            </h1>
            <p className="text-muted-foreground text-lg leading-relaxed mb-10 font-medium max-w-2xl">
              {event.description}
            </p>

            {/* Info grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-10">
              {[
                { icon: MapPin, label: 'Location', value: event.location },
                { icon: Calendar, label: 'Date & Time', value: new Date(event.eventDate).toLocaleString('en-IN', { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }) },
                { icon: UserIcon, label: 'Organizer', value: event.organizerName },
                { icon: Users, label: 'Capacity', value: `${event.totalSeats} total seats` },
              ].map(({ icon: Icon, label, value }) => (
                <div key={label} className="bg-card border border-border rounded-2xl p-5 flex items-start gap-4 shadow-sm hover:shadow-soft transition-shadow">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0 mt-0.5">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-[13px] font-semibold text-muted-foreground mb-1 uppercase tracking-wider">{label}</p>
                    <p className="text-base font-bold text-foreground leading-snug">{value}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Seats availability */}
            {!isExpired && (
              <div className="bg-muted/30 border border-border/60 rounded-2xl p-6">
                <div className="flex justify-between items-center mb-4">
                  <p className="text-sm font-bold text-foreground uppercase tracking-wider">Seat Availability</p>
                  <p className="text-sm font-medium text-muted-foreground">
                    <span className="font-bold text-foreground">{event.availableSeats}</span> of {event.totalSeats} left
                  </p>
                </div>
                <div className="h-2.5 bg-muted rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-1000 ease-out ${seatsColor}`}
                    style={{ width: `${seatsPercent}%` }}
                  />
                </div>
                {seatsPercent <= 20 && seatsPercent > 0 && (
                  <p className="text-[13px] font-semibold text-red-600 mt-3 flex items-center gap-1.5">
                    <AlertTriangle className="w-4 h-4" />
                    Almost sold out — only {event.availableSeats} seats remaining!
                  </p>
                )}
              </div>
            )}
          </div>

          {/* ── Right column — booking card (desktop) ── */}
          <div className="hidden lg:block">
            <div className="sticky top-24 bg-card border border-border rounded-[1.5rem] p-8 shadow-soft">
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-2">Ticket Price</p>
              <p className="text-5xl font-extrabold text-foreground mb-8 tracking-tight">
                ₹{event.ticketPrice}
              </p>

              <div className="space-y-4 mb-8 text-sm font-medium">
                <div className="flex justify-between items-center py-2 border-b border-border/50">
                  <span className="text-muted-foreground">Date</span>
                  <span className="text-foreground text-right font-bold">
                    {new Date(event.eventDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-border/50">
                  <span className="text-muted-foreground">Time</span>
                  <span className="text-foreground font-bold">
                    {new Date(event.eventDate).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-border/50">
                  <span className="text-muted-foreground">Seats left</span>
                  <span className="text-foreground font-bold">{event.availableSeats}</span>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="text-muted-foreground">Refund</span>
                  <span className={`font-bold ${event.isCancellable ? 'text-emerald-600' : 'text-orange-600'}`}>
                    {event.isCancellable ? 'Available' : 'Not available'}
                  </span>
                </div>
              </div>

              <Button
                className="w-full rounded-xl py-6 text-base font-bold shadow-soft"
                disabled={isDisabled}
                onClick={handleBookClick}
              >
                {bookingBtnLabel}
              </Button>

              {!token && (
                <p className="text-[13px] font-medium text-muted-foreground text-center mt-4">
                  You'll be asked to sign in first
                </p>
              )}
            </div>
          </div>

        </div>
      </div>

      {/* ── Sticky bottom bar (mobile) ── */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-background/80 backdrop-blur-xl border-t border-border/50 px-6 py-4 z-40 shadow-[0_-4px_20px_-10px_rgba(0,0,0,0.1)]">
        <div className="flex items-center justify-between max-w-4xl mx-auto">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Total Price</p>
            <p className="text-2xl font-extrabold text-foreground">₹{event.ticketPrice}</p>
          </div>
          <Button
            className="rounded-xl px-8 py-6 text-sm font-bold shadow-sm"
            disabled={isDisabled}
            onClick={handleBookClick}
          >
            {bookingBtnLabel}
          </Button>
        </div>
      </div>

      {/* ── Non-refundable warning modal ── */}
      {showWarningModal && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-card border border-border shadow-soft rounded-[1.5rem] w-full max-w-md p-8 flex flex-col gap-5 animate-in zoom-in-95 duration-200">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-orange-100 flex items-center justify-center text-orange-600 shrink-0">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-foreground tracking-tight mb-1">Non-Refundable Ticket</h2>
                <p className="text-sm font-medium text-muted-foreground leading-relaxed">
                  Bookings for <strong className="text-foreground">{event.eventName}</strong> cannot be cancelled or refunded once confirmed.
                </p>
              </div>
            </div>
            <div className="flex gap-3 mt-4">
              <Button variant="outline" className="flex-1 rounded-xl py-5 font-semibold" onClick={() => setShowWarningModal(false)}>
                Go Back
              </Button>
              <Button className="flex-1 rounded-xl py-5 font-semibold bg-orange-600 hover:bg-orange-700 text-white shadow-soft" onClick={() => {
                setShowWarningModal(false)
                setShowPaymentModal(true)
              }}>
                I Understand
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ── Payment modal ── */}
      {showPaymentModal && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-card border border-border shadow-soft rounded-[1.5rem] w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">

            {/* Header */}
            <div className="p-6 border-b border-border/50">
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="w-6 h-6 text-emerald-500" />
                  <h2 className="text-xl font-bold text-foreground tracking-tight">Secure Checkout</h2>
                </div>
                <button
                  onClick={() => setShowPaymentModal(false)}
                  className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted/80 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Order summary */}
            <div className="px-6 py-5 bg-muted/20 border-b border-border/50 flex justify-between items-center">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-1">Booking for</p>
                <p className="text-sm font-bold text-foreground line-clamp-1">{event.eventName}</p>
              </div>
              <p className="text-3xl font-extrabold text-foreground tracking-tight">₹{event.ticketPrice}</p>
            </div>

            {/* ── 3. FORM REPLACED WITH ACTUAL PAYPAL BUTTON ── */}
            <div className="p-6">
              <PaymentButton eventId={Number(id)}
                onSuccess={() => {
                  setShowPaymentModal(false);
                  navigate('/my-bookings');
                }}
              />
              <div className="flex items-center justify-center gap-2 text-xs font-medium text-muted-foreground pt-4">
                <Lock className="w-3.5 h-3.5" />
                Processed securely by PayPal
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  )
}

export default EventDetailPage