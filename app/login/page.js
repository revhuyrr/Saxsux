'use client'

import Link from 'next/link'
import AuthForm from '@components/AuthForm'

export default function LoginPage() {
  return (
    <div className="cx-light-legacy min-h-screen flex flex-col items-center justify-center px-4">
      <AuthForm type="login" />
      
      <p className="mt-6 text-sm text-gray-500">
        No account?{' '}
        <Link href="/signup" className="text-pink-700 hover:underline">
          Sign up
        </Link>
      </p>
    </div>
  )
}
