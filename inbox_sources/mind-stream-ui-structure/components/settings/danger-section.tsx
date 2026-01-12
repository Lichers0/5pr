"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Input } from "@/components/ui/input"
import { LogOut, Trash2 } from "lucide-react"

export function DangerSection() {
  const [deleteConfirm, setDeleteConfirm] = useState("")
  const confirmWord = "УДАЛИТЬ"

  return (
    <section className="space-y-4">
      <h2 className="text-sm font-medium text-destructive uppercase tracking-wide">Опасная зона</h2>

      <div className="p-5 rounded-2xl bg-card space-y-5">
        {/* Logout */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <LogOut className="w-5 h-5 text-muted-foreground" />
            <div>
              <p className="font-medium text-foreground">Выйти</p>
              <p className="text-xs text-muted-foreground">Завершить сессию</p>
            </div>
          </div>
          <Button variant="outline" size="sm" className="bg-transparent">
            Выход
          </Button>
        </div>

        <div className="h-px bg-border" />

        {/* Delete account */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Trash2 className="w-5 h-5 text-destructive" />
            <div>
              <p className="font-medium text-destructive">Удалить аккаунт</p>
              <p className="text-xs text-muted-foreground">Безвозвратно удалить все данные</p>
            </div>
          </div>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="destructive" size="sm">
                Удалить
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Удаление аккаунта</AlertDialogTitle>
                <AlertDialogDescription>
                  Это действие нельзя отменить. Все ваши записи, аудио и данные будут удалены навсегда.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <div className="py-4">
                <p className="text-sm text-muted-foreground mb-2">
                  Введите <span className="font-mono font-bold">{confirmWord}</span> для подтверждения:
                </p>
                <Input
                  value={deleteConfirm}
                  onChange={(e) => setDeleteConfirm(e.target.value)}
                  placeholder={confirmWord}
                  className="font-mono"
                />
              </div>
              <AlertDialogFooter>
                <AlertDialogCancel onClick={() => setDeleteConfirm("")}>Отмена</AlertDialogCancel>
                <AlertDialogAction
                  disabled={deleteConfirm !== confirmWord}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                >
                  Удалить навсегда
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>
    </section>
  )
}
