"use client"

import { useState, useCallback } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Switch } from "@/components/ui/switch"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Clock,
  Plus,
  Trash2,
  PenLine,
  AlertTriangle,
  Package,
  ClipboardList,
  CheckCircle2,
  FileDown,
  Play,
  Pause,
} from "lucide-react"
import { SignaturePad } from "@/components/signature-pad"
import { generatePDF } from "@/lib/generate-pdf"
import type {
  Customer,
  Device,
  Werkbon,
  Part,
  FollowUp,
  InterventieStatus,
} from "@/lib/types"

const STATUS_OPTIONS: { value: InterventieStatus; label: string; color: string }[] = [
  { value: "aangemeld", label: "Aangemeld", color: "bg-secondary text-secondary-foreground" },
  { value: "ter_plaatse", label: "Ter plaatse", color: "bg-primary/20 text-primary" },
  { value: "aan_het_werk", label: "Aan het werk", color: "bg-accent text-accent-foreground" },
  { value: "wacht_onderdelen", label: "Wacht op onderdelen", color: "bg-destructive/15 text-destructive" },
  { value: "afgerond", label: "Afgerond", color: "bg-accent text-accent-foreground" },
]

interface WerkbonFormProps {
  klant: Customer
  toestel: Device
  onBack: () => void
}

export function WerkbonForm({ klant, toestel, onBack }: WerkbonFormProps) {
  const [werkbon, setWerkbon] = useState<Werkbon>({
    klant,
    toestel,
    status: "aangemeld",
    aankomstTijd: "",
    werkStartTijd: "",
    werkEindeTijd: "",
    omschrijving: "",
    onderdelen: [],
    opvolging: [],
    fotos: [],
    handtekening: null,
  })

  const [timerRunning, setTimerRunning] = useState(false)
  const [pdfGenerating, setPdfGenerating] = useState(false)

  // --- Status ---
  const updateStatus = (status: InterventieStatus) => {
    setWerkbon((prev) => ({ ...prev, status }))
  }

  // --- Time ---
  const now = () => new Date().toISOString()

  const markAankomst = () =>
    setWerkbon((prev) => ({ ...prev, aankomstTijd: now(), status: "ter_plaatse" }))

  const startWork = () => {
    setWerkbon((prev) => ({ ...prev, werkStartTijd: now(), status: "aan_het_werk" }))
    setTimerRunning(true)
  }

  const stopWork = () => {
    setWerkbon((prev) => ({ ...prev, werkEindeTijd: now(), status: "afgerond" }))
    setTimerRunning(false)
  }

  const fmtTime = (iso: string) => {
    if (!iso) return "--:--"
    return new Date(iso).toLocaleTimeString("nl-BE", {
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  // --- Parts ---
  const addPart = () => {
    const newPart: Part = {
      id: `p-${Date.now()}`,
      artikelCode: "",
      omschrijving: "",
      aantal: 1,
      teBestellen: false,
      prioriteit: false,
    }
    setWerkbon((prev) => ({
      ...prev,
      onderdelen: [...prev.onderdelen, newPart],
    }))
  }

  const updatePart = (id: string, field: keyof Part, value: string | number | boolean) => {
    setWerkbon((prev) => ({
      ...prev,
      onderdelen: prev.onderdelen.map((p) =>
        p.id === id ? { ...p, [field]: value } : p
      ),
    }))
  }

  const removePart = (id: string) => {
    setWerkbon((prev) => ({
      ...prev,
      onderdelen: prev.onderdelen.filter((p) => p.id !== id),
    }))
  }

  // --- Follow-up ---
  const addFollowUp = () => {
    const newAction: FollowUp = {
      id: `f-${Date.now()}`,
      omschrijving: "",
      prioriteit: "normaal",
      vervalDatum: "",
    }
    setWerkbon((prev) => ({
      ...prev,
      opvolging: [...prev.opvolging, newAction],
    }))
  }

  const updateFollowUp = (
    id: string,
    field: keyof FollowUp,
    value: string
  ) => {
    setWerkbon((prev) => ({
      ...prev,
      opvolging: prev.opvolging.map((f) =>
        f.id === id ? { ...f, [field]: value } : f
      ),
    }))
  }

  const removeFollowUp = (id: string) => {
    setWerkbon((prev) => ({
      ...prev,
      opvolging: prev.opvolging.filter((f) => f.id !== id),
    }))
  }

  // --- Signature ---
  const handleSignature = useCallback((dataUrl: string | null) => {
    setWerkbon((prev) => ({ ...prev, handtekening: dataUrl }))
  }, [])

  // --- PDF ---
  const handleGeneratePDF = async () => {
    setPdfGenerating(true)
    // Small delay to show loading state
    await new Promise((r) => setTimeout(r, 300))
    try {
      generatePDF(werkbon)
    } catch (err) {
      console.error("PDF generation error:", err)
    }
    setPdfGenerating(false)
  }

  const currentStatus = STATUS_OPTIONS.find((s) => s.value === werkbon.status)

  return (
    <div className="flex flex-col gap-4 pb-6">
      {/* Header bar */}
      <div className="flex items-center justify-between">
        <Button variant="outline" size="sm" onClick={onBack}>
          Terug
        </Button>
        <Badge className={currentStatus?.color}>{currentStatus?.label}</Badge>
      </div>

      {/* Customer + Device summary */}
      <Card>
        <CardContent className="flex flex-col gap-1 p-4">
          <p className="text-base font-semibold text-foreground">{klant.naam}</p>
          <p className="text-sm text-muted-foreground">
            {klant.adres}, {klant.postcode} {klant.stad}
          </p>
          <Separator className="my-2" />
          <p className="text-sm font-medium text-foreground">
            {toestel.merk} {toestel.model}
          </p>
          <p className="text-xs text-muted-foreground">
            SN: {toestel.serienummer} | {toestel.type}
          </p>
        </CardContent>
      </Card>

      {/* Status */}
      <Card>
        <CardHeader className="p-4 pb-2">
          <CardTitle className="flex items-center gap-2 text-base">
            <CheckCircle2 className="h-5 w-5 text-accent" />
            Status
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 pt-0">
          <Select value={werkbon.status} onValueChange={(v) => updateStatus(v as InterventieStatus)}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {STATUS_OPTIONS.map((s) => (
                <SelectItem key={s.value} value={s.value}>
                  {s.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* Time Registration */}
      <Card>
        <CardHeader className="p-4 pb-2">
          <CardTitle className="flex items-center gap-2 text-base">
            <Clock className="h-5 w-5 text-primary" />
            Tijdregistratie
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 p-4 pt-0">
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-lg bg-secondary p-3">
              <p className="text-xs text-muted-foreground">Aankomst</p>
              <p className="text-lg font-bold text-foreground">{fmtTime(werkbon.aankomstTijd)}</p>
            </div>
            <div className="rounded-lg bg-secondary p-3">
              <p className="text-xs text-muted-foreground">Start</p>
              <p className="text-lg font-bold text-foreground">{fmtTime(werkbon.werkStartTijd)}</p>
            </div>
            <div className="rounded-lg bg-secondary p-3">
              <p className="text-xs text-muted-foreground">Einde</p>
              <p className="text-lg font-bold text-foreground">{fmtTime(werkbon.werkEindeTijd)}</p>
            </div>
          </div>
          <div className="flex gap-2">
            {!werkbon.aankomstTijd && (
              <Button onClick={markAankomst} className="flex-1 bg-primary text-primary-foreground">
                <Clock className="mr-1.5 h-4 w-4" />
                Aankomst
              </Button>
            )}
            {werkbon.aankomstTijd && !werkbon.werkStartTijd && (
              <Button onClick={startWork} className="flex-1 bg-accent text-accent-foreground">
                <Play className="mr-1.5 h-4 w-4" />
                Start werk
              </Button>
            )}
            {timerRunning && !werkbon.werkEindeTijd && (
              <Button onClick={stopWork} variant="destructive" className="flex-1">
                <Pause className="mr-1.5 h-4 w-4" />
                Stop werk
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Work Description */}
      <Card>
        <CardHeader className="p-4 pb-2">
          <CardTitle className="flex items-center gap-2 text-base">
            <ClipboardList className="h-5 w-5 text-primary" />
            Werkzaamheden
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 pt-0">
          <Textarea
            placeholder="Beschrijf de uitgevoerde werkzaamheden..."
            value={werkbon.omschrijving}
            onChange={(e) =>
              setWerkbon((prev) => ({ ...prev, omschrijving: e.target.value }))
            }
            rows={5}
            className="min-h-[120px] text-base"
          />
        </CardContent>
      </Card>

      {/* Parts */}
      <Card>
        <CardHeader className="p-4 pb-2">
          <CardTitle className="flex items-center justify-between text-base">
            <span className="flex items-center gap-2">
              <Package className="h-5 w-5 text-primary" />
              Onderdelen
            </span>
            <Button size="sm" variant="outline" onClick={addPart}>
              <Plus className="mr-1 h-4 w-4" />
              Toevoegen
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 p-4 pt-0">
          {werkbon.onderdelen.length === 0 && (
            <p className="py-4 text-center text-sm text-muted-foreground">
              Nog geen onderdelen toegevoegd
            </p>
          )}
          {werkbon.onderdelen.map((part) => (
            <div
              key={part.id}
              className="flex flex-col gap-2 rounded-lg border border-border bg-secondary/50 p-3"
            >
              <div className="flex gap-2">
                <Input
                  placeholder="Artikelcode"
                  value={part.artikelCode}
                  onChange={(e) => updatePart(part.id, "artikelCode", e.target.value)}
                  className="flex-1"
                />
                <Input
                  type="number"
                  placeholder="Qty"
                  value={part.aantal}
                  onChange={(e) => updatePart(part.id, "aantal", parseInt(e.target.value) || 0)}
                  className="w-20"
                  min={1}
                />
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => removePart(part.id)}
                  className="text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                  <span className="sr-only">Verwijder onderdeel</span>
                </Button>
              </div>
              <Input
                placeholder="Omschrijving"
                value={part.omschrijving}
                onChange={(e) => updatePart(part.id, "omschrijving", e.target.value)}
              />
              <div className="flex items-center gap-4">
                <Label className="flex items-center gap-2 text-sm">
                  <Switch
                    checked={part.teBestellen}
                    onCheckedChange={(v) => updatePart(part.id, "teBestellen", v)}
                  />
                  Te bestellen
                </Label>
                {part.teBestellen && (
                  <Label className="flex items-center gap-2 text-sm">
                    <Switch
                      checked={part.prioriteit}
                      onCheckedChange={(v) => updatePart(part.id, "prioriteit", v)}
                    />
                    <span className="flex items-center gap-1 text-destructive">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      Dringend
                    </span>
                  </Label>
                )}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Follow-up Actions */}
      <Card>
        <CardHeader className="p-4 pb-2">
          <CardTitle className="flex items-center justify-between text-base">
            <span className="flex items-center gap-2">
              <ClipboardList className="h-5 w-5 text-primary" />
              Opvolgacties
            </span>
            <Button size="sm" variant="outline" onClick={addFollowUp}>
              <Plus className="mr-1 h-4 w-4" />
              Toevoegen
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 p-4 pt-0">
          {werkbon.opvolging.length === 0 && (
            <p className="py-4 text-center text-sm text-muted-foreground">
              Geen opvolgacties
            </p>
          )}
          {werkbon.opvolging.map((action) => (
            <div
              key={action.id}
              className="flex flex-col gap-2 rounded-lg border border-border bg-secondary/50 p-3"
            >
              <div className="flex gap-2">
                <Input
                  placeholder="Beschrijving actie..."
                  value={action.omschrijving}
                  onChange={(e) =>
                    updateFollowUp(action.id, "omschrijving", e.target.value)
                  }
                  className="flex-1"
                />
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => removeFollowUp(action.id)}
                  className="text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                  <span className="sr-only">Verwijder actie</span>
                </Button>
              </div>
              <div className="flex gap-2">
                <Select
                  value={action.prioriteit}
                  onValueChange={(v) => updateFollowUp(action.id, "prioriteit", v)}
                >
                  <SelectTrigger className="flex-1">
                    <SelectValue placeholder="Prioriteit" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="laag">Laag</SelectItem>
                    <SelectItem value="normaal">Normaal</SelectItem>
                    <SelectItem value="hoog">Hoog</SelectItem>
                    <SelectItem value="dringend">Dringend</SelectItem>
                  </SelectContent>
                </Select>
                <Input
                  type="date"
                  value={action.vervalDatum}
                  onChange={(e) =>
                    updateFollowUp(action.id, "vervalDatum", e.target.value)
                  }
                  className="flex-1"
                />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Signature */}
      <Card>
        <CardHeader className="p-4 pb-2">
          <CardTitle className="flex items-center gap-2 text-base">
            <PenLine className="h-5 w-5 text-primary" />
            Handtekening klant
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 pt-0">
          <SignaturePad
            onSignatureChange={handleSignature}
            signature={werkbon.handtekening}
          />
        </CardContent>
      </Card>

      {/* PDF Button */}
      <Button
        size="lg"
        className="h-14 bg-primary text-lg font-semibold text-primary-foreground"
        onClick={handleGeneratePDF}
        disabled={pdfGenerating}
      >
        {pdfGenerating ? (
          <span className="flex items-center gap-2">
            <span className="h-5 w-5 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
            PDF aanmaken...
          </span>
        ) : (
          <span className="flex items-center gap-2">
            <FileDown className="h-5 w-5" />
            PDF Genereren
          </span>
        )}
      </Button>
    </div>
  )
}
