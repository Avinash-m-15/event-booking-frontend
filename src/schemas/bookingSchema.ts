import { z } from 'zod'

export const bookingSchema = z.object({
  eventId: z.number(),
})

export type BookingFormData = z.infer<typeof bookingSchema>

export const eventSchema = z.object({
  eventName: z.string().min(3, 'Event name must be at least 3 characters'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  location: z.string().min(2, 'Location is required'),
  eventDate: z.string().min(1, 'Event date is required'),
  totalSeats: z.number().min(1, 'At least 1 seat required'),
  availableSeats: z.number().min(0, 'Cannot be negative'),
  ticketPrice: z.number().min(0, 'Price cannot be negative'),
  isCancellable: z.boolean(),
  imageUrl: z.string().optional(),
})

export type EventFormData = z.infer<typeof eventSchema>