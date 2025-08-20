"use client"

import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card"
import { Button } from "@/components/ui/Button"
import { ArrowRight, CreditCard, User, Shield, Bell, HelpCircle, Settings } from "lucide-react"

export default function SettingsPage() {
  const router = useRouter()

  const settingsSections = [
    {
      title: "Profile",
      description: "Personal information, avatar, preferences",
      icon: Settings,
      href: "/settings/profile",
      color: "text-brand-500"
    },
    {
      title: "Security",
      description: "Password, 2FA, login history",
      icon: Shield,
      href: "/settings/security",
      color: "text-brand-500"
    },
    {
      title: "Payment Methods",
      description: "Cards, bank accounts, wallets",
      icon: CreditCard,
      href: "/settings/payment-methods",
      color: "text-brand-500"
    },
    {
      title: "Notifications",
      description: "Push notifications, email preferences",
      icon: Bell,
      href: "/settings/notifications",
      color: "text-brand-500"
    },
    {
      title: "Help & Support",
      description: "FAQ, contact support, tutorials",
      icon: HelpCircle,
      href: "/settings/support",
      color: "text-brand-500"
    }
  ]

  return (
    <div className="flex flex-col px-6 py-8 space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="w-16 h-16 bg-brand-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
          <Settings className="w-8 h-8 text-brand-500" />
        </div>
        <h1 className="text-2xl font-semibold text-ink-on">Settings</h1>
        <p className="text-ink-sub">Manage your account and preferences</p>
      </div>

      {/* Settings Sections */}
      <div className="space-y-4">
        {settingsSections.map((section) => {
          const Icon = section.icon
          return (
            <div
              key={section.title}
              className="cursor-pointer hover:shadow-lg transition-all duration-200 hover:scale-[1.02]"
              onClick={() => router.push(section.href)}
            >
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className={`w-12 h-12 bg-brand-500/10 rounded-xl flex items-center justify-center ${section.color}`}>
                        <Icon className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-ink-on">{section.title}</h3>
                        <p className="text-ink-sub">{section.description}</p>
                      </div>
                    </div>
                    <ArrowRight className="w-5 h-5 text-ink-sub" />
                  </div>
                </CardContent>
              </Card>
            </div>
          )
        })}
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg text-ink-on">Quick Actions</CardTitle>
          <CardDescription className="text-ink-sub">
            Common settings and actions
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button variant="outline" className="w-full h-12">
            Export Data
          </Button>
          <Button variant="outline" className="w-full h-12">
            Change Password
          </Button>
          <Button variant="outline" className="w-full h-12 text-danger hover:text-danger">
            Delete Account
          </Button>
        </CardContent>
      </Card>

      {/* App Info */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg text-ink-on">App Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-ink-sub">Version</span>
            <span className="text-ink-on">1.0.0</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-ink-sub">Build</span>
            <span className="text-ink-on">2024.08.16</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-ink-sub">Platform</span>
            <span className="text-ink-on">iOS / Android</span>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
