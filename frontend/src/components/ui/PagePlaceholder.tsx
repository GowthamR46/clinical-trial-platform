interface PagePlaceholderProps {
  title: string
  description?: string
  phase?: string
}

export function PagePlaceholder({ title, description, phase }: PagePlaceholderProps) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 rounded-3xl border border-dashed border-white/10 bg-surface/30 p-12 text-center">
      <h1 className="font-display text-2xl font-semibold text-text">{title}</h1>
      {description && <p className="max-w-md text-sm text-muted">{description}</p>}
      {phase && (
        <span className="mt-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
          {phase}
        </span>
      )}
    </div>
  )
}
