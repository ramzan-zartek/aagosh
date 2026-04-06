'use client'

import { useState } from 'react'
import { useAuth } from '@/hooks/use-auth'
import apiClient from '@/services/api/axios-client'

function getInitial(name: string | null | undefined): string {
  if (!name) return '?'
  return name.trim().charAt(0).toUpperCase()
}

export default function VendorProfilePage() {
  const { user, login, tokens } = useAuth()
  const [name, setName] = useState(user?.name || '')
  const [phone, setPhone] = useState(user?.phone || '')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [passwordSaved, setPasswordSaved] = useState(false)
  const [changingPassword, setChangingPassword] = useState(false)

  const handleDiscard = () => {
    setName(user?.name || '')
    setPhone(user?.phone || '')
    setCurrentPassword('')
    setNewPassword('')
    setConfirmPassword('')
    setPasswordError('')
    setSaved(false)
    setPasswordSaved(false)
  }

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setSaved(false)
    setPasswordError('')

    // Password change if fields are filled
    if (currentPassword || newPassword || confirmPassword) {
      if (newPassword.length < 8) {
        setPasswordError('New password must be at least 8 characters')
        setSaving(false)
        return
      }
      if (newPassword !== confirmPassword) {
        setPasswordError('New passwords do not match')
        setSaving(false)
        return
      }
      try {
        await apiClient.post('/auth/password/change/', {
          old_password: currentPassword,
          new_password1: newPassword,
          new_password2: confirmPassword,
        })
        setPasswordSaved(true)
        setCurrentPassword('')
        setNewPassword('')
        setConfirmPassword('')
        setTimeout(() => setPasswordSaved(false), 3000)
      } catch (err) {
        const e = err as { response?: { data?: { old_password?: string[]; new_password2?: string[] } } }
        setPasswordError(
          e.response?.data?.old_password?.[0] ||
          e.response?.data?.new_password2?.[0] ||
          'Failed to change password'
        )
        setSaving(false)
        return
      }
    }

    // Save profile
    try {
      if (user && tokens) {
        login({ ...user, name, phone }, tokens)
        setSaved(true)
        setTimeout(() => setSaved(false), 3000)
      }
    } catch {}
    setSaving(false)
  }

  return (
    <div className="max-w-5xl mx-auto w-full">
      {/* Page heading */}
      <div className="mb-12">
        <h1 className="font-headline text-4xl text-[var(--color-on-surface)] mb-2">Vendor Profile</h1>
        <p className="text-[var(--color-on-surface-variant)]">Manage your professional presence and account security.</p>
      </div>

      <form onSubmit={handleSaveProfile}>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Left column: identity */}
          <div className="lg:col-span-4 flex flex-col items-center lg:items-start">
            <div className="relative mb-6">
              <div className="w-48 h-48 rounded-xl bg-[var(--color-surface-container-low)] flex items-center justify-center border-4 border-[var(--color-surface-container-high)]">
                <span className="font-headline text-7xl text-[var(--color-primary)]">
                  {getInitial(user?.name)}
                </span>
              </div>
            </div>
            <div className="text-center lg:text-left">
              <h3 className="font-headline text-xl text-[var(--color-on-surface)]">{user?.name || 'Your Business'}</h3>
              <p className="text-xs uppercase tracking-widest text-[var(--color-primary)] font-bold mt-1">Premium Partner</p>
            </div>
          </div>

          {/* Right column: forms */}
          <div className="lg:col-span-8 space-y-12">
            {/* Business Details */}
            <div className="bg-white p-8 rounded-md shadow-[var(--shadow-soft)] border border-stone-200/10">
              <h2 className="font-headline text-xl text-[var(--color-on-surface)] mb-8 border-b border-stone-100 pb-4">
                Business Details
              </h2>
              <div className="space-y-8">
                {/* Email — read only */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-[var(--color-on-surface-variant)] mb-2">
                    Email Address (Read-only)
                  </label>
                  <div className="relative">
                    <input
                      type="email"
                      value={user?.email || ''}
                      readOnly
                      className="w-full bg-[var(--color-surface-container-low)] border-0 border-b-2 border-[var(--color-outline-variant)]/20 py-3 px-4 text-[var(--color-on-surface-variant)] cursor-not-allowed focus:outline-none focus:ring-0 text-sm"
                    />
                    <span className="material-symbols-outlined absolute right-3 top-3 text-stone-400 text-sm">lock</span>
                  </div>
                </div>

                {/* Business name + phone */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-widest text-[var(--color-on-surface-variant)] mb-2">
                      Business Name
                    </label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full bg-transparent border-0 border-b-2 border-[var(--color-outline-variant)]/40 py-3 px-0 focus:border-[var(--color-primary)] focus:outline-none focus:ring-0 transition-colors text-lg font-medium text-[var(--color-on-surface)]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-widest text-[var(--color-on-surface-variant)] mb-2">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full bg-transparent border-0 border-b-2 border-[var(--color-outline-variant)]/40 py-3 px-0 focus:border-[var(--color-primary)] focus:outline-none focus:ring-0 transition-colors text-lg font-medium text-[var(--color-on-surface)]"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Security / Change Password */}
            <div className="bg-[var(--color-surface-container-low)] p-8 rounded-md">
              <h2 className="font-headline text-xl text-[var(--color-on-surface)] mb-8 border-b border-stone-200/30 pb-4">
                Security
              </h2>
              {passwordError && (
                <div className="mb-6 p-3 bg-red-50 text-red-600 text-sm rounded-sm border border-red-100">
                  {passwordError}
                </div>
              )}
              {passwordSaved && (
                <div className="mb-6 p-3 bg-green-50 text-green-700 text-sm rounded-sm border border-green-100">
                  Password changed successfully
                </div>
              )}
              <div className="space-y-6">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest text-[var(--color-on-surface-variant)] mb-2">
                    Current Password
                  </label>
                  <input
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full bg-white border-0 border-b-2 border-[var(--color-outline-variant)]/30 py-3 px-4 focus:border-[var(--color-primary)] focus:outline-none focus:ring-0 transition-colors"
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-widest text-[var(--color-on-surface-variant)] mb-2">
                      New Password
                    </label>
                    <input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Enter new password"
                      minLength={8}
                      className="w-full bg-white border-0 border-b-2 border-[var(--color-outline-variant)]/30 py-3 px-4 focus:border-[var(--color-primary)] focus:outline-none focus:ring-0 transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-widest text-[var(--color-on-surface-variant)] mb-2">
                      Confirm New Password
                    </label>
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Repeat new password"
                      className="w-full bg-white border-0 border-b-2 border-[var(--color-outline-variant)]/30 py-3 px-4 focus:border-[var(--color-primary)] focus:outline-none focus:ring-0 transition-colors"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex justify-end items-center gap-6 pt-2">
              {saved && (
                <p className="text-sm text-green-600 mr-auto">Profile saved successfully</p>
              )}
              <button
                type="button"
                onClick={handleDiscard}
                className="btn-ghost px-6 py-3 rounded-sm text-xs uppercase tracking-widest"
              >
                Discard Changes
              </button>
              <button
                type="submit"
                disabled={saving}
                className="btn-gold px-10 py-4 rounded-sm text-xs disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save Profile'}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  )
}
