import { useState } from "react"
import type { Entry, Sentiment } from "@/types/entry"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { X, Plus, GripVertical } from "lucide-react"
import { cn } from "@/lib/utils"

interface EditEntryDialogProps {
  entry: Entry
  open: boolean
  onOpenChange: (open: boolean) => void
  onSave: (data: EditEntryData) => Promise<void>
}

export interface EditEntryData {
  title: string
  content: string
  sentiment: Sentiment
  tags: string[]
  structured_text: string[]
}

type TabId = "content" | "structure"

export function EditEntryDialog({
  entry,
  open,
  onOpenChange,
  onSave,
}: EditEntryDialogProps) {
  const [activeTab, setActiveTab] = useState<TabId>("content")
  const [title, setTitle] = useState(entry.title || "")
  const [content, setContent] = useState(entry.content)
  const [sentiment, setSentiment] = useState<Sentiment>(entry.sentiment)
  const [tags, setTags] = useState<string[]>(entry.tags)
  const [structuredText, setStructuredText] = useState<string[]>(entry.structured_text || [])
  const [newTag, setNewTag] = useState("")
  const [newStructureItem, setNewStructureItem] = useState("")
  const [isSaving, setIsSaving] = useState(false)

  const handleAddTag = () => {
    const trimmedTag = newTag.trim()
    if (trimmedTag && !tags.includes(trimmedTag)) {
      setTags([...tags, trimmedTag])
      setNewTag("")
    }
  }

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter((tag) => tag !== tagToRemove))
  }

  const handleTagKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault()
      handleAddTag()
    }
  }

  const handleAddStructureItem = () => {
    const trimmed = newStructureItem.trim()
    if (trimmed) {
      setStructuredText([...structuredText, trimmed])
      setNewStructureItem("")
    }
  }

  const handleRemoveStructureItem = (index: number) => {
    setStructuredText(structuredText.filter((_, i) => i !== index))
  }

  const handleStructureItemChange = (index: number, value: string) => {
    const updated = [...structuredText]
    updated[index] = value
    setStructuredText(updated)
  }

  const handleStructureKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault()
      handleAddStructureItem()
    }
  }

  const handleSave = async () => {
    setIsSaving(true)
    try {
      await onSave({
        title,
        content,
        sentiment,
        tags,
        structured_text: structuredText.filter(item => item.trim()),
      })
      onOpenChange(false)
    } finally {
      setIsSaving(false)
    }
  }

  const tabs: { id: TabId; label: string }[] = [
    { id: "content", label: "Текст" },
    { id: "structure", label: "Структура" },
  ]

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Редактировать запись</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Title */}
          <div className="space-y-2">
            <Label htmlFor="title">Заголовок</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Краткое описание"
            />
          </div>

          {/* Tabs for Content / Structure */}
          <div className="space-y-2">
            <div className="flex gap-1 p-1 rounded-xl bg-muted">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    "flex-1 py-2 px-3 text-sm font-medium rounded-lg transition-colors",
                    activeTab === tab.id
                      ? "bg-background text-foreground shadow-sm"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Tab content container with fixed height */}
            <div className="h-[200px]">
              {/* Content Tab */}
              {activeTab === "content" && (
                <Textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Содержание записи"
                  className="h-full resize-none"
                />
              )}

              {/* Structure Tab */}
              {activeTab === "structure" && (
                <div className="h-full flex flex-col">
                  <div className="flex-1 overflow-y-auto space-y-2 mb-3">
                    {structuredText.length === 0 && (
                      <p className="text-sm text-muted-foreground text-center py-4">
                        Добавьте ключевые тезисы записи
                      </p>
                    )}
                    {structuredText.map((item, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <GripVertical className="w-4 h-4 text-muted-foreground shrink-0" />
                        <Input
                          value={item}
                          onChange={(e) => handleStructureItemChange(index, e.target.value)}
                          className="flex-1"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveStructureItem(index)}
                          className="text-muted-foreground hover:text-destructive p-1"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-2 shrink-0">
                    <Input
                      value={newStructureItem}
                      onChange={(e) => setNewStructureItem(e.target.value)}
                      onKeyDown={handleStructureKeyDown}
                      placeholder="Добавить пункт..."
                      className="flex-1"
                    />
                    <Button type="button" variant="outline" size="icon" onClick={handleAddStructureItem}>
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Sentiment */}
          <div className="space-y-2">
            <Label>Настроение</Label>
            <Select value={sentiment} onValueChange={(v) => setSentiment(v as Sentiment)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="positive">Позитивное</SelectItem>
                <SelectItem value="neutral">Нейтральное</SelectItem>
                <SelectItem value="negative">Тревожное</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Tags */}
          <div className="space-y-2">
            <Label>Теги</Label>
            <div className="flex flex-wrap gap-2 mb-2">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded-full bg-muted text-sm"
                >
                  {tag}
                  <button
                    type="button"
                    onClick={() => handleRemoveTag(tag)}
                    className="text-muted-foreground hover:text-foreground"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <Input
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                onKeyDown={handleTagKeyDown}
                placeholder="Добавить тег..."
                className="flex-1"
              />
              <Button type="button" variant="outline" onClick={handleAddTag}>
                Добавить
              </Button>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isSaving}
          >
            Отмена
          </Button>
          <Button onClick={handleSave} disabled={isSaving || !content.trim()}>
            {isSaving ? "Сохранение..." : "Сохранить"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
