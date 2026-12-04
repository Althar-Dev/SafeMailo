import Image from "next/image"
import { cn } from "@/lib/utils"

interface AppIconProps {
  className?: string
  size?: number
}

export function AppIcon({ className, size = 24 }: AppIconProps) {
  return (
    <div 
      className={cn("relative flex items-center justify-center shrink-0", className)} 
      style={{ width: size, height: size }}
    >
      <Image
        src="/assets/img/icon.png"
        alt="SafeMailo Icon"
        width={size}
        height={size}
        className="object-contain"
      />
    </div>
  )
}
