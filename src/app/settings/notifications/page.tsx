"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card"
import { Button } from "@/components/ui/Button"
import { Badge } from "@/components/ui/Badge"
import { Bell, Mail, Smartphone, MessageSquare, CreditCard, Users, Shield, Clock } from "lucide-react"

export default function NotificationsPage() {
  const [notificationSettings, setNotificationSettings] = useState({
    // General notifications
    push: true,
    email: true,
    sms: false,
    
    // Transaction notifications
    paymentReceived: true,
    paymentSent: true,
    expenseAdded: true,
    expenseSettled: true,
    
    // Social notifications
    friendRequest: true,
    groupInvite: true,
    reminder: true,
    
    // Security notifications
    loginAlert: true,
    passwordChange: true,
    suspiciousActivity: true,
    
    // Marketing notifications
    promotions: false,
    tips: true,
    updates: true
  })

  const [quietHours, setQuietHours] = useState({
    enabled: true,
    start: "22:00",
    end: "08:00"
  })

  const handleToggle = (key: string) => {
    setNotificationSettings(prev => ({ ...prev, [key]: !prev[key as keyof typeof prev] }))
  }

  const handleQuietHoursToggle = () => {
    setQuietHours(prev => ({ ...prev, enabled: !prev.enabled }))
  }

  const notificationCategories = [
    {
      title: "General",
      icon: Bell,
      settings: [
        { key: "push", label: "Push Notifications", description: "Receive notifications on your device" },
        { key: "email", label: "Email Notifications", description: "Get updates via email" },
        { key: "sms", label: "SMS Notifications", description: "Receive text message alerts" }
      ]
    },
    {
      title: "Transactions",
      icon: CreditCard,
      settings: [
        { key: "paymentReceived", label: "Payment Received", description: "When someone pays you back" },
        { key: "paymentSent", label: "Payment Sent", description: "When you send money to someone" },
        { key: "expenseAdded", label: "Expense Added", description: "When a new expense is added to a group" },
        { key: "expenseSettled", label: "Expense Settled", description: "When a group expense is fully settled" }
      ]
    },
    {
      title: "Social",
      icon: Users,
      settings: [
        { key: "friendRequest", label: "Friend Requests", description: "When someone wants to connect" },
        { key: "groupInvite", label: "Group Invites", description: "When invited to join a group" },
        { key: "reminder", label: "Payment Reminders", description: "Gentle reminders for pending payments" }
      ]
    },
    {
      title: "Security",
      icon: Shield,
      settings: [
        { key: "loginAlert", label: "Login Alerts", description: "When your account is accessed" },
        { key: "passwordChange", label: "Password Changes", description: "When your password is updated" },
        { key: "suspiciousActivity", label: "Suspicious Activity", description: "Unusual account activity alerts" }
      ]
    },
    {
      title: "Marketing",
      icon: MessageSquare,
      settings: [
        { key: "promotions", label: "Promotions & Deals", description: "Special offers and discounts" },
        { key: "tips", label: "Tips & Tricks", description: "Helpful financial advice" },
        { key: "updates", label: "App Updates", description: "New features and improvements" }
      ]
    }
  ]

  return (
    <div className="flex flex-col px-6 py-8 space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <h1 className="text-2xl font-semibold text-ink-on">Notifications</h1>
        <p className="text-ink-sub">Customize how and when you receive notifications</p>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg text-ink-on">Quick Actions</CardTitle>
          <CardDescription className="text-ink-sub">
            Manage all notifications at once
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <Button 
              variant="outline" 
              className="h-12"
              onClick={() => {
                const newSettings = Object.keys(notificationSettings).reduce((acc, key) => {
                  acc[key as keyof typeof notificationSettings] = true
                  return acc
                }, {} as typeof notificationSettings)
                setNotificationSettings(newSettings)
              }}
            >
              Enable All
            </Button>
            <Button 
              variant="outline" 
              className="h-12"
              onClick={() => {
                const newSettings = Object.keys(notificationSettings).reduce((acc, key) => {
                  acc[key as keyof typeof notificationSettings] = false
                  return acc
                }, {} as typeof notificationSettings)
                setNotificationSettings(newSettings)
              }}
            >
              Disable All
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Notification Categories */}
      {notificationCategories.map((category) => {
        const Icon = category.icon
        return (
          <Card key={category.title}>
            <CardHeader>
              <div className="flex items-center space-x-3">
                <Icon className="w-6 h-6 text-brand-500" />
                <CardTitle className="text-lg text-ink-on">{category.title}</CardTitle>
              </div>
              <CardDescription className="text-ink-sub">
                {category.title === "General" && "Basic notification preferences"}
                {category.title === "Transactions" && "Payment and expense alerts"}
                {category.title === "Social" && "Friend and group activity"}
                {category.title === "Security" && "Account security alerts"}
                {category.title === "Marketing" && "Promotional content and tips"}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {category.settings.map((setting) => (
                <div key={setting.key} className="flex items-center justify-between">
                  <div className="flex-1">
                    <p className="font-medium text-ink-on">{setting.label}</p>
                    <p className="text-sm text-ink-sub">{setting.description}</p>
                  </div>
                  <div className="flex items-center space-x-3">
                    {notificationSettings[setting.key as keyof typeof notificationSettings] && (
                      <Badge variant="success" size="sm">Active</Badge>
                    )}
                    <button
                      onClick={() => handleToggle(setting.key)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                        notificationSettings[setting.key as keyof typeof notificationSettings] 
                          ? 'bg-brand-500' 
                          : 'bg-ink-sub/30'
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-ink-on transition-transform ${
                          notificationSettings[setting.key as keyof typeof notificationSettings] 
                            ? 'translate-x-6' 
                            : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        )
      })}

      {/* Quiet Hours */}
      <Card>
        <CardHeader>
          <div className="flex items-center space-x-3">
            <Clock className="w-6 h-6 text-brand-500" />
            <CardTitle className="text-lg text-ink-on">Quiet Hours</CardTitle>
          </div>
          <CardDescription className="text-ink-sub">
            Set times when you don't want to be disturbed
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-ink-on">Enable Quiet Hours</p>
              <p className="text-sm text-ink-sub">Pause non-urgent notifications during specific times</p>
            </div>
            <button
              onClick={handleQuietHoursToggle}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                quietHours.enabled ? 'bg-brand-500' : 'bg-ink-sub/30'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-ink-on transition-transform ${
                  quietHours.enabled ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          {quietHours.enabled && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-ink-on mb-2">Start Time</label>
                <input
                  type="time"
                  value={quietHours.start}
                  onChange={(e) => setQuietHours(prev => ({ ...prev, start: e.target.value }))}
                  className="w-full rounded-lg border-2 bg-ink-soft px-4 py-3 text-ink-on border-ink-sub focus:border-brand-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-ink-on mb-2">End Time</label>
                <input
                  type="time"
                  value={quietHours.end}
                  onChange={(e) => setQuietHours(prev => ({ ...prev, end: e.target.value }))}
                  className="w-full rounded-lg border-2 bg-ink-soft px-4 py-3 text-ink-on border-ink-sub focus:border-brand-500 focus:outline-none"
                />
              </div>
            </div>
          )}

          {quietHours.enabled && (
            <div className="p-4 bg-brand-500/10 rounded-lg border border-brand-500/20">
              <p className="text-sm text-brand-500">
                ✓ Quiet hours are active from {quietHours.start} to {quietHours.end}. 
                Only urgent security notifications will break through during this time.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Notification Preview */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg text-ink-on">Notification Preview</CardTitle>
          <CardDescription className="text-ink-sub">
            See how your notifications will look
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="p-4 bg-ink-soft/50 rounded-lg border border-ink-sub/20">
            <div className="flex items-start space-x-3">
              <div className="w-10 h-10 bg-brand-500/20 rounded-full flex items-center justify-center">
                <CreditCard className="w-5 h-5 text-brand-500" />
              </div>
              <div className="flex-1">
                <p className="font-medium text-ink-on">Payment Received</p>
                <p className="text-sm text-ink-sub">Sarah paid you back $25.00 for dinner</p>
                <p className="text-xs text-ink-sub mt-1">2 minutes ago</p>
              </div>
            </div>
          </div>
          
          <div className="p-4 bg-ink-soft/50 rounded-lg border border-ink-sub/20">
            <div className="flex items-start space-x-3">
              <div className="w-10 h-10 bg-success/20 rounded-full flex items-center justify-center">
                <Users className="w-5 h-5 text-success" />
              </div>
              <div className="flex-1">
                <p className="font-medium text-ink-on">Group Invite</p>
                <p className="text-sm text-ink-sub">Mike invited you to join "Weekend Trip"</p>
                <p className="text-xs text-ink-sub mt-1">5 minutes ago</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Save Button */}
      <div className="pt-4">
        <Button className="w-full h-14 text-lg font-medium">
          Save Notification Settings
        </Button>
      </div>
    </div>
  )
}
