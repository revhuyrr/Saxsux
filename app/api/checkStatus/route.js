import { db } from '@lib/firebaseAdmin'
import { getAuthenticatedUid } from '@lib/requestAuth'

export async function POST(req) {
  try {
    const { animeId } = await req.json()
    const uid = await getAuthenticatedUid(req)

    if (!uid || animeId == null) {
      return new Response(JSON.stringify({ status: null }), { status: 400 })
    }

    const docRef = db.collection('watchlists').doc(uid)
    const docSnap = await docRef.get()

    if (!docSnap.exists) {
      return new Response(JSON.stringify({ status: null }), { status: 200 })
    }

    const data = docSnap.data()
    const allLists = ['watching', 'planning', 'completed', 'dropped']

    for (const list of allLists) {
      const listItems = data[list] || []
      const found = listItems.some(item => Number(item.animeId) === Number(animeId))
      if (found) {
        return new Response(JSON.stringify({ status: list }), { status: 200 })
      }
    }

    return new Response(JSON.stringify({ status: null }), { status: 200 })
  } catch (err) {
    console.error('Error checking watchlist status:', err)
    return new Response(JSON.stringify({ status: null }), { status: 500 })
  }
}
