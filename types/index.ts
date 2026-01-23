// Core Entities

// 予約ステップの定義
export type BookingStep = 'vehicle' | 'gear' | 'activity' | 'confirm'

export interface Vehicle {
    id: string
    name: string
    type: 'VanCon' | 'CabCon' | 'BusCon' | 'Trailer' | 'KeiVan' | 'Other'
    manufacturer: string
    year: number
    price: number
    description: string
    specs: {
        length: number // cm
        width: number // cm
        height: number // cm
        weight: number // kg
        capacity: number // 乗車定員
        sleepCapacity: number // 就寝定員
    }
    features: string[]
    images: string[]
    status: 'Available' | 'Sold' | 'Reserved'
    createdAt: string
    updatedAt: string
}

export interface RentalVehicle {
    id: string
    vehicleId: string
    vehicle: Vehicle
    location: string
    pricePerDay: number
    availableDates: string[] // ISO date strings
    unavailableDates: string[] // ISO date strings
    maintenanceDates?: string[] // ISO date strings
    status: 'Available' | 'OnRent' | 'Returned' | 'Maintenance'
    options: RentalOption[]
}

export interface RentalOption {
    id: string
    name: string
    description: string
    price: number
    type: 'PerDay' | 'OneTime'
    category: 'Vehicle' | 'Gear' | 'Activity'
    startDate?: string // Activity開催開始日 (YYYY-MM-DD)
    endDate?: string // Activity開催終了日 (YYYY-MM-DD)
    unit?: string // e.g., '個', '人', '台'
    stock?: number // 在庫数（ギア・アクティビティ用）
}

export interface Activity {
    id: string
    name: string
    description: string
    price: number // 1人あたりの料金
    priceType: 'PerPerson' | 'PerGroup'
    duration: string // e.g., '2時間', '半日', '1日'
    location: string
    provider: string
    startDate?: string // 開催開始日
    endDate?: string // 開催終了日
    minParticipants?: number
    maxParticipants?: number
    images: string[]
    tags: string[]
    included: string[] // 含まれるもの
    requirements?: string[] // 必要な持ち物など
    status: 'Available' | 'Unavailable' | 'Seasonal'
    createdAt: string
}

export interface Order {
    id: string
    userId: string
    rentalVehicleId: string
    startDate: string
    endDate: string
    totalAmount: number
    status: 'Pending' | 'Confirmed' | 'Paid' | 'Completed' | 'Cancelled'
    options: string[] // option IDs
    gearSelections?: GearSelection[]
    activitySelections?: ActivitySelection[]
    createdAt: string
    updatedAt: string
}

export interface GearSelection {
    gearId: string
    quantity: number
    pricePerDay: number
}

export interface ActivitySelection {
    activityId: string
    participants: number
    dates: string[] // 参加日（必須：レンタル期間内である必要がある）
    pricePerPerson: number
}

export interface BookingSelection {
    startDate: string
    endDate: string
    days: number
    vehicleOptions: string[] // option IDs
    gearSelections: GearSelection[]
    activitySelections: ActivitySelection[]
    totalAmount: number
}

export interface User {
    id: string
    email: string
    name: string
    avatar?: string
    rank: 'Bronze' | 'Silver' | 'Gold' | 'Platinum'
    joinedAt: string
    vehicles: string[] // vehicle IDs
    reservations: string[] // order IDs
}

// Content Entities

export interface Story {
    id: string
    title: string
    content: string // HTML or Markdown
    excerpt: string
    author: {
        id: string
        name: string
        avatar?: string
    }
    coverImage: string
    images: string[]
    tags: string[]
    location?: string
    likes: number
    views: number
    status: 'Draft' | 'Published' | 'Archived'
    publishedAt?: string
    createdAt: string
    updatedAt: string
}

export interface Review {
    id: string
    targetType: 'Vehicle' | 'RentalVehicle' | 'Partner'
    targetId: string
    author: {
        id: string
        name: string
        avatar?: string
    }
    rating: number // 1-5
    title: string
    content: string
    pros: string[]
    cons: string[]
    images: string[]
    helpful: number
    createdAt: string
    updatedAt: string
}

export interface Event {
    id: string
    title: string
    description: string
    coverImage: string
    location: string
    startDate: string
    endDate: string
    capacity: number
    registered: number
    organizer: {
        id: string
        name: string
        avatar?: string
    }
    status: 'Upcoming' | 'Ongoing' | 'Completed' | 'Cancelled'
    tags: string[]
    createdAt: string
}

export interface Partner {
    id: string
    name: string
    type: 'RVPark' | 'CampGround' | 'ServiceStation' | 'Shop' | 'Other'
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
    pricing: {
        type: string
        price: number
    }[]
    rating: number
    reviewCount: number
    openingHours?: {
        [key: string]: string // "monday": "9:00-18:00"
    }
    createdAt: string
}

export interface News {
    id: string
    title: string
    content: string
    excerpt: string
    coverImage: string
    category: 'Update' | 'Event' | 'Maintenance' | 'Campaign' | 'Partner'
    publishedAt: string
    createdAt: string
}

export interface QA {
    id: string
    question: string
    answer?: string
    author: {
        id: string
        name: string
        avatar?: string
    }
    category: string
    tags: string[]
    helpful: number
    views: number
    status: 'Open' | 'Answered' | 'Closed'
    createdAt: string
    updatedAt: string
}

export interface Gear {
    id: string
    name: string
    category: string
    brand: string
    price: number
    description: string
    images: string[]
    features: string[]
    rating: number
    reviewCount: number
    inStock: boolean
    createdAt: string
}

// Auth Types
export interface UserRegistration {
    firstName: string
    lastName: string
    email: string
    password: string
    postalCode: string
    prefecture: string
    city: string
    address: string
    building?: string
    dateOfBirth: string
    phoneNumber: string
}
