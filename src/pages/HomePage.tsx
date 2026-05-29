import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { getAllEvents } from '@/api/eventApi'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { useAuthStore } from '@/store/authStore'
import type { Event } from '@/types'
import { NoEventsIllustration } from '@/components/EmptyState'
import { MapPin, Calendar, Ticket, Search, X, AlertCircle } from 'lucide-react'

function SkeletonCard() {
  return (
    <div className="bg-card border border-border rounded-[1.25rem] overflow-hidden flex flex-col animate-pulse shadow-sm">
      <div className="h-48 bg-muted/60" />
      <div className="p-5 flex flex-col gap-3">
        <div className="h-5 bg-muted rounded-md w-3/4" />
        <div className="h-4 bg-muted rounded-md w-full" />
        <div className="h-4 bg-muted rounded-md w-5/6" />
        <div className="mt-3 flex flex-col gap-2.5">
          <div className="h-4 bg-muted rounded-md w-1/2" />
          <div className="h-4 bg-muted rounded-md w-2/5" />
        </div>
        <div className="flex justify-between items-center pt-4 mt-2 border-t border-border">
          <div className="h-6 bg-muted rounded-md w-16" />
          <div className="h-10 bg-muted rounded-xl w-28" />
        </div>
      </div>
    </div>
  )
}

function EventCard({ event }: { event: Event }) {
  const navigate = useNavigate()
  const isExpired = new Date(event.eventDate) < new Date()
  const isSoldOut = event.availableSeats === 0

  const statusBadge = isExpired
    ? { label: 'Ended', cls: 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400 border-zinc-200' }
    : isSoldOut
    ? { label: 'Sold Out', cls: 'bg-red-50 text-red-600 dark:bg-red-900/30 dark:text-red-400 border-red-100' }
    : { label: 'Upcoming', cls: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 border-emerald-100' }

  const seatsPercent = Math.round((event.availableSeats / event.totalSeats) * 100)
  const seatsColor =
    seatsPercent > 50 ? 'bg-emerald-500' :
    seatsPercent > 20 ? 'bg-amber-500' : 'bg-red-500'

  return (
    <div
      className="group bg-card border border-border rounded-[1.25rem] overflow-hidden flex flex-col
                 hover:-translate-y-1 hover:border-primary/30 hover:shadow-soft
                 transition-all duration-300 cursor-pointer"
      onClick={() => navigate(`/events/${event.eventId}`)}
    >
      {/* Image */}
      <div className="h-48 w-full overflow-hidden relative bg-muted/30">
        {event.imageUrl ? (
          <img
            src={event.imageUrl}
            alt={event.eventName}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/5 to-primary/10">
            <Ticket className="w-12 h-12 text-primary/20" />
          </div>
        )}

        {/* Status badge overlaid on image */}
        <span className={`absolute top-4 left-4 text-[11px] font-bold uppercase tracking-wider px-3 py-1.5 rounded-full border shadow-sm backdrop-blur-md ${statusBadge.cls}`}>
          {statusBadge.label}
        </span>
      </div>

      {/* Content */}
      <div className="p-6 flex flex-col flex-1">
        <h2 className="font-bold text-foreground text-lg leading-snug line-clamp-1 mb-1.5 group-hover:text-primary transition-colors">
          {event.eventName}
        </h2>
        <p className="text-sm text-muted-foreground line-clamp-2 mb-5 leading-relaxed">
          {event.description}
        </p>

        {/* Meta */}
        <div className="mt-auto space-y-2.5 text-sm text-muted-foreground mb-5 font-medium">
          <div className="flex items-center gap-2.5">
            <MapPin className="w-4 h-4 text-primary/70" />
            <span className="line-clamp-1">{event.location}</span>
          </div>
          <div className="flex items-center gap-2.5">
            <Calendar className="w-4 h-4 text-primary/70" />
            <span>{new Date(event.eventDate).toLocaleDateString('en-IN', {
              weekday: 'short', day: 'numeric', month: 'short', year: 'numeric'
            })}</span>
          </div>
        </div>

        {/* Seats progress bar */}
        {!isExpired && (
          <div className="mb-5">
            <div className="flex justify-between text-[13px] font-medium text-muted-foreground mb-2">
              <span>{event.availableSeats} seats left</span>
              <span>{event.totalSeats} total</span>
            </div>
            <div className="h-1.5 bg-muted rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-1000 ease-out ${seatsColor}`}
                style={{ width: `${seatsPercent}%` }}
              />
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between pt-4 border-t border-border">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground block mb-0.5">Price</span>
            <span className="text-xl font-bold text-foreground">₹{event.ticketPrice}</span>
          </div>
          <Button
            size="sm"
            disabled={isExpired || isSoldOut}
            onClick={(e) => {
              e.stopPropagation()
              navigate(`/events/${event.eventId}`)
            }}
            className="rounded-xl font-semibold shadow-sm px-5"
          >
            {isExpired ? 'Ended' : isSoldOut ? 'Sold Out' : 'Book Now'}
          </Button>
        </div>
      </div>
    </div>
  )
}

function HomePage() {
  const [search, setSearch] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [page, setPage] = useState(0)
  const navigate = useNavigate()
  const { token } = useAuthStore()

  const { data, isLoading, isError } = useQuery({
    queryKey: ['events', searchQuery, page],
    queryFn: () => getAllEvents(searchQuery || undefined, page, 6),
  })

  const totalPages = data?.page?.totalPages ?? data?.totalPages ?? 0;
  const totalElements = data?.page?.totalElements ?? data?.totalElements ?? 0;
  const currentPage = data?.page?.number ?? data?.number ?? 0;
  const isFirst = currentPage === 0;
  const isLast = currentPage >= totalPages - 1;

  const handleSearch = () => {
    setPage(0)
    setSearchQuery(search)
  }

  const clearSearch = () => {
    setSearch('')
    setSearchQuery('')
    setPage(0)
  }

  return (
    <div className="min-h-screen bg-background">

      {/* ── Hero ── */}
      <div className="relative border-b border-border bg-gradient-to-b from-primary/5 via-primary/5 to-background overflow-hidden">
        {/* Abstract background decorative blobs (optional, adds modern feel) */}
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl -translate-y-1/2 pointer-events-none" />
        
        <div className="max-w-5xl mx-auto px-6 py-20 sm:py-28 relative z-10">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2.5 bg-background border border-border/50 text-foreground text-xs font-bold uppercase tracking-wider px-4 py-2 rounded-full mb-8 shadow-sm">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
              </span>
              Live events near you
            </div>
            
            <h1 className="text-5xl sm:text-6xl font-extrabold text-foreground leading-[1.1] mb-6 tracking-tight">
              Discover & Book<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-600">
                Unforgettable Events
              </span>
            </h1>
            <p className="text-muted-foreground text-lg sm:text-xl mb-10 leading-relaxed max-w-xl font-medium">
              From tech summits to cultural festivals — find events that matter to you and secure your spot in seconds.
            </p>

            {/* Floating Search bar */}
            <div className="flex gap-2 p-2 bg-background border border-border/60 rounded-2xl shadow-soft max-w-xl backdrop-blur-xl">
              <div className="flex-1 flex items-center pl-4">
                <Search className="w-5 h-5 text-muted-foreground shrink-0" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                  placeholder="Search by event name or location..."
                  className="w-full px-4 py-2 bg-transparent text-sm font-medium text-foreground placeholder:text-muted-foreground focus:outline-none"
                />
              </div>
              {search && (
                <button
                  onClick={clearSearch}
                  className="text-muted-foreground hover:text-foreground p-2 transition-colors flex items-center justify-center shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
              <Button onClick={handleSearch} className="rounded-xl px-7 font-semibold shadow-sm">
                Search
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* ── Content ── */}
      <div className="max-w-5xl mx-auto px-6 py-16">

        {/* Section header */}
        <div className="flex items-end justify-between mb-10">
          <div>
            <h2 className="text-2xl font-bold text-foreground tracking-tight">
              {searchQuery ? `Results for "${searchQuery}"` : 'Upcoming Events'}
            </h2>
            {data && (
              <p className="text-sm font-medium text-muted-foreground mt-1.5">
                {totalElements} event{totalElements !== 1 ? 's' : ''} found
              </p>
            )}
          </div>
          {searchQuery && (
            <button
              onClick={clearSearch}
              className="text-sm font-semibold text-primary hover:text-primary/80 transition-colors"
            >
              Clear search
            </button>
          )}
        </div>

        {/* Loading skeletons */}
        {isLoading && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3, 4, 5, 6].map((i) => <SkeletonCard key={i} />)}
          </div>
        )}

        {/* Error state */}
        {isError && (
          <div className="flex flex-col items-center justify-center py-24 gap-4 text-center bg-muted/20 rounded-3xl border border-border/50">
            <div className="w-16 h-16 rounded-2xl bg-destructive/10 flex items-center justify-center text-destructive mb-2">
              <AlertCircle className="w-8 h-8" />
            </div>
            <p className="text-foreground font-bold text-lg">Failed to load events</p>
            <p className="text-muted-foreground text-sm font-medium">Make sure your backend is running</p>
          </div>
        )}

        {/* Empty state */}
        {data && data.content.length === 0 && (
          <div className="flex flex-col items-center justify-center py-24 gap-4 text-center bg-muted/20 rounded-3xl border border-border/50">
            <NoEventsIllustration />
            <p className="text-foreground font-bold text-lg mt-4">No events found</p>
            <p className="text-muted-foreground text-sm font-medium max-w-sm">
              {searchQuery ? `We couldn't find any events matching "${searchQuery}".` : 'Check back later for upcoming events.'}
            </p>
            {searchQuery && (
              <Button variant="outline" onClick={clearSearch} className="mt-4 rounded-xl font-semibold">
                Clear search
              </Button>
            )}
          </div>
        )}

        {/* Event grid */}
        {data && data.content.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {data.content.map((event: Event) => (
              <EventCard key={event.eventId} event={event} />
            ))}
          </div>
        )}

        {/* Pagination */}
        {data && totalPages > 1 && (
          <div className="flex items-center justify-center gap-2 mt-16">
            <Button
              variant="outline"
              size="sm"
              disabled={isFirst}
              onClick={() => setPage((p) => p - 1)}
              className="rounded-xl font-semibold"
            >
              ← Previous
            </Button>

            <div className="flex items-center gap-1.5 px-2">
              {Array.from({ length: totalPages }, (_, i) => (
                <button
                  key={i}
                  onClick={() => setPage(i)}
                  className={`w-9 h-9 rounded-xl text-sm font-bold transition-all ${
                    i === currentPage
                      ? 'bg-primary text-primary-foreground shadow-sm scale-105'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                  }`}
                >
                  {i + 1}
                </button>
              ))}
            </div>

            <Button
              variant="outline"
              size="sm"
              disabled={isLast}
              onClick={() => setPage((p) => p + 1)}
              className="rounded-xl font-semibold"
            >
              Next →
            </Button>
          </div>
        )}

        {/* CTA for guests */}
        {!token && data && data.content.length > 0 && (
          <div className="mt-20 bg-gradient-to-br from-primary/5 to-blue-600/5 border border-primary/10 rounded-[2rem] p-10 text-center relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
            
            <h3 className="text-2xl font-bold text-foreground mb-3 tracking-tight">Ready to book your next event?</h3>
            <p className="text-muted-foreground text-base mb-8 font-medium max-w-md mx-auto">
              Create a free account to secure your tickets and manage all your bookings in one place.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center items-center relative z-10">
              <Button onClick={() => navigate('/register')} className="rounded-xl px-8 py-6 text-base font-bold shadow-soft w-full sm:w-auto">
                Get Started Free
              </Button>
              <Button variant="outline" onClick={() => navigate('/login')} className="rounded-xl px-8 py-6 text-base font-bold w-full sm:w-auto bg-background/50 backdrop-blur-sm hover:bg-background">
                Sign In
              </Button>
            </div>
          </div>
        )}

      </div>
    </div>
  )
}

export default HomePage