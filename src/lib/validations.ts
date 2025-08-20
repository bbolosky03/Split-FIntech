import { z } from "zod"

export const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
})

export const signupSchema = z.object({
  firstName: z.string().min(2, "First name must be at least 2 characters"),
  lastName: z.string().min(2, "Last name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
})

export const onboardingSchema = z.object({
  monthlyIncome: z.number().min(0, "Monthly income must be positive"),
  monthlyExpenses: z.number().min(0, "Monthly expenses must be positive"),
  financialGoals: z.array(z.string()).min(1, "Please select at least one goal"),
  riskTolerance: z.enum(["conservative", "moderate", "aggressive"]),
  preferredCategories: z.array(z.string()).optional(),
})

export const expenseGroupSchema = z.object({
  name: z.string().min(2, "Group name must be at least 2 characters"),
  description: z.string().optional(),
  members: z.array(z.string()).min(2, "Group must have at least 2 members"),
})

export const transactionSchema = z.object({
  amount: z.number().positive("Amount must be positive"),
  description: z.string().min(1, "Description is required"),
  category: z.string().min(1, "Category is required"),
  date: z.date(),
  splitWith: z.array(z.string()).optional(),
})
