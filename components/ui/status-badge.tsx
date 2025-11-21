import type React from "react"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

interface StatusBadgeProps {
  status: "active" | "inactive" | "low-stock" | "out-of-stock" | "normal"
  children: React.ReactNode
  className?: string
}

export function StatusBadge({ status, children, className }: StatusBadgeProps) {
  const statusStyles = {
    active: "bg-green-100 text-green-800 hover:bg-green-100",
    inactive: "bg-gray-100 text-gray-800 hover:bg-gray-100",
    "low-stock": "bg-yellow-100 text-yellow-800 hover:bg-yellow-100",
    "out-of-stock": "bg-red-100 text-red-800 hover:bg-red-100",
    normal: "bg-blue-100 text-blue-800 hover:bg-blue-100",
  }

  return <Badge className={cn(statusStyles[status], className)}>{children}</Badge>
}
