import Image from "next/image"

interface GhostLayerLogoProps {
  size?: "sm" | "md" | "lg"
  showTagline?: boolean
  className?: string
}

export function GhostLayerLogo({ size = "md", showTagline = false, className = "" }: GhostLayerLogoProps) {
  const sizes = {
    sm: { image: 32, text: "text-xl", tagline: "text-xs" },
    md: { image: 50, text: "text-2xl", tagline: "text-sm" },
    lg: { image: 60, text: "text-3xl", tagline: "text-base" },
  }

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <Image 
        src="https://slelguoygbfzlpylpxfs.supabase.co/storage/v1/render/image/public/document-uploads/Black-and-Red-Panda-Mascot-E-Sports-Gaming-Logo-2-1762361639970.png?width=8000&height=8000&resize=contain"
        alt="Ghost Logo"
        width={sizes[size].image}
        height={sizes[size].image}
        className="object-contain"
        priority
      />
      <div className="flex flex-col">
        <span className={`${sizes[size].text} font-black tracking-tight text-foreground`}>
          GHOST
        </span>
        {showTagline && (
          <p className={`${sizes[size].tagline} text-primary font-bold leading-none`}>
            Cloaking & Tracking
          </p>
        )}
      </div>
    </div>
  )
}