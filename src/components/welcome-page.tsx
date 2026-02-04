'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Menu } from 'lucide-react'
import { LoginModal } from '@/components/login-modal'
import { SideMenu } from '@/components/side-menu'
import { useAppContext } from '@/lib/context'

export function WelcomePage() {
  const router = useRouter()
  const { user } = useAppContext()
  const [showLoginModal, setShowLoginModal] = useState(false)
  const [showMenu, setShowMenu] = useState(false)

  const handleMenuClick = () => {
    if (user.isLoggedIn) {
      setShowMenu(true)
    } else {
      setShowLoginModal(true)
    }
  }

  const handleStartDecode = () => {
    if (!user.isLoggedIn) {
      setShowLoginModal(true)
      return
    }
    router.push('/input')
  }

  return (
    <>
      <main className="min-h-screen bg-background text-foreground max-w-md mx-auto flex flex-col relative overflow-hidden">
        {/* Mystical background gradient */}
        <div className="absolute inset-0 mystical-gradient opacity-40 pointer-events-none" />
        
        {/* Header */}
        <header className="sticky top-0 z-50 glass-effect border-b border-border/50">
          <div className="flex items-center justify-between px-5 py-4">
            <button
              onClick={handleMenuClick}
              className="text-foreground hover:text-primary transition-smooth"
              aria-label="菜单"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="text-lg font-semibold text-primary tracking-wide">人生解码</span>
            <div className="w-5" />
          </div>
        </header>

        {/* Content */}
        <div className="flex-1 flex flex-col items-center justify-center px-6 py-12 space-y-10 relative z-10">
          <div className="text-center space-y-5 animate-fade-in-up">
            <h1 className="text-5xl font-serif font-semibold tracking-widest text-balance leading-tight">
              人生解码
            </h1>
            <div className="w-16 h-0.5 bg-gradient-to-r from-transparent via-accent to-transparent mx-auto animate-glow" />
            <p className="text-base text-muted-foreground leading-relaxed max-w-xs mx-auto text-pretty">
              以科学和命理，重新认识自我的蜕程
            </p>
          </div>

          <button
            onClick={handleStartDecode}
            className="w-full max-w-xs h-14 bg-primary text-primary-foreground rounded-xl font-medium text-base tracking-wider hover:shadow-mystical transition-smooth shadow-mystical"
          >
            开启解码
          </button>

          <p className="text-xs text-muted-foreground/80 animate-pulse-subtle">
            不用担心，这份编码会得到安全的保护
          </p>
        </div>
      </main>

      <LoginModal
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        onSuccess={() => {
          setShowLoginModal(false)
          router.push('/input')
        }}
      />
      <SideMenu
        isOpen={showMenu}
        onClose={() => setShowMenu(false)}
        archiveName={user.archiveName}
        userEmail={user.email}
      />
    </>
  )
}
