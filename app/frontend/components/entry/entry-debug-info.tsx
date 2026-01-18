import type { EntryDebug } from "@/types/entry"
import { Check, Copy, X } from "lucide-react"
import { useState } from "react"

interface EntryDebugInfoProps {
  debug: EntryDebug
}

export function EntryDebugInfo({ debug }: EntryDebugInfoProps) {
  const { enrichment, entities, graph_nodes, has_embedding } = debug
  const [copied, setCopied] = useState(false)

  const copyToClipboard = () => {
    const text = JSON.stringify(debug, null, 2)
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }

  return (
    <details className="text-xs text-muted-foreground">
      <summary className="cursor-pointer hover:text-foreground py-2">
        Debug: данные обогащения
      </summary>

      <div className="mt-3 space-y-4 p-4 bg-muted/30 rounded-lg">
        <button
          onClick={copyToClipboard}
          className="flex items-center gap-1.5 px-2 py-1 text-xs bg-muted hover:bg-muted/80 rounded transition-colors"
        >
          {copied ? (
            <>
              <Check className="w-3 h-3 text-green-600" />
              <span>Скопировано</span>
            </>
          ) : (
            <>
              <Copy className="w-3 h-3" />
              <span>Копировать JSON</span>
            </>
          )}
        </button>
        {/* Embedding status */}
        <div className="flex items-center gap-2">
          <span className="font-medium">Embedding:</span>
          {has_embedding ? (
            <span className="flex items-center gap-1 text-green-600">
              <Check className="w-3 h-3" /> записан
            </span>
          ) : (
            <span className="flex items-center gap-1 text-red-500">
              <X className="w-3 h-3" /> отсутствует
            </span>
          )}
        </div>

        {/* Entities */}
        <div className="space-y-3">
          {entities.persons.length > 0 && (
            <DebugSection title="Люди">
              {entities.persons.map((p, i) => (
                <span key={i} className="inline-block px-2 py-0.5 bg-blue-100 dark:bg-blue-900/30 rounded mr-1 mb-1">
                  {p.name}
                  {p.original && p.original !== p.name && (
                    <span className="text-muted-foreground"> "{p.original}"</span>
                  )}
                </span>
              ))}
            </DebugSection>
          )}

          {entities.topics.length > 0 && (
            <DebugSection title="Темы">
              {entities.topics.map((t, i) => (
                <span key={i} className="inline-block px-2 py-0.5 bg-purple-100 dark:bg-purple-900/30 rounded mr-1 mb-1">
                  {t.name} <span className="text-muted-foreground/70">{Math.round(t.confidence * 100)}%</span>
                </span>
              ))}
            </DebugSection>
          )}

          {entities.actions.length > 0 && (
            <DebugSection title="Действия">
              {entities.actions.map((a, i) => (
                <span key={i} className="inline-block px-2 py-0.5 bg-green-100 dark:bg-green-900/30 rounded mr-1 mb-1">
                  {a.action}
                </span>
              ))}
            </DebugSection>
          )}

          {entities.places.length > 0 && (
            <DebugSection title="Места">
              {entities.places.map((p, i) => (
                <span key={i} className="inline-block px-2 py-0.5 bg-orange-100 dark:bg-orange-900/30 rounded mr-1 mb-1">
                  {p.name}
                </span>
              ))}
            </DebugSection>
          )}

          {entities.dates.length > 0 && (
            <DebugSection title="Даты">
              {entities.dates.map((d, i) => (
                <span key={i} className="inline-block px-2 py-0.5 bg-yellow-100 dark:bg-yellow-900/30 rounded mr-1 mb-1">
                  {d.value}
                  {d.original && <span className="text-muted-foreground"> "{d.original}"</span>}
                </span>
              ))}
            </DebugSection>
          )}
        </div>

        {/* Graph nodes */}
        {graph_nodes.length > 0 && (
          <DebugSection title="Узлы графа">
            {graph_nodes.map((n, i) => (
              <span key={i} className="inline-block px-2 py-0.5 bg-cyan-100 dark:bg-cyan-900/30 rounded mr-1 mb-1">
                <span className="text-muted-foreground">{n.type}:</span> {n.name}
              </span>
            ))}
          </DebugSection>
        )}

        {/* Enrichment context */}
        {enrichment && (
          <div className="pt-3 border-t border-border/50 space-y-2">
            {enrichment.context_summary && (
              <div>
                <span className="font-medium text-foreground/80">Контекст:</span>
                <p className="mt-1 text-muted-foreground">{enrichment.context_summary}</p>
              </div>
            )}
            {enrichment.possible_questions && enrichment.possible_questions.length > 0 && (
              <div>
                <span className="font-medium text-foreground/80">Возможные вопросы:</span>
                <ul className="mt-1 list-disc list-inside text-muted-foreground">
                  {enrichment.possible_questions.map((q, i) => (
                    <li key={i}>{q}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* Empty state */}
        {!has_embedding &&
         entities.persons.length === 0 &&
         entities.topics.length === 0 &&
         entities.actions.length === 0 &&
         graph_nodes.length === 0 && (
          <p className="text-muted-foreground/70 italic">Обогащение не выполнено</p>
        )}
      </div>
    </details>
  )
}

function DebugSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <span className="font-medium text-foreground/80">{title}:</span>
      <div className="mt-1">{children}</div>
    </div>
  )
}
