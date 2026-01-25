import type {
  IUserRepository,
  ISessionRepository,
  IStoryRepository,
  IReservationRepository,
  INotificationRepository,
  IPartnerRepository,
  IPartnerFavoriteRepository,
  IReviewRepository,
  IReviewHelpfulRepository,
  IRentalVehicleRepository,
  IActivityRepository,
  IStoryLikeRepository,
  IStoryQuestionRepository,
  IStoryAnswerRepository,
} from './interfaces'
import { UserRepositoryPrisma } from './prisma/user-repository'
import { UserRepositorySalesforce } from './salesforce/user-repository'
import { SessionRepositoryPrisma } from './prisma/session-repository'
import { StoryRepositoryPrisma } from './prisma/story-repository'
import { StoryRepositorySalesforce } from './salesforce/story-repository'
import { ReservationRepositoryPrisma } from './prisma/reservation-repository'
import { ReservationRepositorySalesforce } from './salesforce/reservation-repository'
import { NotificationRepositoryPrisma } from './prisma/notification-repository'
import { NotificationRepositorySalesforce } from './salesforce/notification-repository'
import { PartnerRepositoryPrisma } from './prisma/partner-repository'
import { PartnerRepositorySalesforce } from './salesforce/partner-repository'
import { PartnerFavoriteRepositoryPrisma } from './prisma/partner-favorite-repository'
import { PartnerFavoriteRepositorySalesforce } from './salesforce/partner-favorite-repository'
import { ReviewRepositoryPrisma } from './prisma/review-repository'
import { ReviewRepositorySalesforce } from './salesforce/review-repository'
import { ReviewHelpfulRepositoryPrisma } from './prisma/review-helpful-repository'
import { ReviewHelpfulRepositorySalesforce } from './salesforce/review-helpful-repository'
import { RentalVehicleRepositoryPrisma } from './prisma/rental-vehicle-repository'
import { RentalVehicleRepositorySalesforce } from './salesforce/rental-vehicle-repository'
import { ActivityRepositoryPrisma } from './prisma/activity-repository'
import { ActivityRepositorySalesforce } from './salesforce/activity-repository'
import { StoryLikeRepositoryPrisma } from './prisma/story-like-repository'
import { StoryLikeRepositorySalesforce } from './salesforce/story-like-repository'
import { StoryQuestionRepositoryPrisma } from './prisma/story-question-repository'
import { StoryQuestionRepositorySalesforce } from './salesforce/story-question-repository'
import { StoryAnswerRepositoryPrisma } from './prisma/story-answer-repository'
import { StoryAnswerRepositorySalesforce } from './salesforce/story-answer-repository'

// 環境変数を動的に読み込む（関数呼び出し時に評価）
function getDataSource(): string {
    return process.env.DATA_SOURCE || 'prisma'
}

export function createUserRepository(): IUserRepository {
    const dataSource = getDataSource()
    console.log('[Factory] Creating user repository with DATA_SOURCE:', dataSource)

    if (dataSource === 'salesforce') {
        console.log('[Factory] Returning UserRepositorySalesforce')
        return new UserRepositorySalesforce()
    }
    console.log('[Factory] Returning UserRepositoryPrisma')
    return new UserRepositoryPrisma()
}

export function createSessionRepository(): ISessionRepository {
    const dataSource = getDataSource()
    if (dataSource === 'salesforce') {
        // セッションはSQLiteで継続管理
        // Salesforceでは管理しない方針
    }
    return new SessionRepositoryPrisma()
}

export function createStoryRepository(): IStoryRepository {
    const dataSource = getDataSource()
    if (dataSource === 'salesforce') {
    return new StoryRepositorySalesforce()
    }
    return new StoryRepositoryPrisma()
}

export function createReservationRepository(): IReservationRepository {
    const dataSource = getDataSource()
    if (dataSource === 'salesforce') {
    return new ReservationRepositorySalesforce()
    }
    return new ReservationRepositoryPrisma()
}

export function createNotificationRepository(): INotificationRepository {
  const dataSource = getDataSource()
  return dataSource === 'salesforce'
    ? new NotificationRepositorySalesforce()
    : new NotificationRepositoryPrisma()
}

export function createPartnerRepository(): IPartnerRepository {
  const dataSource = getDataSource()
  return dataSource === 'salesforce'
    ? new PartnerRepositorySalesforce()
    : new PartnerRepositoryPrisma()
}

export function createPartnerFavoriteRepository(): IPartnerFavoriteRepository {
  const dataSource = getDataSource()
  return dataSource === 'salesforce'
    ? new PartnerFavoriteRepositorySalesforce()
    : new PartnerFavoriteRepositoryPrisma()
}

export function createReviewRepository(): IReviewRepository {
  const dataSource = getDataSource()
  return dataSource === 'salesforce'
    ? new ReviewRepositorySalesforce()
    : new ReviewRepositoryPrisma()
}

export function createReviewHelpfulRepository(): IReviewHelpfulRepository {
  const dataSource = getDataSource()
  return dataSource === 'salesforce'
    ? new ReviewHelpfulRepositorySalesforce()
    : new ReviewHelpfulRepositoryPrisma()
}

export function createRentalVehicleRepository(): IRentalVehicleRepository {
  const dataSource = getDataSource()
  return dataSource === 'salesforce'
    ? new RentalVehicleRepositorySalesforce()
    : new RentalVehicleRepositoryPrisma()
}

export function createActivityRepository(): IActivityRepository {
  const dataSource = getDataSource()
  return dataSource === 'salesforce'
    ? new ActivityRepositorySalesforce()
    : new ActivityRepositoryPrisma()
}

export function createStoryLikeRepository(): IStoryLikeRepository {
  const dataSource = getDataSource()
  return dataSource === 'salesforce'
    ? new StoryLikeRepositorySalesforce()
    : new StoryLikeRepositoryPrisma()
}

export function createStoryQuestionRepository(): IStoryQuestionRepository {
  const dataSource = getDataSource()
  return dataSource === 'salesforce'
    ? new StoryQuestionRepositorySalesforce()
    : new StoryQuestionRepositoryPrisma()
}

export function createStoryAnswerRepository(): IStoryAnswerRepository {
  const dataSource = getDataSource()
  return dataSource === 'salesforce'
    ? new StoryAnswerRepositorySalesforce()
    : new StoryAnswerRepositoryPrisma()
}
