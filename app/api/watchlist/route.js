import { db } from '@lib/firebaseAdmin'
import { getAuthenticatedUid } from '@lib/requestAuth'

export async function GET(req) {
  try {
    const uid = await getAuthenticatedUid(req)
    if (!uid) {
      return new Response(JSON.stringify({ message: 'Unauthorized' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' }
      })
    }

    const userWatchlistRef = db.collection('watchlists').doc(uid)
    const docSnap = await userWatchlistRef.get()

    if (!docSnap.exists) {
      return new Response(JSON.stringify({ message: 'No watchlist found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      })
    }

    const data = docSnap.data()

    return new Response(JSON.stringify({ watchlist: data }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    })
  } catch (error) {
    console.error('Error fetching watchlist:', error)
    return new Response(JSON.stringify({ message: 'Error fetching from Firestore' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    })
  }
}
