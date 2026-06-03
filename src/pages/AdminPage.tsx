import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { getAllEvents, createEvent, deleteEvent, updateEvent} from '@/api/eventApi'
import { useAuthStore } from '@/store/authStore'
import { useNavigate } from 'react-router-dom'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { eventSchema, type EventFormData } from '@/schemas/bookingSchema'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'
import type { Event } from '@/types'
import { getAttendeesForEvent } from '@/api/bookingApi'
import type { Booking } from '@/types'
import { API_BASE } from '@/api/axiosInstance'
import { Scanner } from '@yudiel/react-qr-scanner'
import { 
  Ticket, 
  CheckCircle2,
  BarChart3, 
  IndianRupee, 
  Users, 
  Edit2, 
  Trash2, 
  ShieldAlert, 
  Plus, 
  X, 
  Image as ImageIcon,
  MapPin,
  Calendar,
  CreditCard,
  AlertTriangle,
  Download,
  QrCode
} from 'lucide-react'

const inputClass =
  'px-4 py-3 rounded-xl border border-input bg-background text-sm font-medium text-foreground ' +
  'placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 w-full transition-all shadow-sm'

function StatCard({ label, value, icon: Icon, sub }: { label: string; value: string | number; icon: any; sub?: string }) {
  return (
    <div className="bg-card border border-border rounded-[1.25rem] p-6 shadow-sm hover:shadow-soft transition-shadow group">
      <div className="flex items-center justify-between mb-4">
        <span className="text-[13px] text-muted-foreground font-bold uppercase tracking-wider">{label}</span>
        <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
          <Icon className="w-5 h-5" />
        </div>
      </div>
      <p className="text-3xl font-extrabold text-foreground tracking-tight">{value}</p>
      {sub && <p className="text-xs font-medium text-muted-foreground mt-2">{sub}</p>}
    </div>
  )
}

function Field({ label, error, children, span2 }: { label: string; error?: string; children: React.ReactNode; span2?: boolean }) {
  return (
    <div className={`flex flex-col gap-2 ${span2 ? 'sm:col-span-2' : ''}`}>
      <label className="text-[13px] font-bold text-foreground">{label}</label>
      {children}
      {error && <p className="text-destructive text-xs font-semibold">{error}</p>}
    </div>
  )
}

function AdminPage() {
  const { role, token } = useAuthStore()
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const [editingEvent, setEditingEvent] = useState<Event | null>(null)
  const [viewingAttendeesEventId, setViewingAttendeesEventId] = useState<number | null>(null)
  
  const [eventToDelete, setEventToDelete] = useState<number | null>(null)
  
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [activeTab, setActiveTab] = useState<'create' | 'events' | 'scan'>('events')
  const [scanError, setScanError] = useState<string | null>(null)

  const handleScan = (detectedCodes: any[]) => {
  if (detectedCodes && detectedCodes.length > 0) {
    const scannedText = detectedCodes[0].rawValue
    try {
      if (scannedText.includes('/verify/')) {
        const parts = scannedText.split('/verify/')
        navigate(`/verify/${parts[1]}`) // Push to the verify result page
      } else {
        setScanError('Invalid QR Code.')
      }
    } catch (err) {
      setScanError('Failed to read QR code.')
    }
  }
}

  const isAdmin = role === 'ROLE_ADMIN' || role === 'ROLE_ORGANIZER'

  const { data, isLoading } = useQuery({
    queryKey: ['events'],
    queryFn: () => getAllEvents(undefined, 0, 100),
    enabled: isAdmin,
  })

  const { data: attendees, isLoading: isLoadingAttendees } = useQuery({
    queryKey: ['attendees', viewingAttendeesEventId],
    queryFn: () => getAttendeesForEvent(viewingAttendeesEventId!),
    enabled: !!viewingAttendeesEventId && isAdmin,
  })

  const { register, handleSubmit, reset, setValue, control, formState: { errors } } = useForm<EventFormData>({
    resolver: zodResolver(eventSchema),
    defaultValues: { isCancellable: true },
  })

  const currentImageUrl = useWatch({ control, name: 'imageUrl' })

  const createMutation = useMutation({
  mutationFn: (data: EventFormData) => createEvent({
    ...data, eventId: 0, organizerName: '', availableSeats: data.totalSeats,
  } as Event, imageFile ?? undefined),
  onSuccess: () => {
    toast.success('Event created!')
    queryClient.invalidateQueries({ queryKey: ['events'] })
    reset()
    setImageFile(null)
    setActiveTab('events')
  },
  onError: () => toast.error('Failed to create event.'),
  })

  const updateMutation = useMutation({
  mutationFn: (data: EventFormData) => updateEvent(editingEvent!.eventId, {
    ...data, eventId: editingEvent!.eventId, organizerName: editingEvent!.organizerName,
  } as Event, imageFile ?? undefined),
  onSuccess: () => {
    toast.success('Event updated!')
    queryClient.invalidateQueries({ queryKey: ['events'] })
    setEditingEvent(null)
    reset()
    setImageFile(null)
    setActiveTab('events')
  },
  onError: () => toast.error('Failed to update event.'),
  })

  const deleteMutation = useMutation({
    mutationFn: (id: number) => deleteEvent(id),
    onSuccess: () => {
      toast.success('Event deleted.')
      queryClient.invalidateQueries({ queryKey: ['events'] })
      setEventToDelete(null) // Close modal on success
    },
    onError: () => {
      toast.error('Failed to delete event.')
      setEventToDelete(null) // Close modal on error
    },
  })

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center bg-muted/20 p-12 rounded-3xl border border-border/50 max-w-md">
          <div className="w-20 h-20 rounded-2xl bg-destructive/10 flex items-center justify-center text-destructive mx-auto mb-6">
            <ShieldAlert className="w-10 h-10" />
          </div>
          <p className="text-destructive font-extrabold text-2xl tracking-tight">Access Denied</p>
          <p className="text-muted-foreground text-sm mt-2 font-medium">You don't have permission to view the admin dashboard.</p>
          <Button className="mt-8 rounded-xl font-bold px-8 py-6" onClick={() => navigate('/')}>Back to Home</Button>
        </div>
      </div>
    )
  }

  const handleEdit = (event: Event) => {
    setEditingEvent(event)
    setValue('eventName', event.eventName)
    setValue('description', event.description)
    setValue('location', event.location)
    setValue('eventDate', event.eventDate.slice(0, 16))
    setValue('totalSeats', event.totalSeats)
    setValue('availableSeats', event.availableSeats)
    setValue('ticketPrice', event.ticketPrice)
    setValue('isCancellable', event.isCancellable ?? true)
    if (event.imageUrl) setValue('imageUrl', event.imageUrl as string)
    setActiveTab('create')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleCancelEdit = () => {
    setEditingEvent(null)
    reset()
    setImageFile(null)
    setActiveTab('events')
  }

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
  const file = e.target.files?.[0]
  if (!file) return
  setImageFile(file)
  setValue('imageUrl', URL.createObjectURL(file)) // preview only
  toast.success('Image selected!')
}

  const handleDelete = (event: Event) => {
    setEventToDelete(event.eventId)
  }

  const handleExportCSV = async (eventId: number) => {
    try {
      toast.loading("Generating CSV...", { id: "csv-export" });
      
      const res = await fetch(`${API_BASE}/events/${eventId}/export-attendees`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (!res.ok) throw new Error("Failed to download CSV");

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `attendees_event_${eventId}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      
      toast.success("Download started!", { id: "csv-export" });
    } catch (err) {
      toast.error("Failed to export attendees.", { id: "csv-export" });
      console.error(err);
    }
  };

  const events = data?.content ?? []
  const totalEvents = events.length
  const totalSeats = events.reduce((s, e) => s + e.totalSeats, 0)
  const bookedSeats = events.reduce((s, e) => s + (e.totalSeats - e.availableSeats), 0)
  const totalRevenue = events.reduce((s, e) => s + (e.totalSeats - e.availableSeats) * e.ticketPrice, 0)

  const viewingEvent = events.find(e => e.eventId === viewingAttendeesEventId)

  return (
    <div className="min-h-screen bg-background pb-20">
      <div className="max-w-6xl mx-auto px-6 py-12">

        {/* ── Header ── */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <h1 className="text-4xl font-extrabold text-foreground tracking-tight">Admin Dashboard</h1>
            <p className="text-muted-foreground text-base mt-2 font-medium">Manage your events, view analytics, and track attendees.</p>
          </div>
          <Button 
            onClick={() => { setEditingEvent(null); reset(); setActiveTab('create') }} 
            className="rounded-xl font-bold py-6 px-6 shadow-sm shrink-0"
          >
            <Plus className="w-5 h-5 mr-2" />
            New Event
          </Button>
        </div>

        {/* ── Stats ── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          <StatCard label="Total Events" value={totalEvents} icon={Ticket} />
          <StatCard label="Tickets Sold" value={bookedSeats} icon={CreditCard} sub={`of ${totalSeats} total capacity`} />
          <StatCard
            label="Fill Rate"
            value={totalSeats > 0 ? `${Math.round((bookedSeats / totalSeats) * 100)}%` : '0%'}
            icon={BarChart3}
          />
          <StatCard
            label="Est. Revenue"
            value={`₹${totalRevenue.toLocaleString('en-IN')}`}
            icon={IndianRupee}
          />
        </div>

        {/* ── Tabs ── */}
        <div className="flex gap-2 p-1.5 bg-muted/50 rounded-2xl mb-8 w-fit border border-border/50 backdrop-blur-sm overflow-x-auto">
          {(['events', 'create', 'scan'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 whitespace-nowrap ${
                activeTab === tab
                  ? 'bg-background text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground hover:bg-muted'
              }`}
            >
              {tab === 'events' ? `All Events (${totalEvents})` 
                : tab === 'create' ? (editingEvent ? `Editing: ${editingEvent.eventName}` : 'Create New Event')
                : 'Scan Tickets'}
            </button>
          ))}
        </div>

        {/* ── Create / Edit form ── */}
        {activeTab === 'create' && (
          <div className="bg-card border border-border rounded-[1.5rem] shadow-sm p-8 lg:p-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center justify-between mb-8 border-b border-border/50 pb-6">
              <h2 className="text-2xl font-bold text-foreground tracking-tight">
                {editingEvent ? 'Edit Event Details' : 'Create New Event'}
              </h2>
              {editingEvent && (
                <button onClick={handleCancelEdit} className="text-sm font-semibold text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1.5 bg-muted/50 px-3 py-1.5 rounded-lg">
                  <X className="w-4 h-4" /> Cancel
                </button>
              )}
            </div>

            <form onSubmit={handleSubmit(data => editingEvent ? updateMutation.mutate(data) : createMutation.mutate(data))}
              className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-8">

              <Field label="Event Name" error={errors.eventName?.message}>
                <input {...register('eventName')} placeholder="Tech Summit 2026" className={inputClass} />
              </Field>

              <Field label="Location" error={errors.location?.message}>
                <div className="relative">
                  <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input {...register('location')} placeholder="Chennai, Tamil Nadu" className={`${inputClass} pl-11`} />
                </div>
              </Field>

              <Field label="Description" error={errors.description?.message} span2>
                <textarea {...register('description')} placeholder="Describe the event in detail..." rows={4} className={`${inputClass} resize-none`} />
              </Field>

              {/* Image upload */}
              <div className="sm:col-span-2 border-2 border-dashed border-border/60 rounded-2xl p-6 bg-muted/10 flex flex-col items-center justify-center gap-4 hover:bg-muted/30 transition-colors">
                <div className="w-full max-w-md mx-auto flex flex-col items-center gap-3">
                  {currentImageUrl ? (
                    <div className="relative w-full h-56 rounded-xl overflow-hidden border border-border shadow-sm group">
                      <img src={(currentImageUrl)} alt="Preview" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() =>{ setValue('imageUrl', ''); setImageFile(null) }}
                        className="absolute top-3 right-3 w-8 h-8 bg-black/50 hover:bg-black/70 backdrop-blur-md text-white rounded-full flex items-center justify-center transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center text-primary mb-2">
                      <ImageIcon className="w-8 h-8" />
                    </div>
                  )}
                  
                  {!currentImageUrl && (
                    <div className="text-center">
                      <p className="text-sm font-bold text-foreground mb-1">Upload Event Banner</p>
                      <p className="text-xs font-medium text-muted-foreground mb-4">High-res image recommended (16:9)</p>
                    </div>
                  )}

                  <div className="relative">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
                    />
                    <Button type="button" variant="outline" className="rounded-xl font-bold">
                      Choose Image
                    </Button>
                  </div>
                </div>
              </div>

              <Field label="Event Date & Time" error={errors.eventDate?.message}>
                <input {...register('eventDate')} type="datetime-local" className={inputClass} />
              </Field>

              <Field label="Ticket Price (₹)" error={errors.ticketPrice?.message}>
                <div className="relative">
                  <IndianRupee className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input {...register('ticketPrice', { valueAsNumber: true })} type="number" placeholder="499" className={`${inputClass} pl-11`} />
                </div>
              </Field>

              <Field label="Total Capacity" error={errors.totalSeats?.message}>
                <input {...register('totalSeats', { valueAsNumber: true })} type="number" placeholder="100" className={inputClass} />
              </Field>

              <Field label="Available Seats" error={errors.availableSeats?.message}>
                <input {...register('availableSeats', { valueAsNumber: true })} type="number" placeholder="100" className={inputClass} />
              </Field>

              <div className="sm:col-span-2 bg-muted/30 border border-border/50 rounded-xl p-4 flex items-start gap-3 mt-2">
                <input {...register('isCancellable')} type="checkbox" id="isCancellable"
                  className="mt-1 w-4 h-4 rounded border-input text-primary focus:ring-primary shadow-sm" />
                <div>
                  <label htmlFor="isCancellable" className="text-sm font-bold text-foreground cursor-pointer block">
                    Allow Cancellations & Refunds
                  </label>
                  <p className="text-xs text-muted-foreground mt-0.5 font-medium">If checked, attendees can cancel their booking and receive a refund.</p>
                </div>
              </div>

              <div className="sm:col-span-2 pt-6 border-t border-border/50 flex flex-col sm:flex-row gap-4">
                <Button type="submit" disabled={createMutation.isPending || updateMutation.isPending} className="flex-1 rounded-xl py-6 text-base font-bold shadow-soft">
                  {editingEvent
                    ? updateMutation.isPending ? 'Updating Event...' : 'Save Changes'
                    : createMutation.isPending ? 'Creating Event...' : 'Create Event'}
                </Button>
                {editingEvent && (
                  <Button type="button" variant="outline" onClick={handleCancelEdit} className="rounded-xl py-6 px-8 font-bold">
                    Cancel Editing
                  </Button>
                )}
              </div>

            </form>
          </div>
        )}

        {/* ── Events list ── */}
        {activeTab === 'events' && (
          <div className="animate-in fade-in duration-500">
            {isLoading && (
              <div className="space-y-4">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className="h-24 rounded-[1.25rem] bg-card border border-border shadow-sm animate-pulse" />
                ))}
              </div>
            )}

            {!isLoading && events.length === 0 && (
              <div className="flex flex-col items-center justify-center py-24 gap-4 text-center bg-card border border-border rounded-[1.5rem] shadow-sm">
                <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center text-primary mb-2">
                  <Ticket className="w-8 h-8" />
                </div>
                <p className="text-foreground font-bold text-xl tracking-tight">No events yet</p>
                <p className="text-muted-foreground text-sm font-medium">Create your first event to start selling tickets.</p>
                <Button onClick={() => setActiveTab('create')} className="mt-4 rounded-xl font-bold shadow-sm">Create Event</Button>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4">
              {events.map((event: Event) => {
                const booked = event.totalSeats - event.availableSeats
                const fillPct = Math.round((booked / event.totalSeats) * 100)
                const isExpired = new Date(event.eventDate) < new Date()

                return (
                  <div
                    key={event.eventId}
                    className={`bg-card rounded-[1.25rem] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6 transition-all shadow-sm ${
                      editingEvent?.eventId === event.eventId
                        ? 'border-2 border-primary ring-4 ring-primary/10'
                        : 'border border-border hover:shadow-soft hover:border-primary/30'
                    }`}
                  >
                    {/* Left: Info */}
                    <div className="flex items-center gap-5 flex-1 min-w-0">
                      {event.imageUrl ? (
                        <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden shrink-0 border border-border/50">
                          <img src={(event.imageUrl as string)} alt="thumb" className="w-full h-full object-cover" />
                        </div>
                      ) : (
                        <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl bg-primary/5 border border-primary/10 flex items-center justify-center text-primary/40 shrink-0">
                          <Ticket className="w-8 h-8" />
                        </div>
                      )}
                      
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2.5 flex-wrap mb-1">
                          <h3 className="font-bold text-lg text-foreground truncate tracking-tight">{event.eventName}</h3>
                          {isExpired && (
                            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-zinc-100 text-zinc-600 border border-zinc-200">
                              Ended
                            </span>
                          )}
                        </div>
                        
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] font-medium text-muted-foreground mb-3">
                          <span className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" />{event.location}</span>
                          <span className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5" />{new Date(event.eventDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                          <span className="flex items-center gap-1.5 font-bold text-foreground"><IndianRupee className="w-3.5 h-3.5 text-muted-foreground" />{event.ticketPrice}</span>
                        </div>

                        {/* Seats bar */}
                        <div className="flex items-center gap-3">
                          <div className="h-1.5 w-32 bg-muted rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all duration-1000 ${fillPct > 80 ? 'bg-red-500' : fillPct > 50 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                              style={{ width: `${fillPct}%` }}
                            />
                          </div>
                          <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                            {booked}/{event.totalSeats} Sold
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Right: Actions */}
                    <div className="flex flex-wrap sm:flex-nowrap gap-2.5 shrink-0 pt-4 sm:pt-0 border-t sm:border-t-0 border-border/50">
                      <Button variant="secondary" size="sm"
                        onClick={() => setViewingAttendeesEventId(event.eventId)}
                        className="rounded-lg text-[13px] font-bold shadow-sm">
                        <Users className="w-4 h-4 mr-1.5" /> Attendees
                      </Button>
                      <Button variant="outline" size="sm"
                        onClick={() => handleEdit(event)}
                        className="rounded-lg text-[13px] font-bold">
                        <Edit2 className="w-4 h-4 mr-1.5" /> Edit
                      </Button>
                      <Button variant="destructive" size="sm"
                        onClick={() => handleDelete(event)}
                        disabled={deleteMutation.isPending && eventToDelete === event.eventId}
                        className="rounded-lg text-[13px] font-bold bg-red-50 text-red-600 border border-red-200 hover:bg-red-100 hover:border-red-300">
                        <Trash2 className="w-4 h-4 mr-1.5" /> Delete
                      </Button>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}
      </div>

      {/* ── Scanner Interface ── */}
        {activeTab === 'scan' && (
          <div className="flex flex-col items-center animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="w-full max-w-md bg-card border border-border rounded-[1.5rem] shadow-sm p-8 text-center">
              
              <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center text-primary mx-auto mb-4">
                <QrCode className="w-8 h-8" />
              </div>
              <h2 className="text-2xl font-bold text-foreground tracking-tight mb-1">Scan Attendee Ticket</h2>
              <p className="text-sm font-medium text-muted-foreground mb-8">
                Point your camera at the QR code to verify entry.
              </p>

              <div className="rounded-2xl overflow-hidden border-2 border-primary/20 aspect-square relative bg-black shadow-inner">
                <Scanner
                  onScan={handleScan}
                  onError={(err) => console.error(err)}
                  constraints={{ facingMode: 'environment' }}
                />
              </div>

              {scanError && (
                <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-xl flex items-start gap-3 text-red-700 text-left animate-in fade-in zoom-in-95">
                  <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-bold">Scan Failed</p>
                    <p className="text-sm font-medium opacity-90">{scanError}</p>
                  </div>
                </div>
              )}

              {scanError && (
                <Button 
                  variant="outline" 
                  className="w-full mt-4 rounded-xl py-6 font-bold" 
                  onClick={() => setScanError(null)}
                >
                  Clear Error & Scan Again
                </Button>
              )}
              
            </div>
          </div>
        )}

      {/* ── Attendees Modal ── */}
      {viewingAttendeesEventId && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-card border border-border shadow-soft rounded-[1.5rem] w-full max-w-3xl max-h-[85vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-200">

            <div className="flex items-center justify-between p-6 sm:px-8 border-b border-border/50 bg-muted/20">
              <div>
                <h2 className="text-xl font-extrabold text-foreground tracking-tight flex items-center gap-2">
                  <Users className="w-5 h-5 text-primary" /> Event Attendees
                </h2>
                {viewingEvent && (
                  <p className="text-sm font-medium text-muted-foreground mt-1">
                    {viewingEvent.eventName}
                  </p>
                )}
              </div>
              <button
                onClick={() => setViewingAttendeesEventId(null)}
                className="w-8 h-8 rounded-full bg-background border border-border shadow-sm hover:bg-muted flex items-center justify-center text-muted-foreground transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="overflow-y-auto">
              {isLoadingAttendees ? (
                <div className="p-6 space-y-3">
                  {[1, 2, 3, 4].map(i => <div key={i} className="h-16 bg-muted/50 rounded-xl animate-pulse" />)}
                </div>
              ) : attendees && attendees.length > 0 ? (
                <div className="p-6 sm:px-8">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground mb-4">
                    {attendees.length} Total Registration{attendees.length !== 1 ? 's' : ''}
                  </p>
                  <div className="w-full border border-border/60 rounded-xl overflow-hidden bg-card shadow-sm">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-muted/40 border-b border-border/60">
                        <tr>
                          <th className="px-5 py-3.5 text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Attendee Name</th>
                          <th className="px-5 py-3.5 text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Email Address</th>
                          <th className="px-5 py-3.5 text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Booking Status</th>
                          <th className="px-5 py-3.5 text-[11px] font-bold text-muted-foreground uppercase tracking-wider">Check-in</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border/40">
                        {attendees.map((attendee: Booking) => (
                          <tr key={attendee.bookingId} className="hover:bg-muted/20 transition-colors">
                            <td className="px-5 py-4 font-bold text-foreground">
                              {attendee.username || `User #${attendee.userId}`}
                            </td>
                            <td className="px-5 py-4 font-medium text-muted-foreground">
                              {attendee.email || '—'}
                            </td>
                            <td className="px-5 py-4">
                              <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-[11px] font-bold uppercase tracking-wider border ${
                                attendee.status === 'CONFIRMED'
                                  ? 'bg-emerald-50 text-emerald-700 border-emerald-100'
                                  : 'bg-red-50 text-red-700 border-red-100'
                              }`}>
                                {attendee.status}
                              </span>
                            </td>
                            <td className="px-5 py-4">
                              {attendee.checkedIn ? (
                                <span className="text-emerald-600 font-bold flex items-center gap-1">
                                  <CheckCircle2 className="w-4 h-4" /> Arrived
                                </span>
                              ) : (
                                <span className="text-muted-foreground font-medium">
                                  Not Yet Arrived
                                </span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-20 px-6 gap-3 text-center">
                  <div className="w-16 h-16 rounded-2xl bg-muted/50 flex items-center justify-center text-muted-foreground mb-2">
                    <Users className="w-8 h-8" />
                  </div>
                  <p className="text-foreground font-bold text-lg">No attendees yet</p>
                  <p className="text-muted-foreground text-sm font-medium">No one has booked tickets for this event so far.</p>
                </div>
              )}
            </div>
            
            {/* Footer */}
            {attendees && attendees.length > 0 && (
              <div className="p-4 sm:px-8 border-t border-border/50 bg-muted/10 flex justify-end gap-3">
                
                {/* ── NEW EXPORT BUTTON ── */}
                <Button 
                  onClick={() => handleExportCSV(viewingAttendeesEventId!)}
                  className="rounded-xl font-bold shadow-sm flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white"
                >
                  <Download className="w-4 h-4" /> 
                  Export CSV
                </Button>

                <Button variant="outline" className="rounded-xl font-bold shadow-sm" onClick={() => setViewingAttendeesEventId(null)}>
                  Close
                </Button>
              </div>
            )}

          </div>
        </div>
      )}

      {/* ── Premium Custom Delete Event Modal ── */}
      {eventToDelete !== null && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-card border border-border shadow-soft rounded-[1.5rem] w-full max-w-md p-8 flex flex-col gap-5 animate-in zoom-in-95 duration-200">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-red-100 flex items-center justify-center text-red-600 shrink-0 border border-red-200">
                <AlertTriangle className="w-6 h-6" /> 
              </div>
              <div>
                <h2 className="text-xl font-bold text-foreground tracking-tight mb-1">Delete Event?</h2>
                <p className="text-sm font-medium text-muted-foreground leading-relaxed">
                  Are you sure you want to permanently delete this event? This action cannot be undone and will remove it from the public feed.
                </p>
              </div>
            </div>
            <div className="flex gap-3 mt-4">
              <Button 
                variant="outline" 
                className="flex-1 rounded-xl py-5 font-semibold shadow-sm" 
                onClick={() => setEventToDelete(null)}
                disabled={deleteMutation.isPending}
              >
                Cancel
              </Button>
              <Button 
                className="flex-1 rounded-xl py-5 font-semibold bg-red-600 hover:bg-red-700 text-white shadow-soft" 
                onClick={() => deleteMutation.mutate(eventToDelete)}
                disabled={deleteMutation.isPending}
              >
                {deleteMutation.isPending ? 'Deleting...' : 'Yes, Delete'}
              </Button>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}

export default AdminPage