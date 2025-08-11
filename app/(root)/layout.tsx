import type React from "react"
import Providers from "@/app/providers"

export default function SectionLayout({ children }: { children: React.ReactNode }) {
  return <Providers>{children}</Providers>
}
