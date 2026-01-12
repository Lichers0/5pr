"use client"

import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Lock, Fingerprint, Clock } from "lucide-react"

interface SecuritySectionProps {
  pinEnabled: boolean
  biometricEnabled: boolean
  autoLockTime: string
  onPinChange: (value: boolean) => void
  onBiometricChange: (value: boolean) => void
  onAutoLockChange: (value: string) => void
}

export function SecuritySection({
  pinEnabled,
  biometricEnabled,
  autoLockTime,
  onPinChange,
  onBiometricChange,
  onAutoLockChange,
}: SecuritySectionProps) {
  return (
    <section className="space-y-4">
      <h2 className="text-sm font-medium text-muted-foreground uppercase tracking-wide">Безопасность</h2>

      <div className="p-5 rounded-2xl bg-card space-y-5">
        {/* PIN Lock */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Lock className="w-5 h-5 text-muted-foreground" />
            <div>
              <p className="font-medium text-foreground">Блокировка PIN</p>
              <p className="text-xs text-muted-foreground">Цифровой код для входа</p>
            </div>
          </div>
          <Switch checked={pinEnabled} onCheckedChange={onPinChange} />
        </div>

        <div className="h-px bg-border" />

        {/* Biometric */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Fingerprint className="w-5 h-5 text-muted-foreground" />
            <div>
              <p className="font-medium text-foreground">Быстрый вход</p>
              <p className="text-xs text-muted-foreground">Face ID / Touch ID</p>
            </div>
          </div>
          <Switch checked={biometricEnabled} onCheckedChange={onBiometricChange} disabled={!pinEnabled} />
        </div>

        <div className="h-px bg-border" />

        {/* Auto-lock */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Clock className="w-5 h-5 text-muted-foreground" />
            <div>
              <p className="font-medium text-foreground">Авто-блокировка</p>
              <p className="text-xs text-muted-foreground">Таймер неактивности</p>
            </div>
          </div>
          <Select value={autoLockTime} onValueChange={onAutoLockChange} disabled={!pinEnabled}>
            <SelectTrigger className="w-28">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="immediately">Сразу</SelectItem>
              <SelectItem value="1min">1 мин</SelectItem>
              <SelectItem value="5min">5 мин</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </section>
  )
}
