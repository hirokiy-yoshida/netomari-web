/**
 * Salesforceからリフレッシュトークンを取得するスクリプト
 * 
 * 実行方法:
 * 1. ブラウザで認証URLにアクセス
 * 2. 認証後、リダイレクトURLからcodeパラメータを取得
 * 3. そのcodeをこのスクリプトに渡して実行
 */

import dotenv from 'dotenv'
import path from 'path'
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') })

import jsforce from 'jsforce'

const loginUrl = process.env.SALESFORCE_LOGIN_URL || 'https://login.salesforce.com'
const clientId = process.env.SALESFORCE_CLIENT_ID
const clientSecret = process.env.SALESFORCE_CLIENT_SECRET
const redirectUri = 'http://localhost:3000/api/auth/callback/salesforce'

if (!clientId || !clientSecret) {
    console.error('❌ SALESFORCE_CLIENT_ID and SALESFORCE_CLIENT_SECRET must be set in .env.local')
    process.exit(1)
}

const oauth2 = new jsforce.OAuth2({
    loginUrl,
    clientId,
    clientSecret,
    redirectUri,
})

async function getRefreshToken(authorizationCode: string) {
    try {
        const tokenResponse = await oauth2.requestToken(authorizationCode)

        console.log('\n✅ Successfully obtained tokens!\n')
        console.log('='.repeat(80))
        console.log('Add these to your .env.local file:')
        console.log('='.repeat(80))
        console.log('')
        console.log(`SALESFORCE_INSTANCE_URL=${tokenResponse.instance_url}`)
        console.log(`SALESFORCE_ACCESS_TOKEN=${tokenResponse.access_token}`)
        console.log(`SALESFORCE_REFRESH_TOKEN=${tokenResponse.refresh_token}`)
        console.log('')
        console.log('='.repeat(80))

    } catch (error) {
        console.error('❌ Failed to get tokens:', error)
        process.exit(1)
    }
}

// コマンドライン引数からauthorization codeを取得
const authCode = process.argv[2]

if (!authCode) {
    console.log('\n' + '='.repeat(80))
    console.log('Salesforce Refresh Token取得スクリプト')
    console.log('='.repeat(80))
    console.log('\nStep 1: 以下のURLをブラウザで開いて認証してください:\n')
    console.log(oauth2.getAuthorizationUrl({ scope: 'api refresh_token offline_access' }))
    console.log('\nStep 2: 認証後のリダイレクトURLから "code" パラメータをコピー')
    console.log('        例: http://localhost:3000/...?code=XXXXX の XXXXX 部分')
    console.log('\nStep 3: 以下のコマンドでこのスクリプトを再実行:\n')
    console.log('npx tsx scripts/get-refresh-token.ts <コピーしたcode>\n')
    console.log('='.repeat(80))
} else {
    console.log('Authorization codeを使用してトークンを取得中...\n')
    getRefreshToken(authCode)
}
