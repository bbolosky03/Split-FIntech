"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { signupSchema } from "@/lib/validations"
import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card"
import { Eye, EyeOff, Mail, Lock, User, UserCheck } from "lucide-react"

interface SignupFormProps {
  onSuccess?: () => void
  onSwitchToLogin?: () => void
}

export function SignupForm({ onSuccess, onSwitchToLogin }: SignupFormProps) {
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(signupSchema),
  })

  const onSubmit = async (data: any) => {
    setIsLoading(true)
    try {
      // TODO: Implement actual signup logic
      console.log("Signup data:", data)
      await new Promise(resolve => setTimeout(resolve, 1000)) // Simulate API call
      onSuccess?.()
    } catch (error) {
      console.error("Signup error:", error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader className="text-center space-y-2">
        <CardTitle className="text-2xl font-semibold text-ink-on">
          Create account
        </CardTitle>
        <CardDescription className="text-ink-sub">
          Join SplitPay and start managing your finances
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="relative">
              <User className="absolute left-4 top-4 h-5 w-5 text-ink-sub" />
              <Input
                {...register("firstName")}
                type="text"
                placeholder="First name"
                className="pl-12 h-[52px]"
                error={errors.firstName?.message?.toString()}
              />
            </div>
            <div className="relative">
              <UserCheck className="absolute left-4 top-4 h-5 w-5 text-ink-sub" />
              <Input
                {...register("lastName")}
                type="text"
                placeholder="Last name"
                className="pl-12 h-[52px]"
                error={errors.lastName?.message?.toString()}
              />
            </div>
          </div>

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
              placeholder="Create a password"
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

          <div className="relative">
            <Lock className="absolute left-4 top-4 h-5 w-5 text-ink-sub" />
            <Input
              {...register("confirmPassword")}
              type={showConfirmPassword ? "text" : "password"}
              placeholder="Confirm password"
              className="pl-12 pr-12 h-[52px]"
              error={errors.confirmPassword?.message?.toString()}
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-4 top-4 text-ink-sub hover:text-ink-on transition-colors"
            >
              {showConfirmPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
            </button>
          </div>

          <Button 
            type="submit"
            className="w-full h-[52px]"
            disabled={isLoading}
          >
            {isLoading ? "Creating Account..." : "Create Account"}
          </Button>
        </form>

        <div className="text-center space-y-4">
          <p className="text-sm text-ink-sub">
            Already have an account?{" "}
            <button
              type="button"
              onClick={onSwitchToLogin}
              className="text-brand-400 hover:text-brand-300 font-medium transition-colors"
            >
              Sign in
            </button>
          </p>

          <p className="text-xs text-ink-sub">
            By creating an account, you agree to our{" "}
            <button className="text-brand-400 hover:text-brand-300 transition-colors">Terms of Service</button>
            {" "}and{" "}
            <button className="text-brand-400 hover:text-brand-300 transition-colors">Privacy Policy</button>
          </p>
        </div>
      </CardContent>
    </Card>
  )
}
