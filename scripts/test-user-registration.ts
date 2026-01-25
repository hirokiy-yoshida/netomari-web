/**
 * Salesforceを使用したユーザー登録テスト
 */

import dotenv from 'dotenv'
import path from 'path'
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') })

import { createUserRepository } from '../lib/repositories/factory'
import bcrypt from 'bcryptjs'

async function testUserRegistration() {
    console.log('\n' + '='.repeat(80))
    console.log('Salesforceユーザー登録テスト')
    console.log('='.repeat(80))
    console.log(`\nデータソース: ${process.env.DATA_SOURCE}`)
    console.log('')

    const userRepo = createUserRepository()

    // テストユーザーデータ
    const testEmail = `test-${Date.now()}@example.com`
    const testData = {
        email: testEmail,
        passwordHash: await bcrypt.hash('TestPassword123!', 10),
        firstName: '太郎',
        lastName: 'テスト',
        phoneNumber: '090-1234-5678',
        dateOfBirth: new Date('1990-01-01'),
        postalCode: '1000001',
        prefecture: '東京都',
        city: '千代田区',
        address: '千代田1-1-1',
        building: 'テストビル101',
    }

    try {
        console.log('1. ユーザー作成中...')
        console.log(`   Email: ${testEmail}`)

        const user = await userRepo.create(testData)

        console.log('✅ ユーザー作成成功！')
        console.log(`   User ID: ${user.id}`)
        console.log(`   Name: ${user.lastName} ${user.firstName}`)
        console.log(`   Rank: ${user.rank}`)
        console.log(`   Created: ${user.createdAt.toISOString()}`)
        console.log('')

        console.log('2. メールアドレスで検索中...')
        const found = await userRepo.findByEmail(testEmail)

        if (found) {
            console.log('✅ ユーザー検索成功！')
            console.log(`   User ID: ${found.id}`)
            console.log(`   Email: ${found.email}`)
        } else {
            console.log('❌ ユーザーが見つかりませんでした')
        }
        console.log('')

        console.log('3. ユーザー情報更新中...')
        const updated = await userRepo.update(user.id, {
            phoneNumber: '080-9876-5432',
            rank: 'Silver',
        })

        console.log('✅ ユーザー更新成功！')
        console.log(`   Phone: ${updated.phoneNumber}`)
        console.log(`   Rank: ${updated.rank}`)
        console.log('')

        console.log('4. ユーザー削除中...')
        await userRepo.delete(user.id)
        console.log('✅ ユーザー削除成功！')
        console.log('')

        console.log('='.repeat(80))
        console.log('✅ 全てのテストが成功しました！')
        console.log('='.repeat(80))

    } catch (error: any) {
        console.log('')
        console.log('='.repeat(80))
        console.log('❌ テスト失敗')
        console.log('='.repeat(80))
        console.error('\nエラー詳細:')
        console.error(error.message)
        if (error.stack) {
            console.error('\nStack trace:')
            console.error(error.stack)
        }
        process.exit(1)
    }
}

testUserRegistration()
