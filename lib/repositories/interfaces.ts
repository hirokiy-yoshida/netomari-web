import type {
    User,
    Session,
    Story,
    StoryLike,
    StoryQuestion,
    StoryAnswer,
    Notification,
    Partner,
    PartnerFavorite,
    Review,
    ReviewHelpful,
    RentalVehicle,
    Reservation,
    Activity,
    CreateUserInput,
    CreateSessionInput,
    CreateStoryInput,
    UpdateStoryInput,
    CreateReservationInput,
    UpdateReservationInput,
    CreateReviewInput,
    StoryFilter,
} from '@/types/domain'

// User Repository Interface
export interface IUserRepository {
    findById(id: string): Promise<User | null>
    findByEmail(email: string): Promise<User | null>
    create(data: CreateUserInput): Promise<User>
    update(id: string, data: Partial<User>): Promise<User>
    delete(id: string): Promise<void>
}

// Session Repository Interface
export interface ISessionRepository {
    findById(id: string): Promise<Session | null>
    create(data: CreateSessionInput): Promise<Session>
    delete(id: string): Promise<void>
    deleteExpired(): Promise<void>
}

// Story Repository Interface
export interface IStoryRepository {
    findMany(filter?: StoryFilter): Promise<Story[]>
    findById(id: string): Promise<Story | null>
    create(data: CreateStoryInput): Promise<Story>
    update(id: string, data: UpdateStoryInput): Promise<Story>
    delete(id: string): Promise<void>
    incrementViews(id: string): Promise<void>
    updateLikes(id: string, delta: number): Promise<Story>
}

// StoryLike Repository Interface
export interface IStoryLikeRepository {
    findByStoryAndUser(storyId: string, userId: string): Promise<StoryLike | null>
    create(storyId: string, userId: string): Promise<StoryLike>
    delete(storyId: string, userId: string): Promise<void>
    countByStory(storyId: string): Promise<number>
}

// StoryQuestion Repository Interface
export interface IStoryQuestionRepository {
    findMany(storyId: string): Promise<StoryQuestion[]>
    findById(id: string): Promise<StoryQuestion | null>
    create(storyId: string, authorId: string, content: string): Promise<StoryQuestion>
    update(id: string, content: string): Promise<StoryQuestion>
    delete(id: string): Promise<void>
}

// StoryAnswer Repository Interface
export interface IStoryAnswerRepository {
    findMany(questionId: string): Promise<StoryAnswer[]>
    findById(id: string): Promise<StoryAnswer | null>
    create(questionId: string, authorId: string, content: string): Promise<StoryAnswer>
    update(id: string, content: string): Promise<StoryAnswer>
    delete(id: string): Promise<void>
}

// Notification Repository Interface
export interface INotificationRepository {
    findMany(userId: string): Promise<Notification[]>
    findUnread(userId: string): Promise<Notification[]>
    markAsRead(id: string): Promise<void>
    markAllAsRead(userId: string): Promise<void>
    create(data: Omit<Notification, 'id' | 'createdAt'>): Promise<Notification>
}

// Partner Repository Interface
export interface IPartnerRepository {
    findMany(type?: string): Promise<Partner[]>
    findById(id: string): Promise<Partner | null>
    create(data: Omit<Partner, 'id' | 'createdAt' | 'updatedAt'>): Promise<Partner>
    update(id: string, data: Partial<Partner>): Promise<Partner>
    delete(id: string): Promise<void>
}

// PartnerFavorite Repository Interface
export interface IPartnerFavoriteRepository {
    findByPartnerAndUser(partnerId: string, userId: string): Promise<PartnerFavorite | null>
    findByUser(userId: string): Promise<PartnerFavorite[]>
    create(partnerId: string, userId: string): Promise<PartnerFavorite>
    delete(partnerId: string, userId: string): Promise<void>
}

// Review Repository Interface
export interface IReviewRepository {
    findMany(targetType?: string, targetId?: string): Promise<Review[]>
    findById(id: string): Promise<Review | null>
    create(data: CreateReviewInput): Promise<Review>
    update(id: string, data: Partial<Review>): Promise<Review>
    delete(id: string): Promise<void>
}

// ReviewHelpful Repository Interface
export interface IReviewHelpfulRepository {
    findByReviewAndUser(reviewId: string, userId: string): Promise<ReviewHelpful | null>
    create(reviewId: string, userId: string): Promise<ReviewHelpful>
    delete(reviewId: string, userId: string): Promise<void>
    countByReview(reviewId: string): Promise<number>
}

// RentalVehicle Repository Interface
export interface IRentalVehicleRepository {
    findMany(status?: string): Promise<RentalVehicle[]>
    findById(id: string): Promise<RentalVehicle | null>
    create(data: Omit<RentalVehicle, 'id' | 'createdAt' | 'updatedAt'>): Promise<RentalVehicle>
    update(id: string, data: Partial<RentalVehicle>): Promise<RentalVehicle>
    addUnavailableDates(id: string, dates: string[]): Promise<void>
}

// Reservation Repository Interface
export interface IReservationRepository {
    findMany(userId: string): Promise<Reservation[]>
    findById(id: string): Promise<Reservation | null>
    findByRentalVehicleId(rentalVehicleId: string, status?: Reservation['status']): Promise<Reservation[]>
    create(data: CreateReservationInput): Promise<Reservation>
    update(id: string, data: UpdateReservationInput): Promise<Reservation>
    delete(id: string): Promise<void>
}

// Activity Repository Interface
export interface IActivityRepository {
    findMany(): Promise<Activity[]>
    findById(id: string): Promise<Activity | null>
    create(data: Omit<Activity, 'id' | 'createdAt' | 'updatedAt'>): Promise<Activity>
    update(id: string, data: Partial<Activity>): Promise<Activity>
    delete(id: string): Promise<void>
}
