// Domain types - データソース非依存の共通型定義

export type Rank = 'Bronze' | 'Silver' | 'Gold' | 'Platinum'
export type StoryStatus = 'Draft' | 'Published' | 'Archived'
export type NotificationType = 'StoryQuestion' | 'StoryAnswer'
export type PartnerType = 'RVPark' | 'CampGround' | 'ServiceStation' | 'Shop' | 'Other'
export type ReviewTargetType = 'Vehicle' | 'RentalVehicle' | 'Partner'
export type RentalStatus = 'Available' | 'OnRent' | 'Returned' | 'Maintenance'
export type ReservationStatus = 'Pending' | 'Confirmed' | 'Cancelled' | 'Completed'

// User domain model
export interface User {
    id: string
    email: string
    passwordHash: string
    firstName: string
    lastName: string
    phoneNumber: string | null
    dateOfBirth: Date | null
    postalCode: string | null
    prefecture: string | null
    city: string | null
    address: string | null
    building: string | null
    rank: Rank
    createdAt: Date
    updatedAt: Date
}

// Session domain model
export interface Session {
    id: string
    userId: string
    createdAt: Date
    expiresAt: Date
}

// Story domain model
export interface Story {
    id: string
    title: string
    content: string
    excerpt: string
    coverImage: string | null
    location: string | null
    tags: string[]
    status: StoryStatus
    likes: number
    views: number
    publishedAt: Date | null
    createdAt: Date
    updatedAt: Date
    authorId: string
}

// StoryLike domain model
export interface StoryLike {
    storyId: string
    userId: string
    createdAt: Date
}

// StoryQuestion domain model
export interface StoryQuestion {
    id: string
    content: string
    createdAt: Date
    updatedAt: Date
    storyId: string
    authorId: string
}

// StoryAnswer domain model
export interface StoryAnswer {
    id: string
    content: string
    createdAt: Date
    updatedAt: Date
    questionId: string
    authorId: string
}

// Notification domain model
export interface Notification {
    id: string
    type: NotificationType
    message: string
    readAt: Date | null
    createdAt: Date
    userId: string
    storyId: string | null
    questionId: string | null
    answerId: string | null
}

// Partner domain model
export interface Partner {
    id: string
    name: string
    type: PartnerType
    description: string
    address: string
    location: {
        lat: number
        lng: number
    }
    contact: {
        phone?: string
        email?: string
        website?: string
    }
    images: string[]
    facilities: string[]
    pricing: Record<string, unknown>
    rating: number
    reviewCount: number
    openingHours: Record<string, unknown> | null
    createdAt: Date
    updatedAt: Date
}

// PartnerFavorite domain model
export interface PartnerFavorite {
    partnerId: string
    userId: string
    createdAt: Date
}

// Review domain model
export interface Review {
    id: string
    targetType: ReviewTargetType
    targetId: string
    rating: number
    title: string
    content: string
    pros: string[]
    cons: string[]
    images: string[]
    helpful: number
    createdAt: Date
    updatedAt: Date
    authorId: string
}

// ReviewHelpful domain model
export interface ReviewHelpful {
    reviewId: string
    userId: string
    createdAt: Date
}

// RentalVehicle domain model
export interface RentalVehicle {
    id: string
    vehicle: Record<string, unknown>
    location: string
    pricePerDay: number
    availableDates: string[]
    unavailableDates: string[]
    maintenanceDates: string[] | null
    status: RentalStatus
    options: Record<string, unknown>
    createdAt: Date
    updatedAt: Date
}

// Reservation domain model
export interface Reservation {
    id: string
    userId: string
    rentalVehicleId: string
    startDate: Date
    endDate: Date
    days: number
    status: ReservationStatus
    subtotal: number
    tax: number
    total: number
    options: unknown
    paymentMethod: string | null
    paymentStatus: string | null
    createdAt: Date
    updatedAt: Date
}

// Activity domain model
export interface Activity {
    id: string
    name: string
    description: string
    price: number
    priceType: string
    duration: string
    location: string
    provider: string
    startDate: Date | null
    endDate: Date | null
    minParticipants: number | null
    maxParticipants: number | null
    images: string[]
    tags: string[]
    included: string[]
    requirements: string[] | null
    status: string
    createdAt: Date
    updatedAt: Date
}

// Input types for create operations
export interface CreateUserInput {
    email: string
    passwordHash: string
    firstName: string
    lastName: string
    phoneNumber?: string | null
    dateOfBirth?: Date | null
    postalCode?: string | null
    prefecture?: string | null
    city?: string | null
    address?: string | null
    building?: string | null
}

export interface CreateSessionInput {
    userId: string
    expiresAt: Date
}

export interface CreateStoryInput {
    title: string
    content: string
    excerpt?: string
    coverImage?: string | null
    location?: string | null
    tags?: string[]
    status?: StoryStatus
    authorId: string
}

export interface UpdateStoryInput {
    title?: string
    content?: string
    excerpt?: string
    coverImage?: string | null
    location?: string | null
    tags?: string[]
    status?: StoryStatus
}

export interface CreateReservationInput {
    userId: string
    rentalVehicleId: string
    startDate: Date
    endDate: Date
    days: number
    subtotal: number
    tax: number
    total: number
    options?: unknown
    paymentMethod?: string | null
    status?: ReservationStatus
}

export interface UpdateReservationInput {
    status?: ReservationStatus
    paymentStatus?: string
    stripePaymentIntentId?: string
    paidAt?: Date
}

export interface CreateReviewInput {
    targetType: ReviewTargetType
    targetId: string
    rating: number
    title: string
    content: string
    pros: string[]
    cons: string[]
    images: string[]
    authorId: string
}

// Filter types
export interface StoryFilter {
    status?: StoryStatus
    authorId?: string
}
