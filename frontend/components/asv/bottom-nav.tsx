"use client"

/**
 * BottomNav — app navigation.
 * Phones/tablets: a black bar docked at the bottom of the shell.
 * Laptops (lg+):  a black left sidebar with the ASV wordmark.
 * It sits in normal document flow (not fixed) so it never overlaps a screen.
 */
import { Activity, Usb, History, Home } from "lucide-react"

interface BottomNavProps {
  currentScreen: string
  onNavigate: (screen: string) => void
}

const navItems = [
  { id: "splash", code: "00", label: "HERO", icon: Home },
  { id: "connect", code: "01", label: "CONNECT", icon: Usb },
  { id: "detection", code: "02", label: "DETECT", icon: Activity },
  { id: "history", code: "03", label: "LOGS", icon: History },
]

export function BottomNav({ currentScreen, onNavigate }: BottomNavProps) {
  return (
    <nav className="order-last z-50 flex h-[54px] w-full flex-shrink-0 border-t-2 border-black bg-black font-mono lg:order-first lg:h-full lg:w-60 lg:flex-col lg:border-t-0 lg:border-r-2">
      {/* Sidebar wordmark — laptop only */}
      <div className="hidden flex-col gap-1 border-b border-white/10 px-6 py-7 lg:flex">
        <span className="font-hero text-4xl font-extrabold italic tracking-tight text-white">ASV</span>
        <span className="text-[10px] uppercase tracking-[2px] text-white/50">A Silent Voice</span>
      </div>

      <div className="flex flex-1 lg:flex-none lg:flex-col">
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = currentScreen === item.id
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              aria-current={isActive ? "page" : undefined}
              className={`flex h-full flex-1 flex-col items-center justify-center gap-0.5 border-r border-white/10 transition-colors last:border-r-0 lg:h-auto lg:flex-none lg:flex-row lg:justify-start lg:gap-3 lg:border-r-0 lg:border-b lg:border-l-4 lg:px-6 lg:py-4 ${
                isActive
                  ? "border-b-2 border-b-white bg-white/12 font-bold text-white lg:border-b-white/10 lg:border-l-white"
                  : "text-white/45 hover:text-white lg:border-l-transparent lg:hover:bg-white/5"
              }`}
            >
              <div className="flex items-center gap-1 lg:gap-3">
                <span className="text-[9px] font-bold lg:text-[11px]">{item.code}</span>
                <Icon className="h-3.5 w-3.5 lg:h-4 lg:w-4" />
              </div>
              <span className="text-[7px] uppercase tracking-[1.5px] lg:text-xs lg:tracking-[2.5px]">
                {item.label}
              </span>
            </button>
          )
        })}
      </div>

      {/* Sidebar footer — laptop only */}
      <div className="mt-auto hidden border-t border-white/10 px-6 py-5 text-[10px] uppercase leading-relaxed tracking-widest text-white/40 lg:block">
        VER 2.0 · 860 HZ EMG
        <br />
        ESP32 · ADS1115 · AD8232
      </div>
    </nav>
  )
}
