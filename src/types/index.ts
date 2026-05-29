// src/types/index.ts
export interface User {
  id: number
  username: string
  email: string
}

export interface Event {
  eventId: number
  eventName: string
  description: string
  location: string
  eventDate: string
  totalSeats: number
  availableSeats: number
  ticketPrice: number
  organizerName: string
  isCancellable: boolean 
  imageUrl: string
}

export interface Booking {
  bookingId: number
  userId: number
  username: String
  email: string
  eventId: number
  eventName: string
  eventDate: string
  location: string
  ticketPrice: number
  status: string
  bookingDate: string
  isCancellable: boolean 
}

export interface AuthResponse {
  token: string
}

export interface UserRequest {
  username: string
  email: string
  password: string
}

export interface BookingRequest {
  eventId: number
}

export interface JwtPayload {
  sub: string
  role: string
  iat: number
  exp: number
}

export interface PageResponse<T> {
  content: T[]
  
  // Legacy fields (make them optional)
  totalPages?: number
  totalElements?: number
  number?: number
  first?: boolean
  last?: boolean
  
  // New Spring Boot PagedModel fields
  page?: {
    size: number
    totalElements: number
    totalPages: number
    number: number
  }
}