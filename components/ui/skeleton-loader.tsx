import { cn } from "@/lib/utils"

interface SkeletonLoaderProps {
  className?: string
}

export function SkeletonLoader({ className }: SkeletonLoaderProps) {
  return <div className={cn("animate-pulse rounded-md bg-muted", className)} />
}

export function TableSkeleton() {
  return (
    <div className="border rounded-lg">
      <div className="p-4 border-b">
        <div className="flex items-center justify-between">
          <SkeletonLoader className="h-4 w-32" />
          <SkeletonLoader className="h-4 w-24" />
        </div>
      </div>
      {Array.from({ length: 5 }).map((_, i) => (
        <div key={i} className="p-4 border-b last:border-b-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <SkeletonLoader className="h-8 w-8 rounded-lg" />
              <div className="space-y-2">
                <SkeletonLoader className="h-4 w-48" />
                <SkeletonLoader className="h-3 w-24" />
              </div>
            </div>
            <div className="flex items-center gap-4">
              <SkeletonLoader className="h-6 w-16 rounded-full" />
              <SkeletonLoader className="h-6 w-20 rounded-full" />
              <SkeletonLoader className="h-8 w-8 rounded" />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

export function CardSkeleton() {
  return (
    <div className="border rounded-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <SkeletonLoader className="h-4 w-32" />
        <SkeletonLoader className="h-4 w-4" />
      </div>
      <SkeletonLoader className="h-8 w-24 mb-2" />
      <SkeletonLoader className="h-3 w-40" />
    </div>
  )
}

export function ChartSkeleton() {
  return (
    <div className="border rounded-lg p-6">
      <div className="mb-4">
        <SkeletonLoader className="h-6 w-48 mb-2" />
        <SkeletonLoader className="h-4 w-64" />
      </div>
      <SkeletonLoader className="h-64 w-full" />
    </div>
  )
}
