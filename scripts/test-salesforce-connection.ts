import { config } from 'dotenv'
import { getSalesforceClient } from '../lib/salesforce/client'

// Load environment variables from .env.local
config({ path: '.env.local' })

async function testSalesforceConnection() {
    console.log('🔍 Testing Salesforce connection...\n')

    try {
        const sf = getSalesforceClient()

        // 1. Test basic connection
        console.log('1️⃣ Testing basic identity...')
        const identity = await sf.identity()
        console.log('✅ Connection successful!')
        console.log('   User ID:', identity.user_id)
        console.log('   Organization ID:', identity.organization_id)
        console.log('   Username:', identity.username)
        console.log()

        // 2. Test User__c object query
        console.log('2️⃣ Testing User__c object query...')
        const userQuery = await sf.query(`
      SELECT Id, Email__c, FirstName__c, LastName__c, CreatedDate
      FROM User__c
      LIMIT 5
    `)
        console.log(`✅ Query successful! Found ${userQuery.totalSize} users`)
        if (userQuery.records.length > 0) {
            console.log('   Sample records:')
            userQuery.records.forEach((record: any, index: number) => {
                console.log(`   ${index + 1}. ${record.Email__c} - ${record.FirstName__c} ${record.LastName__c}`)
            })
        }
        console.log()

        // 3. Test finding specific user
        console.log('3️⃣ Testing findByEmail for test_unique_99@example.com...')
        const testUserQuery = await sf.query(`
      SELECT Id, Email__c, PasswordHash__c, FirstName__c, LastName__c,
             PhoneNumber__c, DateOfBirth__c, PostalCode__c,
             Prefecture__c, City__c, Address__c, Building__c,
             Rank__c, CreatedDate, LastModifiedDate
      FROM User__c
      WHERE Email__c = 'test_unique_99@example.com'
      LIMIT 1
    `)

        if (testUserQuery.records.length > 0) {
            console.log('✅ Test user found!')
            const user = testUserQuery.records[0]
            console.log('   User details:')
            console.log('   - ID:', user.Id)
            console.log('   - Email:', user.Email__c)
            console.log('   - Name:', user.FirstName__c, user.LastName__c)
            console.log('   - Has password hash:', !!user.PasswordHash__c)
            console.log('   - Created:', user.CreatedDate)
        } else {
            console.log('❌ Test user not found!')
        }
        console.log()

        // 4. Test object describe
        console.log('4️⃣ Testing User__c object describe...')
        const describe = await sf.sobject('User__c').describe()
        console.log('✅ Object describe successful!')
        console.log('   Label:', describe.label)
        console.log('   API Name:', describe.name)
        console.log('   Fields count:', describe.fields.length)
        console.log()

        console.log('🎉 All tests passed!')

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

testSalesforceConnection()
