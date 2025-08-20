"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { loginSchema } from "@/lib/validations"
import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card"
import { Eye, EyeOff, Mail, Lock } from "lucide-react"

interface LoginFormProps {
  onSuccess?: () => void
  onSwitchToSignup?: () => void
}

export function LoginForm({ onSuccess, onSwitchToSignup }: LoginFormProps) {
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
  })

  const onSubmit = async (data: any) => {
    setIsLoading(true)
    try {
      // TODO: Implement actual login logic
      console.log("Login data:", data)
      await new Promise(resolve => setTimeout(resolve, 1000)) // Simulate API call
      onSuccess?.()
    } catch (error) {
      console.error("Login error:", error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader className="text-center space-y-2">
        <CardTitle className="text-2xl font-semibold text-ink-on">
          Welcome back
        </CardTitle>
        <CardDescription className="text-ink-sub">
          Sign in to your SplitPay account
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="relative">
            <Mail className="absolute left-4 top-4 h-5 w-5 text-ink-sub" />
            <Input
              {...register("email")}
              type="email"
              placeholder="Enter your email"
              className="pl-12 h-[52px]"
              error={errors.email?.message?.toString()}
            />
          </div>
          
          <div className="relative">
            <Lock className="absolute left-4 top-4 h-5 w-5 text-ink-sub" />
            <Input
              {...register("password")}
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              className="pl-12 pr-12 h-[52px]"
              error={errors.password?.message?.toString()}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-4 text-ink-sub hover:text-ink-on transition-colors"
            >
              {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
            </button>
          </div>

          <Button 
            type="submit"
            className="w-full h-[52px]"
            disabled={isLoading}
          >
            {isLoading ? "Signing in..." : "Sign In"}
          </Button>
        </form>

        <div className="text-center space-y-4">
          <p className="text-sm text-ink-sub">
            Don't have an account?{" "}
            <button
              type="button"
              onClick={onSwitchToSignup}
              className="text-brand-400 hover:text-brand-300 font-medium transition-colors"
            >
              Sign up
            </button>
          </p>

          <button
            type="button"
            className="text-sm text-ink-sub hover:text-ink-on transition-colors"
          >
            Forgot your password?
          </button>
        </div>
      </CardContent>
    </Card>
  )
}
