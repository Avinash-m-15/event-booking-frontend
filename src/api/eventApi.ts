import { api } from '@/api/axiosInstance'
import type { Event, PageResponse } from '@/types'

export const getAllEvents = async (search?: string, page: number = 0, size: number = 6): Promise<PageResponse<Event>> => {
  const response = await api.get<PageResponse<Event>>('/events', {
    params: { search: search || undefined, page, size }
  })
  return response.data
}

export const getEventById = async (id: number): Promise<Event> => {
  const response = await api.get<Event>(`/events/${id}`)
  return response.data
}

export const createEvent = async (data: Event, image?: File): Promise<Event> => {
  const formData = new FormData()
  formData.append('event', new Blob([JSON.stringify(data)], { type: 'application/json' }))
  if (image) formData.append('image', image)
  const response = await api.post<Event>('/events', formData)
  return response.data
}

export const deleteEvent = async (id: number): Promise<void> => {
  await api.delete(`/events/${id}`)
}

export const updateEvent = async (id: number, data: Partial<Event>, image?: File): Promise<Event> => {
  const formData = new FormData()
  formData.append('event', new Blob([JSON.stringify(data)], { type: 'application/json' }))
  if (image) formData.append('image', image)
  const response = await api.put<Event>(`/events/${id}`, formData)
  return response.data
}