"use client"

import { useState } from "react"
import { AppHeader } from "@/components/app-header"
import { CustomerSelect } from "@/components/customer-select"
import { DeviceSelect } from "@/components/device-select"
import { WerkbonForm } from "@/components/werkbon-form"
import { customers, devices } from "@/lib/mock-data"
import type { Customer, Device } from "@/lib/types"

type Screen = "customers" | "devices" | "werkbon"

export default function HomePage() {
  const [screen, setScreen] = useState<Screen>("customers")
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null)
  const [selectedDevice, setSelectedDevice] = useState<Device | null>(null)

  const handleCustomerSelect = (customer: Customer) => {
    setSelectedCustomer(customer)
    setScreen("devices")
  }

  const handleDeviceSelect = (device: Device) => {
    setSelectedDevice(device)
    setScreen("werkbon")
  }

  const subtitles: Record<Screen, string> = {
    customers: "Selecteer klant",
    devices: "Selecteer toestel",
    werkbon: "Werkbon",
  }

  return (
    <main className="mx-auto flex min-h-dvh max-w-lg flex-col gap-4 p-4">
      <AppHeader subtitle={subtitles[screen]} />

      {screen === "customers" && (
        <CustomerSelect
          customers={customers}
          onSelect={handleCustomerSelect}
        />
      )}

      {screen === "devices" && selectedCustomer && (
        <DeviceSelect
          customer={selectedCustomer}
          devices={devices}
          onSelect={handleDeviceSelect}
          onBack={() => setScreen("customers")}
        />
      )}

      {screen === "werkbon" && selectedCustomer && selectedDevice && (
        <WerkbonForm
          klant={selectedCustomer}
          toestel={selectedDevice}
          onBack={() => setScreen("devices")}
        />
      )}
    </main>
  )
}
