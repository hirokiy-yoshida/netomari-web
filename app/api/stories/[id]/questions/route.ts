import { NextResponse } from 'next/server'
import { z } from 'zod'
import {
  createNotificationRepository,
  createSessionRepository,
  createStoryAnswerRepository,
  createStoryQuestionRepository,
  createStoryRepository,
  createUserRepository,
} from '@/lib/repositories/factory'

const questionSchema = z.object({
  content: z.string().min(1),
})

async function getSessionUserId(request: Request) {
  const sessionRepo = createSessionRepository()
  const cookie = request.headers.get('cookie') ?? ''
  const match = cookie.match(/(?:^|; )netomari_session=([^;]+)/)
  const sessionId = match?.[1]
  if (!sessionId) return null
  const session = await sessionRepo.findById(sessionId)
  if (!session || session.expiresAt < new Date()) {
    if (session) {
      await sessionRepo.delete(session.id)
    }
    return null
  }
  return session.userId
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params

  const storyRepo = createStoryRepository()
  const questionRepo = createStoryQuestionRepository()
  const answerRepo = createStoryAnswerRepository()
  const userRepo = createUserRepository()
  const story = await storyRepo.findById(id)

  if (!story || story.status !== 'Published') {
    return NextResponse.json({ error: '投稿が見つかりません。' }, { status: 404 })
  }

  const questions = await questionRepo.findMany(id)
  const answersByQuestion = await Promise.all(
    questions.map(async (question) => {
      const answers = await answerRepo.findMany(question.id)
      return [question.id, answers] as const
    })
  )
  const answersMap = new Map(answersByQuestion)

  return NextResponse.json({
    questions: await Promise.all(
      questions.map(async (question) => {
        const author = await userRepo.findById(question.authorId)
        const answers = answersMap.get(question.id) ?? []
        const mappedAnswers = await Promise.all(
          answers.map(async (answer) => {
            const answerAuthor = await userRepo.findById(answer.authorId)
            return {
              id: answer.id,
              content: answer.content,
              createdAt: answer.createdAt.toISOString(),
              updatedAt: answer.updatedAt.toISOString(),
              author: {
                id: answerAuthor?.id ?? '',
                name: answerAuthor ? `${answerAuthor.lastName}${answerAuthor.firstName}` : '',
              },
            }
          })
        )
        return {
          id: question.id,
          content: question.content,
          createdAt: question.createdAt.toISOString(),
          updatedAt: question.updatedAt.toISOString(),
          author: {
            id: author?.id ?? '',
            name: author ? `${author.lastName}${author.firstName}` : '',
          },
          answers: mappedAnswers,
        }
      })
    ),
  })
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const userId = await getSessionUserId(request)
    if (!userId) {
      return NextResponse.json({ error: 'ログインが必要です。' }, { status: 401 })
    }

    const { id } = await params
    const storyRepo = createStoryRepository()
    const questionRepo = createStoryQuestionRepository()
    const notificationRepo = createNotificationRepository()
    const userRepo = createUserRepository()
    const story = await storyRepo.findById(id)

    if (!story || story.status !== 'Published') {
      return NextResponse.json({ error: '投稿が見つかりません。' }, { status: 404 })
    }

    const body = await request.json()
    const data = questionSchema.parse(body)

    const question = await questionRepo.create(id, userId, data.content)

    if (story.authorId !== userId) {
      await notificationRepo.create({
        userId: story.authorId,
        type: 'StoryQuestion',
        message: '新しい質問が届きました。',
        storyId: story.id,
        questionId: question.id,
        answerId: null,
        readAt: null,
      })
    }

    const author = await userRepo.findById(question.authorId)
    return NextResponse.json({
      question: {
        id: question.id,
        content: question.content,
        createdAt: question.createdAt.toISOString(),
        updatedAt: question.updatedAt.toISOString(),
        author: {
          id: author?.id ?? '',
          name: author ? `${author.lastName}${author.firstName}` : '',
        },
        answers: [],
      },
    })
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: '入力内容が不正です。' }, { status: 400 })
    }
    console.error('Question POST failed', error)
    return NextResponse.json({ error: '質問の投稿に失敗しました。' }, { status: 500 })
  }
}
