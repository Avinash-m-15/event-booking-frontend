// src/api/bookingApi.ts
import { api } from '@/api/axiosInstance'
import type { Booking, BookingRequest } from '@/types'

export const createBooking = async (data: BookingRequest): Promise<Booking> => {
  const response = await api.post<Booking>('/bookings', data)
  return response.data
}

export const getBookingById = async (id: number): Promise<Booking> => {
  const response = await api.get<Booking>(`/bookings/${id}`)
  return response.data
}

export const getMyBookings = async (): Promise<Booking[]> => {
  const response = await api.get<Booking[]>('/bookings/my-bookings')
  return response.data
}

// Added this function
export const cancelBooking = async (id: number): Promise<void> => {
  await api.put(`/bookings/${id}/cancel`)
}

export const getAttendeesForEvent = async (eventId: number): Promise<Booking[]> => {
  const response = await api.get<Booking[]>(`/bookings/event/${eventId}`)
  return response.data
}

export const verifyBooking = async (id: number): Promise<Booking> => {
  const response = await api.get<Booking>(`/bookings/verify/${id}`)
  return response.data
}