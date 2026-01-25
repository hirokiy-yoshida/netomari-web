import { Connection, OAuth2 } from 'jsforce'

let connection: Connection | null = null

export function getSalesforceClient(): Connection {
    if (connection) {
        return connection
    }

    const instanceUrl = process.env.SALESFORCE_INSTANCE_URL
    const accessToken = process.env.SALESFORCE_ACCESS_TOKEN

    if (!instanceUrl || !accessToken) {
        throw new Error('Salesforce credentials not configured. Please set SALESFORCE_INSTANCE_URL and SALESFORCE_ACCESS_TOKEN in .env.local')
    }

    connection = new Connection({
        instanceUrl,
        accessToken,
    })

    return connection
}

// OAuth2を使用したリフレッシュトークン対応版
export function getSalesforceClientWithOAuth(): Connection {
    if (connection) {
        return connection
    }

    const loginUrl = process.env.SALESFORCE_LOGIN_URL
    const clientId = process.env.SALESFORCE_CLIENT_ID
    const clientSecret = process.env.SALESFORCE_CLIENT_SECRET
    const instanceUrl = process.env.SALESFORCE_INSTANCE_URL
    const accessToken = process.env.SALESFORCE_ACCESS_TOKEN
    const refreshToken = process.env.SALESFORCE_REFRESH_TOKEN

    if (!loginUrl || !clientId || !clientSecret || !instanceUrl || !accessToken) {
        throw new Error('Salesforce OAuth credentials not configured')
    }

    const oauth2 = new OAuth2({
        loginUrl,
        clientId,
        clientSecret,
    })

    connection = new Connection({
        oauth2,
        instanceUrl,
        accessToken,
        refreshToken,
    })

    // トークン自動更新時のイベントハンドラ
    connection.on('refresh', (accessToken: string) => {
        console.log('Salesforce access token refreshed')
        console.log('New Access Token:', accessToken)
        // 注意: 本番環境では新しいアクセストークンを安全に保存する必要があります
    })

    return connection
}

// 接続テスト
export async function testSalesforceConnection(): Promise<boolean> {
    try {
        const conn = getSalesforceClient()

        // ユーザー情報を取得してテスト
        const identity = await conn.identity()
        console.log('✅ Salesforce connection successful!')
        console.log('User ID:', identity.user_id)
        console.log('Organization ID:', identity.organization_id)
        console.log('Username:', identity.username)

        return true
    } catch (error) {
        console.error('❌ Salesforce connection failed:', error)
        return false
    }
}

// カスタムオブジェクトへのクエリテスト
export async function testCustomObjectQuery(objectName: string): Promise<boolean> {
    try {
        const conn = getSalesforceClient()
        const result = await conn.query(`SELECT Id, Name FROM ${objectName} LIMIT 5`)

        console.log(`✅ Query to ${objectName} successful!`)
        console.log(`Total records: ${result.totalSize}`)
        console.log('Records:', result.records)

        return true
    } catch (error) {
        console.error(`❌ Query to ${objectName} failed:`, error)
        return false
    }
}
