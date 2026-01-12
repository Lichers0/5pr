"use client"

import { useState } from "react"
import { ProfileSection } from "./profile-section"
import { DataSection } from "./data-section"
import { SecuritySection } from "./security-section"
import { DangerSection } from "./danger-section"

export function SettingsInterface() {
  const [settings, setSettings] = useState({
    storeAudio: true,
    pinEnabled: false,
    biometricEnabled: false,
    autoLockTime: "1min",
  })

  const updateSetting = <K extends keyof typeof settings>(key: K, value: (typeof settings)[K]) => {
    setSettings((prev) => ({ ...prev, [key]: value }))
  }

  return (
    <div className="min-h-dvh pb-24 max-w-[800px] mx-auto">
      {/* Header */}
      <header className="px-6 py-6">
        <h1 className="text-2xl font-semibold text-foreground">Настройки</h1>
        <p className="text-sm text-muted-foreground mt-1">Ваш сейф</p>
      </header>

      {/* Sections */}
      <div className="px-6 space-y-8">
        <ProfileSection />
        <DataSection storeAudio={settings.storeAudio} onStoreAudioChange={(v) => updateSetting("storeAudio", v)} />
        <SecuritySection
          pinEnabled={settings.pinEnabled}
          biometricEnabled={settings.biometricEnabled}
          autoLockTime={settings.autoLockTime}
          onPinChange={(v) => updateSetting("pinEnabled", v)}
          onBiometricChange={(v) => updateSetting("biometricEnabled", v)}
          onAutoLockChange={(v) => updateSetting("autoLockTime", v)}
        />
        <DangerSection />
      </div>
    </div>
  )
}
