"use client"

import { Wrench } from "lucide-react"

interface AppHeaderProps {
  subtitle?: string
}

export function AppHeader({ subtitle }: AppHeaderProps) {
  return (
    <header className="flex items-center gap-3 rounded-xl bg-primary px-4 py-3">
      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-foreground/15">
        <Wrench className="h-5 w-5 text-primary-foreground" />
      </div>
      <div>
        <h1 className="text-lg font-bold leading-tight text-primary-foreground">
          Bossuyt Technieker
        </h1>
        {subtitle && (
          <p className="text-xs text-primary-foreground/70">{subtitle}</p>
        )}
      </div>
    </header>
  )
}
