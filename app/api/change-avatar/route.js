import { db } from '@lib/firebaseAdmin'
import { NextResponse } from 'next/server'
import { getAuthenticatedUid } from '@lib/requestAuth'

export async function POST(req) {
  try {
    const { avatar } = await req.json()
    const uid = await getAuthenticatedUid(req)
    if (!uid) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    if (typeof avatar !== 'string' || avatar.length > 2048) {
      return NextResponse.json({ error: 'Invalid avatar URL' }, { status: 400 })
    }

    await db.collection('users').doc(uid).update({ avatar })

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error('[AVATAR_UPDATE_ERROR]', err)
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
