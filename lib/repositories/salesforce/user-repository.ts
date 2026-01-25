import type {
    User,
    CreateUserInput,
} from '@/types/domain'
import type { IUserRepository } from '../interfaces'
import { getSalesforceClient } from '@/lib/salesforce/client'
import type { SaveResult } from 'jsforce'

export class UserRepositorySalesforce implements IUserRepository {
    private getSf() {
        return getSalesforceClient()
    }

    private toRecordList(records: unknown): SalesforceUserRecordWithId[] {
        if (!Array.isArray(records)) return []
        return records.filter(isSalesforceUserRecordWithId)
    }

    async findById(id: string): Promise<User | null> {
        try {
            const result = await this.getSf().query(
                `SELECT Id, Email__c, PasswordHash__c, FirstName__c, LastName__c,
                PhoneNumber__c, DateOfBirth__c, PostalCode__c,
                Prefecture__c, City__c, Address__c, Building__c,
                Rank__c, CreatedDate, LastModifiedDate
         FROM User__c
         WHERE Id = '${this.escapeSOQL(id)}'
         LIMIT 1`
            )

            const records = this.toRecordList(result.records)
            if (records.length === 0) {
                return null
            }

            return this.mapToUser(records[0])
        } catch (error) {
            console.error('UserRepository.findById failed:', error)
            return null
        }
    }

    async findByEmail(email: string): Promise<User | null> {
        try {
            console.log('[UserRepositorySalesforce] findByEmail called with:', email)
            const query = `SELECT Id, Email__c, PasswordHash__c, FirstName__c, LastName__c,
                PhoneNumber__c, DateOfBirth__c, PostalCode__c,
                Prefecture__c, City__c, Address__c, Building__c,
                Rank__c, CreatedDate, LastModifiedDate
         FROM User__c
         WHERE Email__c = '${this.escapeSOQL(email)}'
         LIMIT 1`

            console.log('[UserRepositorySalesforce] Executing query:', query)
            const result = await this.getSf().query(query)
            console.log('[UserRepositorySalesforce] Query result:', {
                totalSize: result.totalSize,
                recordsCount: result.records?.length
            })

            const records = this.toRecordList(result.records)
            if (records.length === 0) {
                console.log('[UserRepositorySalesforce] No user found for email:', email)
                return null
            }

            const user = this.mapToUser(records[0])
            console.log('[UserRepositorySalesforce] User found:', {
                id: user.id,
                email: user.email,
                hasPasswordHash: !!user.passwordHash
            })
            return user
        } catch (error) {
            console.error('[UserRepositorySalesforce] findByEmail failed:', error)
            if (error instanceof Error) {
                console.error('[UserRepositorySalesforce] Error message:', error.message)
                console.error('[UserRepositorySalesforce] Error stack:', error.stack)
            }
            return null
        }
    }

    async create(data: CreateUserInput): Promise<User> {
        try {
            const result = await this.getSf().sobject('User__c').create({
                Email__c: data.email,
                PasswordHash__c: data.passwordHash,
                FirstName__c: data.firstName,
                LastName__c: data.lastName,
                PhoneNumber__c: data.phoneNumber || null,
                DateOfBirth__c: data.dateOfBirth ? data.dateOfBirth.toISOString().split('T')[0] : null,
                PostalCode__c: data.postalCode || null,
                Prefecture__c: data.prefecture || null,
                City__c: data.city || null,
                Address__c: data.address || null,
                Building__c: data.building || null,
                Rank__c: 'Bronze', // デフォルトランク
            }) as SaveResult

            if (!result.success) {
                throw new Error(`User creation failed: ${JSON.stringify(result.errors)}`)
            }

            // 作成後に取得
            const created = await this.findById(result.id)
            if (!created) {
                throw new Error('User creation succeeded but retrieval failed')
            }

            return created
        } catch (error) {
            console.error('UserRepository.create failed:', error)
            throw error
        }
    }

    async update(id: string, data: Partial<User>): Promise<User> {
        try {
            const updateData: SalesforceUserUpdate = { Id: id }

            if (data.firstName !== undefined) updateData.FirstName__c = data.firstName
            if (data.lastName !== undefined) updateData.LastName__c = data.lastName
            if (data.phoneNumber !== undefined) updateData.PhoneNumber__c = data.phoneNumber
            if (data.dateOfBirth !== undefined) updateData.DateOfBirth__c = data.dateOfBirth
            if (data.postalCode !== undefined) updateData.PostalCode__c = data.postalCode
            if (data.prefecture !== undefined) updateData.Prefecture__c = data.prefecture
            if (data.city !== undefined) updateData.City__c = data.city
            if (data.address !== undefined) updateData.Address__c = data.address
            if (data.building !== undefined) updateData.Building__c = data.building
            if (data.rank !== undefined) updateData.Rank__c = data.rank

            const result = await this.getSf().sobject('User__c').update(updateData) as SaveResult | SaveResult[]

            const singleResult = Array.isArray(result) ? result[0] : result
            if (!singleResult.success) {
                throw new Error(`User update failed: ${JSON.stringify(singleResult.errors)}`)
            }

            const updated = await this.findById(id)
            if (!updated) {
                throw new Error('User update succeeded but retrieval failed')
            }

            return updated
        } catch (error) {
            console.error('UserRepository.update failed:', error)
            throw error
        }
    }

    async delete(id: string): Promise<void> {
        try {
            const result = await this.getSf().sobject('User__c').delete(id) as SaveResult

            if (!result.success) {
                throw new Error(`User deletion failed: ${JSON.stringify(result.errors)}`)
            }
        } catch (error) {
            console.error('UserRepository.delete failed:', error)
            throw error
        }
    }

    private mapToUser(sfRecord: SalesforceUserRecordWithId): User {
        const rank = this.toRank(sfRecord.Rank__c)
        return {
            id: sfRecord.Id,
            email: sfRecord.Email__c ?? '',
            passwordHash: sfRecord.PasswordHash__c ?? '',
            firstName: sfRecord.FirstName__c ?? '',
            lastName: sfRecord.LastName__c ?? '',
            phoneNumber: sfRecord.PhoneNumber__c ?? null,
            dateOfBirth: sfRecord.DateOfBirth__c ? new Date(sfRecord.DateOfBirth__c) : null,
            postalCode: sfRecord.PostalCode__c ?? null,
            prefecture: sfRecord.Prefecture__c ?? null,
            city: sfRecord.City__c ?? null,
            address: sfRecord.Address__c ?? null,
            building: sfRecord.Building__c ?? null,
            rank,
            createdAt: sfRecord.CreatedDate ? new Date(sfRecord.CreatedDate) : new Date(0),
            updatedAt: sfRecord.LastModifiedDate ? new Date(sfRecord.LastModifiedDate) : new Date(0),
        }
    }

    private escapeSOQL(value: string): string {
        // SOQL インジェクション対策
        return value.replace(/'/g, "\\'")
    }

    private toRank(value?: string | null): User['rank'] {
        switch (value) {
            case 'Silver':
            case 'Gold':
            case 'Platinum':
                return value
            case 'Bronze':
            default:
                return 'Bronze'
        }
    }
}

type SalesforceUserRecord = {
    Id?: string | null
    Email__c?: string | null
    PasswordHash__c?: string | null
    FirstName__c?: string | null
    LastName__c?: string | null
    PhoneNumber__c?: string | null
    DateOfBirth__c?: string | null
    PostalCode__c?: string | null
    Prefecture__c?: string | null
    City__c?: string | null
    Address__c?: string | null
    Building__c?: string | null
    Rank__c?: string | null
    CreatedDate?: string | null
    LastModifiedDate?: string | null
}

type SalesforceUserRecordWithId = SalesforceUserRecord & { Id: string }

type SalesforceUserUpdate = {
    Id: string
    FirstName__c?: string | null
    LastName__c?: string | null
    PhoneNumber__c?: string | null
    DateOfBirth__c?: Date | string | null
    PostalCode__c?: string | null
    Prefecture__c?: string | null
    City__c?: string | null
    Address__c?: string | null
    Building__c?: string | null
    Rank__c?: string | null
}

const isSalesforceUserRecordWithId = (record: unknown): record is SalesforceUserRecordWithId => {
    if (!record || typeof record !== 'object') return false
    const candidate = record as SalesforceUserRecord
    return typeof candidate.Id === 'string' && candidate.Id.length > 0
}
