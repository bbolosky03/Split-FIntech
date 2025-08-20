"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { onboardingSchema } from "@/lib/validations"
import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card"
import { CheckCircle, ChevronLeft, ChevronRight, Target, Shield, TrendingUp } from "lucide-react"

interface OnboardingFlowProps {
  onComplete?: () => void
}

const steps = [
  {
    id: 1,
    title: "Financial Overview",
    description: "Let's understand your current financial situation",
    icon: TrendingUp,
  },
  {
    id: 2,
    title: "Financial Goals",
    description: "What are you looking to achieve?",
    icon: Target,
  },
  {
    id: 3,
    title: "Risk Profile",
    description: "How do you prefer to manage risk?",
    icon: Shield,
  },
]

export function OnboardingFlow({ onComplete }: OnboardingFlowProps) {
  const [currentStep, setCurrentStep] = useState(1)
  const [isLoading, setIsLoading] = useState(false)

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(onboardingSchema),
    defaultValues: {
      monthlyIncome: 0,
      monthlyExpenses: 0,
      financialGoals: [],
      riskTolerance: "moderate",
      preferredCategories: [],
    },
  })

  const watchedValues = watch()

  const nextStep = () => {
    if (currentStep < steps.length) {
      setCurrentStep(currentStep + 1)
    }
  }

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
    }
  }

  const onSubmit = async (data: any) => {
    setIsLoading(true)
    try {
      // TODO: Implement actual onboarding submission
      console.log("Onboarding data:", data)
      await new Promise(resolve => setTimeout(resolve, 1000)) // Simulate API call
      onComplete?.()
    } catch (error) {
      console.error("Onboarding error:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Monthly Income & Expenses
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  {...register("monthlyIncome", { valueAsNumber: true })}
                  type="number"
                  label="Monthly Income"
                  placeholder="0.00"
                  error={errors.monthlyIncome?.message}
                />
                <Input
                  {...register("monthlyExpenses", { valueAsNumber: true })}
                  type="number"
                  label="Monthly Expenses"
                  placeholder="0.00"
                  error={errors.monthlyExpenses?.message}
                />
              </div>
            </div>
          </div>
        )
      case 2:
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Financial Goals
              </h3>
              <p className="text-gray-600 mb-4">
                Select all that apply to your financial journey
              </p>
              <div className="space-y-3">
                {[
                  "Save for emergency fund",
                  "Pay off debt",
                  "Save for retirement",
                  "Buy a home",
                  "Invest in stocks",
                  "Travel fund",
                  "Education fund",
                  "Start a business",
                ].map((goal) => (
                  <label key={goal} className="flex items-center space-x-3 cursor-pointer">
                    <input
                      type="checkbox"
                      value={goal}
                      {...register("financialGoals")}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-gray-700">{goal}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        )
      case 3:
        return (
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Risk Tolerance
              </h3>
              <p className="text-gray-600 mb-4">
                How do you prefer to approach financial decisions?
              </p>
              <div className="space-y-3">
                {[
                  { value: "conservative", label: "Conservative", description: "Prefer stable, low-risk options" },
                  { value: "moderate", label: "Moderate", description: "Balance between risk and return" },
                  { value: "aggressive", label: "Aggressive", description: "Comfortable with higher risk for higher returns" },
                ].map((option) => (
                  <label key={option.value} className="flex items-start space-x-3 cursor-pointer">
                    <input
                      type="radio"
                      value={option.value}
                      {...register("riskTolerance")}
                      className="mt-1 rounded-full border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <div>
                      <span className="text-gray-700 font-medium">{option.label}</span>
                      <p className="text-sm text-gray-500">{option.description}</p>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          </div>
        )
      default:
        return null
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-bold text-gray-900">
            Welcome to Split
          </CardTitle>
          <CardDescription className="text-gray-600">
            Let's set up your account in just a few steps
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* Progress Steps */}
          <div className="mb-8">
            <div className="flex items-center justify-between">
              {steps.map((step, index) => (
                <div key={step.id} className="flex items-center">
                  <div className="flex items-center justify-center w-10 h-10 rounded-full border-2 bg-white">
                    {currentStep > step.id ? (
                      <CheckCircle className="w-6 h-6 text-green-600" />
                    ) : currentStep === step.id ? (
                      <step.icon className="w-6 h-6 text-blue-600" />
                    ) : (
                      <span className="text-gray-400">{step.id}</span>
                    )}
                  </div>
                  {index < steps.length - 1 && (
                    <div className={`w-16 h-0.5 mx-2 ${
                      currentStep > step.id ? "bg-green-600" : "bg-gray-200"
                    }`} />
                  )}
                </div>
              ))}
            </div>
            <div className="mt-4 text-center">
              <h3 className="text-lg font-medium text-gray-900">
                {steps[currentStep - 1].title}
              </h3>
              <p className="text-gray-600">{steps[currentStep - 1].description}</p>
            </div>
          </div>

          {/* Step Content */}
          <form onSubmit={handleSubmit(onSubmit)}>
            {renderStepContent()}

            {/* Navigation */}
            <div className="flex justify-between mt-8">
              <Button
                type="button"
                variant="outline"
                onClick={prevStep}
                disabled={currentStep === 1}
                className="flex items-center"
              >
                <ChevronLeft className="w-4 h-4 mr-2" />
                Previous
              </Button>

              {currentStep < steps.length ? (
                <Button
                  type="button"
                  onClick={nextStep}
                  className="flex items-center"
                >
                  Next
                  <ChevronRight className="w-4 h-4 ml-2" />
                </Button>
              ) : (
                <Button 
                  type="submit"
                  className="w-full h-[52px]"
                  disabled={isLoading}
                >
                  {isLoading ? "Saving..." : "Complete Setup"}
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
