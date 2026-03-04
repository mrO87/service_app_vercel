"use client"

import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { FileText, Wrench, BookOpen, Zap } from "lucide-react"
import type { Customer, Device, Document as DocType } from "@/lib/types"

interface DeviceSelectProps {
  customer: Customer
  devices: Device[]
  onSelect: (device: Device) => void
  onBack: () => void
}

const DOC_ICONS: Record<DocType["type"], React.ElementType> = {
  "exploded-view": Wrench,
  bedrading: Zap,
  handleiding: BookOpen,
  "service-manual": FileText,
}

export function DeviceSelect({
  customer,
  devices,
  onSelect,
  onBack,
}: DeviceSelectProps) {
  const customerDevices = devices.filter((d) => d.customerId === customer.id)

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-3">
        <Button variant="outline" size="sm" onClick={onBack}>
          Terug
        </Button>
        <div>
          <p className="text-base font-semibold text-foreground">{customer.naam}</p>
          <p className="text-xs text-muted-foreground">
            {customer.adres}, {customer.stad}
          </p>
        </div>
      </div>

      {customerDevices.length === 0 && (
        <p className="py-8 text-center text-sm text-muted-foreground">
          Geen toestellen gevonden voor deze klant
        </p>
      )}

      {customerDevices.map((device) => (
        <Card key={device.id} className="overflow-hidden">
          <CardContent className="flex flex-col gap-3 p-4">
            <button
              className="flex flex-col gap-1 text-left"
              onClick={() => onSelect(device)}
            >
              <div className="flex items-center justify-between">
                <p className="text-base font-semibold text-foreground">
                  {device.merk} {device.model}
                </p>
                <Badge variant="secondary" className="text-xs">
                  {device.type}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                SN: {device.serienummer}
              </p>
              <p className="text-xs text-muted-foreground">
                Geinstalleerd: {device.installatiedatum}
              </p>
            </button>

            {/* Document links */}
            <div className="flex flex-wrap gap-1.5">
              {device.documenten.map((doc) => {
                const Icon = DOC_ICONS[doc.type] || FileText
                return (
                  <Button
                    key={doc.type}
                    variant="outline"
                    size="sm"
                    className="h-8 text-xs"
                    onClick={(e) => {
                      e.stopPropagation()
                      // In production: open PDF/link
                    }}
                  >
                    <Icon className="mr-1 h-3.5 w-3.5" />
                    {doc.label}
                  </Button>
                )
              })}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
