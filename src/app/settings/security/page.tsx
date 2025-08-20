"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/Card"
import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"
import { Badge } from "@/components/ui/Badge"
import { Shield, Lock, Eye, EyeOff, Smartphone, Key, Database, Trash2 } from "lucide-react"

export default function SecurityPage() {
  const [showCurrentPassword, setShowCurrentPassword] = useState(false)
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [passwords, setPasswords] = useState({
    current: "",
    new: "",
    confirm: ""
  })

  const [twoFactorEnabled, setTwoFactorEnabled] = useState(true)
  const [biometricEnabled, setBiometricEnabled] = useState(false)
  const [sessionTimeout, setSessionTimeout] = useState("30")

  const handlePasswordChange = (field: string, value: string) => {
    setPasswords(prev => ({ ...prev, [field]: value }))
  }

  const togglePasswordVisibility = (field: string) => {
    switch (field) {
      case 'current':
        setShowCurrentPassword(!showCurrentPassword)
        break
      case 'new':
        setShowNewPassword(!showNewPassword)
        break
      case 'confirm':
        setShowConfirmPassword(!showConfirmPassword)
        break
    }
  }

  const getPasswordStrength = (password: string) => {
    if (password.length === 0) return { strength: "none", color: "text-ink-sub", width: "w-0" }
    if (password.length < 6) return { strength: "weak", color: "text-danger", width: "w-1/4" }
    if (password.length < 10) return { strength: "fair", color: "text-warn", width: "w-1/2" }
    if (password.length < 12) return { strength: "good", color: "text-warn", width: "w-3/4" }
    return { strength: "strong", color: "text-success", width: "w-full" }
  }

  const passwordStrength = getPasswordStrength(passwords.new)

  return (
    <div className="flex flex-col px-6 py-8 space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <h1 className="text-2xl font-semibold text-ink-on">Security & Privacy</h1>
        <p className="text-ink-sub">Protect your account and data</p>
      </div>

      {/* Password Change */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg text-ink-on">Change Password</CardTitle>
          <CardDescription className="text-ink-sub">
            Update your account password
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="relative">
            <Input
              label="Current Password"
              type={showCurrentPassword ? "text" : "password"}
              value={passwords.current}
              onChange={(e) => handlePasswordChange("current", e.target.value)}
            />
            <button
              onClick={() => togglePasswordVisibility('current')}
              className="absolute right-3 top-8 text-ink-sub hover:text-ink-on"
            >
              {showCurrentPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          
          <div className="relative">
            <Input
              label="New Password"
              type={showNewPassword ? "text" : "password"}
              value={passwords.new}
              onChange={(e) => handlePasswordChange("new", e.target.value)}
            />
            <button
              onClick={() => togglePasswordVisibility('new')}
              className="absolute right-3 top-8 text-ink-sub hover:text-ink-on"
            >
              {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>

          {passwords.new && (
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-ink-sub">Password strength:</span>
                <span className={passwordStrength.color}>{passwordStrength.strength}</span>
              </div>
              <div className="w-full bg-ink-sub/20 rounded-full h-2">
                <div className={`h-2 rounded-full transition-all duration-300 ${passwordStrength.color.replace('text-', 'bg-')} ${passwordStrength.width}`}></div>
              </div>
            </div>
          )}

          <div className="relative">
            <Input
              label="Confirm New Password"
              type={showConfirmPassword ? "text" : "password"}
              value={passwords.confirm}
              onChange={(e) => handlePasswordChange("confirm", e.target.value)}
            />
            <button
              onClick={() => togglePasswordVisibility('confirm')}
              className="absolute right-3 top-8 text-ink-sub hover:text-ink-on"
            >
              {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>

          {passwords.confirm && passwords.new !== passwords.confirm && (
            <p className="text-sm text-danger">Passwords do not match</p>
          )}

          <Button className="w-full h-12">Update Password</Button>
        </CardContent>
      </Card>

      {/* Two-Factor Authentication */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg text-ink-on">Two-Factor Authentication</CardTitle>
          <CardDescription className="text-ink-sub">
            Add an extra layer of security to your account
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-ink-soft/50 rounded-lg">
            <div className="flex items-center space-x-3">
              <Smartphone className="w-5 h-5 text-brand-500" />
              <div>
                <p className="font-medium text-ink-on">Authenticator App</p>
                <p className="text-sm text-ink-sub">Use Google Authenticator or similar</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              {twoFactorEnabled && <Badge variant="success" size="sm">Active</Badge>}
              <button
                onClick={() => setTwoFactorEnabled(!twoFactorEnabled)}
                className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                  twoFactorEnabled ? 'bg-brand-500' : 'bg-ink-sub/30'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-ink-on transition-transform ${
                    twoFactorEnabled ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </div>
          
          {twoFactorEnabled && (
            <div className="p-4 bg-brand-500/10 rounded-lg border border-brand-500/20">
              <p className="text-sm text-brand-500">
                ✓ Two-factor authentication is now enabled. You'll need to enter a code from your authenticator app when signing in.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Biometric Authentication */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg text-ink-on">Biometric Authentication</CardTitle>
          <CardDescription className="text-ink-sub">
            Use fingerprint or face recognition for quick access
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-ink-soft/50 rounded-lg">
            <div className="flex items-center space-x-3">
              <Shield className="w-5 h-5 text-brand-500" />
              <div>
                <p className="font-medium text-ink-on">Touch ID / Face ID</p>
                <p className="text-sm text-ink-sub">Quick and secure biometric login</p>
              </div>
            </div>
            <button
              onClick={() => setBiometricEnabled(!biometricEnabled)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                biometricEnabled ? 'bg-brand-500' : 'bg-ink-sub/30'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-ink-on transition-transform ${
                  biometricEnabled ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </CardContent>
      </Card>

      {/* Session Management */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg text-ink-on">Session Management</CardTitle>
          <CardDescription className="text-ink-sub">
            Control how long you stay signed in
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-ink-on mb-2">Session Timeout</label>
            <select 
              value={sessionTimeout}
              onChange={(e) => setSessionTimeout(e.target.value)}
              className="w-full rounded-lg border-2 bg-ink-soft px-4 py-3 text-ink-on border-ink-sub focus:border-brand-500 focus:outline-none"
            >
              <option value="15">15 minutes</option>
              <option value="30">30 minutes</option>
              <option value="60">1 hour</option>
              <option value="1440">24 hours</option>
              <option value="0">Never (until manually signed out)</option>
            </select>
          </div>
          
          <Button variant="outline" className="w-full h-12">
            Sign Out All Devices
          </Button>
        </CardContent>
      </Card>

      {/* Data & Privacy */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg text-ink-on">Data & Privacy</CardTitle>
          <CardDescription className="text-ink-sub">
            Manage your data and privacy settings
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-ink-soft/50 rounded-lg">
            <div className="flex items-center space-x-3">
              <Database className="w-5 h-5 text-brand-500" />
              <div>
                <p className="font-medium text-ink-on">Data Export</p>
                <p className="text-sm text-ink-sub">Download your personal data</p>
              </div>
            </div>
            <Button variant="outline" size="sm">Export</Button>
          </div>
          
          <div className="flex items-center justify-between p-4 bg-ink-soft/50 rounded-lg">
            <div className="flex items-center space-x-3">
              <Trash2 className="w-5 h-5 text-danger" />
              <div>
                <p className="font-medium text-ink-on">Delete Account</p>
                <p className="text-sm text-ink-sub">Permanently remove your account and data</p>
              </div>
            </div>
            <Button variant="outline" size="sm" className="text-danger border-danger hover:bg-danger hover:text-ink-on">
              Delete
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Save Button */}
      <div className="pt-4">
        <Button className="w-full h-14 text-lg font-medium">
          Save Security Settings
        </Button>
      </div>
    </div>
  )
}
