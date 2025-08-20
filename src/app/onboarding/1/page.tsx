"use client"

import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/Button"
import { CreditCard, Users, TrendingUp } from "lucide-react"

export default function OnboardingPage1() {
  const router = useRouter()

  const features = [
    {
      icon: <CreditCard className="w-6 h-6 text-brand-500" />,
      title: "Instant Splitting",
      description: "Split any expense in seconds"
    },
    {
      icon: <Users className="w-6 h-6 text-brand-500" />,
      title: "Group Management",
      description: "Organize expenses by trips, households, or events"
    },
    {
      icon: <TrendingUp className="w-6 h-6 text-brand-500" />,
      title: "Smart Tracking",
      description: "See who owes what at a glance"
    }
  ]

  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-6 py-8 space-y-8">
      {/* Hero Illustration */}
      <div className="w-[300px] h-[220px] bg-gradient-to-br from-brand-500/20 to-brand-600/20 rounded-xl flex items-center justify-center border border-brand-500/30">
        <div className="text-center space-y-3">
          <div className="w-16 h-16 bg-brand-500 rounded-full flex items-center justify-center mx-auto">
            <CreditCard className="w-8 h-8 text-ink-on" />
          </div>
          <p className="text-brand-500 font-medium">SplitPay</p>
        </div>
      </div>

      {/* Main Content */}
      <div className="text-center space-y-6 max-w-md">
        <h1 className="text-3xl font-semibold text-ink-on leading-tight">
          Pay Once, Split Instantly
        </h1>
        <p className="text-base text-ink-sub leading-6">
          One person pays—SplitPay automatically splits and requests/charges everyone else.
        </p>
      </div>

      {/* Feature Highlights */}
      <div className="space-y-4 max-w-md">
        {features.map((feature, index) => (
          <div key={index} className="flex items-start space-x-4 p-4 bg-ink-soft/30 rounded-lg">
            <div className="flex-shrink-0">
              {feature.icon}
            </div>
            <div className="text-left">
              <h3 className="font-semibold text-ink-on">{feature.title}</h3>
              <p className="text-sm text-ink-sub">{feature.description}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Action Buttons */}
      <div className="space-y-4 w-full max-w-md">
        <Button
          onClick={() => router.push("/onboarding/2")}
          className="w-full h-14 text-lg font-medium"
        >
          Next
        </Button>
        
        <div className="text-center">
          <button
            onClick={() => router.push("/auth")}
            className="text-sm text-ink-sub hover:text-ink-on transition-colors"
          >
            Skip
          </button>
        </div>
      </div>

      {/* Progress Indicator */}
      <div className="flex items-center space-x-2">
        <div className="w-2 h-2 bg-brand-500 rounded-full"></div>
        <div className="w-2 h-2 bg-ink-sub rounded-full"></div>
        <div className="w-2 h-2 bg-ink-sub rounded-full"></div>
        <div className="w-2 h-2 bg-ink-sub rounded-full"></div>
      </div>
    </div>
  )
}
