"use client"

import { useState } from "react"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Search, MapPin, Phone, User } from "lucide-react"
import type { Customer } from "@/lib/types"

interface CustomerSelectProps {
  customers: Customer[]
  onSelect: (customer: Customer) => void
}

export function CustomerSelect({ customers, onSelect }: CustomerSelectProps) {
  const [search, setSearch] = useState("")

  const filtered = customers.filter((c) => {
    const q = search.toLowerCase()
    return (
      c.naam.toLowerCase().includes(q) ||
      c.stad.toLowerCase().includes(q) ||
      c.contactPersoon.toLowerCase().includes(q)
    )
  })

  return (
    <div className="flex flex-col gap-3">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Zoek klant (naam, stad, contact)..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="h-12 pl-10 text-base"
        />
      </div>
      <div className="flex flex-col gap-2">
        {filtered.map((c) => (
          <Card
            key={c.id}
            className="cursor-pointer transition-colors hover:bg-secondary/80 active:bg-secondary"
            onClick={() => onSelect(c)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === "Enter" && onSelect(c)}
          >
            <CardContent className="flex flex-col gap-1 p-4">
              <p className="text-base font-semibold text-foreground">{c.naam}</p>
              <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <MapPin className="h-3.5 w-3.5 shrink-0" />
                {c.adres}, {c.postcode} {c.stad}
              </div>
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5" />
                  {c.telefoon}
                </span>
                <span className="flex items-center gap-1.5">
                  <User className="h-3.5 w-3.5" />
                  {c.contactPersoon}
                </span>
              </div>
            </CardContent>
          </Card>
        ))}
        {filtered.length === 0 && (
          <p className="py-8 text-center text-sm text-muted-foreground">
            Geen klanten gevonden
          </p>
        )}
      </div>
    </div>
  )
}
