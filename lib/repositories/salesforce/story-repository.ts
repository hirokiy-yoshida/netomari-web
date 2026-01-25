import type { CreateStoryInput, Story, StoryFilter, UpdateStoryInput } from '@/types/domain'
import type { IStoryRepository } from '../interfaces'
import { getSalesforceClient } from '@/lib/salesforce/client'
import { escapeSoql, parseJson, serializeJson, toDate, toDateTime } from './utils'

export class StoryRepositorySalesforce implements IStoryRepository {
  private sf = getSalesforceClient()

  private toRecordList(records: unknown): SalesforceStoryRecordWithId[] {
    if (!Array.isArray(records)) return []
    return records.filter(isSalesforceStoryRecordWithId)
  }

  async findMany(filter?: StoryFilter): Promise<Story[]> {
    const where: string[] = []
    if (filter?.status) {
      where.push(`Status__c = '${escapeSoql(filter.status)}'`)
    }
    if (filter?.authorId) {
      where.push(`Author__c = '${escapeSoql(filter.authorId)}'`)
    }
    const whereClause = where.length ? `WHERE ${where.join(' AND ')}` : ''
    const result = await this.sf.query(
      `SELECT Id, Title__c, Body__c, Excerpt__c, CoverImage__c, Location__c, Tags__c,
              Status__c, LikeCount__c, ViewCount__c, PublishedAt__c, CreatedDate, LastModifiedDate, Author__c
       FROM Story__c
       ${whereClause}
       ORDER BY PublishedAt__c DESC, CreatedDate DESC`
    )
    return this.toRecordList(result.records).map((record) => this.mapToStory(record))
  }

  async findById(id: string): Promise<Story | null> {
    const result = await this.sf.query(
      `SELECT Id, Title__c, Body__c, Excerpt__c, CoverImage__c, Location__c, Tags__c,
              Status__c, LikeCount__c, ViewCount__c, PublishedAt__c, CreatedDate, LastModifiedDate, Author__c
       FROM Story__c
       WHERE Id = '${escapeSoql(id)}'
       LIMIT 1`
    )
    const records = this.toRecordList(result.records)
    if (records.length === 0) return null
    return this.mapToStory(records[0])
  }

  async create(data: CreateStoryInput): Promise<Story> {
    const excerpt = data.excerpt ?? this.buildExcerpt(data.content)
    const status = data.status ?? 'Published'
    const publishedAt = status === 'Published' ? new Date().toISOString() : null

    const created = await this.sf.sobject('Story__c').create({
      Title__c: data.title,
      Body__c: data.content,
      Excerpt__c: excerpt,
      CoverImage__c: data.coverImage ?? null,
      Location__c: data.location ?? null,
      Tags__c: serializeJson(data.tags ?? []),
      Status__c: status,
      PublishedAt__c: publishedAt,
      Author__c: data.authorId,
    })

    const createdId = typeof created.id === 'string' ? created.id : null
    if (!createdId) {
      throw new Error('Story creation failed')
    }
    const story = await this.findById(createdId)
    if (!story) {
      throw new Error('Story creation failed')
    }
    return story
  }

  async update(id: string, data: UpdateStoryInput): Promise<Story> {
    const updateData: SalesforceStoryUpdate = { Id: id }
    if (data.title !== undefined) updateData.Title__c = data.title
    if (data.content !== undefined) {
      updateData.Body__c = data.content
      updateData.Excerpt__c = data.excerpt ?? this.buildExcerpt(data.content)
    }
    if (data.coverImage !== undefined) updateData.CoverImage__c = data.coverImage
    if (data.location !== undefined) updateData.Location__c = data.location
    if (data.tags !== undefined) updateData.Tags__c = serializeJson(data.tags)
    if (data.status !== undefined) {
      updateData.Status__c = data.status
      if (data.status === 'Published') {
        updateData.PublishedAt__c = new Date().toISOString()
      }
    }

    await this.sf.sobject('Story__c').update(updateData)
    const story = await this.findById(id)
    if (!story) {
      throw new Error('Story update failed')
    }
    return story
  }

  async delete(id: string): Promise<void> {
    await this.sf.sobject('Story__c').delete(id)
  }

  async incrementViews(id: string): Promise<void> {
    const story = await this.findById(id)
    if (!story) return
    await this.sf.sobject('Story__c').update({
      Id: id,
      ViewCount__c: story.views + 1,
    })
  }

  async updateLikes(id: string, delta: number): Promise<Story> {
    const story = await this.findById(id)
    if (!story) {
      throw new Error('Story not found')
    }
    const nextLikes = Math.max(0, story.likes + delta)
    await this.sf.sobject('Story__c').update({
      Id: id,
      LikeCount__c: nextLikes,
    })
    const updated = await this.findById(id)
    if (!updated) {
      throw new Error('Story update failed')
    }
    return updated
  }

  private buildExcerpt(content: string): string {
    return content.replace(/<[^>]*>/g, '').slice(0, 120)
  }

  private mapToStory(record: SalesforceStoryRecordWithId): Story {
    return {
      id: record.Id,
      title: record.Title__c ?? '',
      content: record.Body__c ?? '',
      excerpt: record.Excerpt__c ?? '',
      coverImage: record.CoverImage__c ?? null,
      location: record.Location__c ?? null,
      tags: parseJson<string[]>(record.Tags__c, []),
      status: record.Status__c ?? 'Draft',
      likes: Number(record.LikeCount__c ?? 0),
      views: Number(record.ViewCount__c ?? 0),
      publishedAt: toDate(record.PublishedAt__c),
      createdAt: toDateTime(record.CreatedDate),
      updatedAt: toDateTime(record.LastModifiedDate),
      authorId: record.Author__c ?? '',
    }
  }
}

type SalesforceStoryRecord = {
  Id?: string | null
  Title__c?: string | null
  Body__c?: string | null
  Excerpt__c?: string | null
  CoverImage__c?: string | null
  Location__c?: string | null
  Tags__c?: string | null
  Status__c?: Story['status'] | null
  LikeCount__c?: number | string | null
  ViewCount__c?: number | string | null
  PublishedAt__c?: string | null
  CreatedDate?: string | null
  LastModifiedDate?: string | null
  Author__c?: string | null
}

type SalesforceStoryRecordWithId = SalesforceStoryRecord & { Id: string }

type SalesforceStoryUpdate = {
  Id: string
  Title__c?: string | null
  Body__c?: string | null
  Excerpt__c?: string | null
  CoverImage__c?: string | null
  Location__c?: string | null
  Tags__c?: string | null
  Status__c?: Story['status'] | null
  PublishedAt__c?: string | null
}

const isSalesforceStoryRecordWithId = (record: unknown): record is SalesforceStoryRecordWithId => {
  if (!record || typeof record !== 'object') return false
  const candidate = record as SalesforceStoryRecord
  return typeof candidate.Id === 'string' && candidate.Id.length > 0
}
