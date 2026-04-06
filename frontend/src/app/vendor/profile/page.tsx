'use client'

import { useState } from 'react'
import { useAuth } from '@/hooks/use-auth'
import apiClient from '@/services/api/axios-client'

export default function VendorProfilePage() {
  const { user, login, tokens } = useAuth()
  const [name, setName] = useState(user?.name || '')
  const [phone, setPhone] = useState(user?.phone || '')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [passwordSaved, setPasswordSaved] = useState(false)
  const [changingPassword, setChangingPassword] = useState(false)

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setSaved(false)
    try {
      if (user && tokens) {
        login({ ...user, name, phone }, tokens)
        setSaved(true)
        setTimeout(() => setSaved(false), 3000)
      }
    } catch {}
    setSaving(false)
  }

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    if (newPassword.length < 8) { setPasswordError('Password must be at least 8 characters'); return }
    setChangingPassword(true)
    setPasswordError('')
    setPasswordSaved(false)
    try {
      await apiClient.post('/auth/password/change/', { old_password: currentPassword, new_password1: newPassword, new_password2: newPassword })
      setPasswordSaved(true)
      setCurrentPassword('')
      setNewPassword('')
      setTimeout(() => setPasswordSaved(false), 3000)
    } catch (err) {
      const e = err as { response?: { data?: { old_password?: string[]; new_password2?: string[] } } }
      setPasswordError(e.response?.data?.old_password?.[0] || e.response?.data?.new_password2?.[0] || 'Failed to change password')
    }
    setChangingPassword(false)
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Profile</h1>
      <div className="max-w-lg space-y-6">
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="font-semibold mb-4">Business Information</h3>
          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input type="email" value={user?.email || ''} disabled className="w-full px-3 py-2 border rounded-lg text-sm bg-gray-50 text-gray-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Business Name</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full px-3 py-2 border rounded-lg text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
              <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className="w-full px-3 py-2 border rounded-lg text-sm" />
            </div>
            <button type="submit" disabled={saving} className="px-4 py-2 bg-[var(--color-primary)] text-white rounded-lg text-sm disabled:opacity-50">
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
            {saved && <p className="text-sm text-green-600">Profile updated</p>}
          </form>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="font-semibold mb-4">Change Password</h3>
          {passwordError && <div className="mb-3 p-2 bg-red-50 text-red-600 text-sm rounded">{passwordError}</div>}
          <form onSubmit={handleChangePassword} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Current Password</label>
              <input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} required className="w-full px-3 py-2 border rounded-lg text-sm" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
              <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required minLength={8} className="w-full px-3 py-2 border rounded-lg text-sm" />
            </div>
            <button type="submit" disabled={changingPassword} className="px-4 py-2 bg-[var(--color-primary)] text-white rounded-lg text-sm disabled:opacity-50">
              {changingPassword ? 'Changing...' : 'Change Password'}
            </button>
            {passwordSaved && <p className="text-sm text-green-600">Password changed successfully</p>}
          </form>
        </div>
      </div>
    </div>
  )
}
