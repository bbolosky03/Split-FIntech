"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card"
import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"
import { Badge } from "@/components/ui/Badge"
import { User, Mail, Phone, MapPin, Camera, Shield, Bell } from "lucide-react"

export default function ProfilePage() {
  const [profile, setProfile] = useState({
    firstName: "John",
    lastName: "Doe",
    email: "john.doe@example.com",
    phone: "+1 (555) 123-4567",
    location: "San Francisco, CA",
    timezone: "PST (UTC-8)",
    language: "English",
    currency: "USD"
  })

  const [notifications, setNotifications] = useState({
    email: true,
    push: true,
    sms: false,
    marketing: false
  })

  const handleInputChange = (field: string, value: string) => {
    setProfile(prev => ({ ...prev, [field]: value }))
  }

  const handleNotificationToggle = (type: string) => {
    setNotifications(prev => ({ ...prev, [type]: !prev[type as keyof typeof prev] }))
  }

  return (
    <div className="flex flex-col px-6 py-8 space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <h1 className="text-2xl font-semibold text-ink-on">Profile & Account</h1>
        <p className="text-ink-sub">Manage your personal information and preferences</p>
      </div>

      {/* Profile Picture */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg text-ink-on">Profile Picture</CardTitle>
          <CardDescription className="text-ink-sub">
            Update your profile photo
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center space-x-4">
            <div className="relative">
              <div className="w-20 h-20 bg-gradient-to-br from-brand-500 to-brand-600 rounded-full flex items-center justify-center">
                <User className="w-10 h-10 text-ink-on" />
              </div>
              <button className="absolute -bottom-1 -right-1 w-6 h-6 bg-brand-500 rounded-full flex items-center justify-center hover:bg-brand-600 transition-colors">
                <Camera className="w-3 h-3 text-ink-on" />
              </button>
            </div>
            <div className="flex-1">
              <p className="text-sm text-ink-sub mb-2">Upload a new photo</p>
              <Button variant="outline" size="sm">Choose Photo</Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Personal Information */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg text-ink-on">Personal Information</CardTitle>
          <CardDescription className="text-ink-sub">
            Update your basic information
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="First Name"
              value={profile.firstName}
              onChange={(e) => handleInputChange("firstName", e.target.value)}
            />
            <Input
              label="Last Name"
              value={profile.lastName}
              onChange={(e) => handleInputChange("lastName", e.target.value)}
            />
          </div>
          <Input
            label="Email"
            type="email"
            value={profile.email}
            onChange={(e) => handleInputChange("email", e.target.value)}
          />
          <Input
            label="Phone"
            value={profile.phone}
            onChange={(e) => handleInputChange("phone", e.target.value)}
          />
          <Input
            label="Location"
            value={profile.location}
            onChange={(e) => handleInputChange("location", e.target.value)}
          />
        </CardContent>
      </Card>

      {/* Preferences */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg text-ink-on">Preferences</CardTitle>
          <CardDescription className="text-ink-sub">
            Customize your app experience
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-ink-on mb-2">Language</label>
              <select 
                value={profile.language}
                onChange={(e) => handleInputChange("language", e.target.value)}
                className="w-full rounded-lg border-2 bg-ink-soft px-4 py-3 text-ink-on border-ink-sub focus:border-brand-500 focus:outline-none"
              >
                <option value="English">English</option>
                <option value="Spanish">Spanish</option>
                <option value="French">French</option>
                <option value="German">German</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-ink-on mb-2">Currency</label>
              <select 
                value={profile.currency}
                onChange={(e) => handleInputChange("currency", e.target.value)}
                className="w-full rounded-lg border-2 bg-ink-soft px-4 py-3 text-ink-on border-ink-sub focus:border-brand-500 focus:outline-none"
              >
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
                <option value="CAD">CAD (C$)</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-ink-on mb-2">Timezone</label>
            <select 
              value={profile.timezone}
              onChange={(e) => handleInputChange("timezone", e.target.value)}
              className="w-full rounded-lg border-2 bg-ink-soft px-4 py-3 text-ink-on border-ink-sub focus:border-brand-500 focus:outline-none"
            >
              <option value="PST (UTC-8)">PST (UTC-8)</option>
              <option value="MST (UTC-7)">MST (UTC-7)</option>
              <option value="CST (UTC-6)">CST (UTC-6)</option>
              <option value="EST (UTC-5)">EST (UTC-5)</option>
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Notification Preferences */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg text-ink-on">Notification Preferences</CardTitle>
          <CardDescription className="text-ink-sub">
            Choose how you want to be notified
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {Object.entries(notifications).map(([key, value]) => (
            <div key={key} className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Bell className="w-5 h-5 text-brand-500" />
                <div>
                  <p className="font-medium text-ink-on capitalize">{key}</p>
                  <p className="text-sm text-ink-sub">
                    {key === 'email' && 'Receive email notifications'}
                    {key === 'push' && 'Receive push notifications'}
                    {key === 'sms' && 'Receive SMS notifications'}
                    {key === 'marketing' && 'Receive marketing updates'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => handleNotificationToggle(key)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  value ? 'bg-brand-500' : 'bg-ink-sub/30'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-ink-on transition-transform ${
                    value ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Account Status */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg text-ink-on">Account Status</CardTitle>
          <CardDescription className="text-ink-sub">
            Your account verification status
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-ink-soft/50 rounded-lg">
            <div className="flex items-center space-x-3">
              <Shield className="w-5 h-5 text-success" />
              <div>
                <p className="font-medium text-ink-on">Email Verified</p>
                <p className="text-sm text-ink-sub">Your email is confirmed</p>
              </div>
            </div>
            <Badge variant="success" size="sm">Verified</Badge>
          </div>
          <div className="flex items-center justify-between p-4 bg-ink-soft/50 rounded-lg">
            <div className="flex items-center space-x-3">
              <Shield className="w-5 h-5 text-warn" />
              <div>
                <p className="font-medium text-ink-on">Phone Verification</p>
                <p className="text-sm text-ink-sub">Add phone number for security</p>
              </div>
            </div>
            <Button variant="outline" size="sm">Verify</Button>
          </div>
        </CardContent>
      </Card>

      {/* Save Button */}
      <div className="pt-4">
        <Button className="w-full h-14 text-lg font-medium">
          Save Changes
        </Button>
      </div>
    </div>
  )
}
