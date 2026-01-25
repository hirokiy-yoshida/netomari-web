import { config } from 'dotenv'
import bcrypt from 'bcryptjs'
import { createUserRepository } from '../lib/repositories/factory'

// Load environment variables from .env.local
config({ path: '.env.local' })

async function testLogin() {
    console.log('🔍 Testing login flow...\n')

    try {
        console.log('Creating user repository...')
        console.log('DATA_SOURCE:', process.env.DATA_SOURCE)
        const userRepo = createUserRepository()
        console.log('Repository type:', userRepo.constructor.name)

        const email = 'test_unique_99@example.com'
        const password = 'Test1234!'

        // 1. Find user by email
        console.log('\n1️⃣ Finding user by email...')
        console.log('   Email:', email)
        console.log('   Calling findByEmail method...')
        const user = await userRepo.findByEmail(email)
        console.log('   Method returned')

        if (!user) {
            console.log('❌ User not found!')
            process.exit(1)
        }

        console.log('✅ User found!')
        console.log('   User ID:', user.id)
        console.log('   Email:', user.email)
        console.log('   Name:', user.firstName, user.lastName)
        console.log('   Has password hash:', !!user.passwordHash)
        console.log('   Password hash length:', user.passwordHash?.length)
        console.log()

        // 2. Test password comparison
        console.log('2️⃣ Testing password verification...')
        console.log('   Input password:', password)
        console.log('   Full hash from DB:', user.passwordHash)
        console.log('   Hash preview:', user.passwordHash?.substring(0, 20) + '...')

        const passwordOk = await bcrypt.compare(password, user.passwordHash)

        if (passwordOk) {
            console.log('✅ Password is correct!')
        } else {
            console.log('❌ Password is incorrect!')

            // Try to create a new hash and compare
            console.log('\n   Testing hash generation...')
            const testHash = await bcrypt.hash(password, 10)
            console.log('   New hash:', testHash.substring(0, 20) + '...')
            const testCompare = await bcrypt.compare(password, testHash)
            console.log('   Test compare result:', testCompare)
        }
        console.log()

        // 3. Test session creation simulation
        console.log('3️⃣ Simulating session creation...')
        console.log('   User ID for session:', user.id)
        console.log('   User ID type:', typeof user.id)
        console.log('   User ID length:', user.id.length)
        console.log()

        console.log('🎉 Login flow test completed!')

    } catch (error) {
        console.error('❌ Test failed!')
        console.error('Error:', error)

        if (error instanceof Error) {
            console.error('Message:', error.message)
            console.error('Stack:', error.stack)
        }

        process.exit(1)
    }
}

testLogin()
