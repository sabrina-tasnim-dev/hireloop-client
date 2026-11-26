"use client"

import { useState, type FormEvent } from "react"

import { AuthCard } from "@/components/auth/auth-card"
import {
  CollectedData,
  Field,
  PasswordField,
} from "@/components/auth/form-fields"
import { Button } from "@/components/ui/button"
import { useSearchParams } from "next/navigation"
import { authClient } from "@/lib/auth-client"

type SignInFormProps = {
  onSubmit?: (data: Record<string, string>) => void | Promise<void>
}

export function SignInForm({ onSubmit }: SignInFormProps) {
  const [submitted, setSubmitted] = useState<Record<string, string> | null>(
    null
  )

  const searchParams = useSearchParams()
  const redirectTo = searchParams.get("redirectTo") ?? "/"

  async function handleSignIn(data: Record<string, string>) {
    const { error } = await authClient.signIn.email({
      email: data.email,
      password: data.password,
      rememberMe: true,
      callbackURL: redirectTo,
    })

    if (error) {
      throw new Error(error.message ?? "Failed to sign in")
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const formData = new FormData(event.currentTarget)
    const data: Record<string, string> = {}
    formData.forEach((value, key) => {
      data[key] = String(value)
    })

    console.log("Sign-in form data:", data)
    setSubmitted(data)

    await handleSignIn(data)
    await onSubmit?.(data)
  }

  return (
    <AuthCard mode="sign-in">
      <form onSubmit={handleSubmit} className="mt-6 flex flex-col gap-4">
        <Field
          label="Email"
          type="email"
          name="email"
          placeholder="you@example.com"
          autoComplete="email"
          required
        />
        <PasswordField
          label="Password"
          name="password"
          placeholder="Enter your password"
          autoComplete="current-password"
          required
        />

        <Button
          type="submit"
          variant="brand"
          className="mt-1 h-11 w-full rounded-xl"
        >
          Sign In
        </Button>
      </form>

      {submitted && <CollectedData data={submitted} />}
    </AuthCard>
  )
}
