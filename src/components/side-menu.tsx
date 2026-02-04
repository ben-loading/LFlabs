'use client'

import { useState, useEffect, useRef } from 'react'
import { ChevronLeft, LogOut, FileText } from 'lucide-react'

const ARCHIVE_LIST_CACHE_MS = 60 * 1000 // 档案列表缓存 60 秒，减少侧栏重复请求
import { useRouter } from 'next/navigation'
import { useAppContext } from '@/lib/context'
import { clearToken, listArchives } from '@/lib/api-client'
import { getSupabaseClient } from '@/lib/supabase/client'
import type { ApiArchive } from '@/lib/types/api'
import { TopUpDialog } from '@/components/topup-dialog'
import { TransactionHistoryDialog } from '@/components/transaction-history-dialog'

interface SideMenuProps {
  isOpen: boolean
  onClose: () => void
  archiveName?: string
  userEmail?: string
}

export function SideMenu({ isOpen, onClose, archiveName, userEmail }: SideMenuProps) {
  const router = useRouter()
  const { user, setUser, balance } = useAppContext()
  const [showTopUp, setShowTopUp] = useState(false)
  const [showHistory, setShowHistory] = useState(false)
  const [archiveList, setArchiveList] = useState<ApiArchive[]>([])
  const [archiveListLoading, setArchiveListLoading] = useState(false)
  const lastArchiveListFetchAt = useRef(0)

  useEffect(() => {
    if (!isOpen || !userEmail) {
      setArchiveListLoading(false)
      return
    }
    const now = Date.now()
    if (now - lastArchiveListFetchAt.current < ARCHIVE_LIST_CACHE_MS) {
      return
    }
    lastArchiveListFetchAt.current = now
    setArchiveListLoading(true)
    listArchives()
      .then((list) => setArchiveList(list ?? []))
      .catch(() => setArchiveList([]))
      .finally(() => setArchiveListLoading(false))
  }, [isOpen, userEmail])

  const handleCreateNewArchive = () => {
    lastArchiveListFetchAt.current = 0
    setUser((prev) => ({
      ...prev,
      archiveName: undefined,
      currentArchiveId: undefined,
      archiveNote: undefined,
    }))
    // 仅清空当前档案选择，保留登录态与账号信息；旧档案仍在后端，下次打开侧栏会重新拉取列表
    onClose()
    router.push('/')
  }

  const handleSelectArchive = (archive: ApiArchive) => {
    setUser((prev) => ({
      ...prev,
      currentArchiveId: archive.id,
      archiveName: archive.name,
    }))
    onClose()
    router.push(`/report?archiveId=${archive.id}`)
  }

  const handleLogout = async () => {
    await getSupabaseClient().auth.signOut()
    clearToken()
    setUser({ isLoggedIn: false })
    onClose()
    router.push('/')
  }

  return (
    <>
      {/* Overlay - Fixed positioning to cover everything including header */}
      <div
        className={`fixed inset-0 bg-black/40 backdrop-blur-sm z-40 transition-all duration-300 ${
          isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={onClose}
      />

      {/* Menu Panel - Slide animation */}
      <div
        className={`fixed left-0 top-0 h-full w-80 glass-effect border-r border-border/50 z-50 flex flex-col transition-all duration-300 ease-out shadow-mystical-lg ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-border/50">
          <span className="text-base font-semibold text-foreground">档案管理</span>
          <button
            onClick={onClose}
            className="text-foreground hover:text-accent transition-smooth p-1 rounded-lg hover:bg-muted/30"
            aria-label="关闭"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        </div>

        {/* Create New Archive Button */}
        <div className="px-6 py-4">
          <button
            onClick={handleCreateNewArchive}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium text-foreground bg-card hover:bg-primary hover:text-primary-foreground border border-border rounded-xl transition-smooth shadow-sm hover:shadow-mystical"
          >
            <span className="text-base">⊕</span>
            <span>创建新档案</span>
          </button>
        </div>

        {/* Archives List - Scrollable */}
        <div className="flex-1 overflow-y-auto px-6 space-y-3">
          {archiveListLoading ? (
            <div className="px-3 py-6 text-center">
              <div className="w-7 h-7 border-2 border-accent border-t-transparent rounded-full animate-spin mx-auto mb-3" />
              <p className="text-sm text-muted-foreground">加载档案列表中…</p>
            </div>
          ) : archiveList.length === 0 ? (
            <div className="px-4 py-3 text-sm text-muted-foreground/70 rounded-xl border border-dashed border-border/60 bg-muted/20">
              暂无档案，创建新档案后将在此展示
            </div>
          ) : (
            <div className="space-y-2">
              {archiveList.map((archive) => {
                const isCurrent = archive.id === user.currentArchiveId
                return (
                  <button
                    key={archive.id}
                    type="button"
                    onClick={() => handleSelectArchive(archive)}
                    className={`w-full text-left px-4 py-3.5 rounded-xl border text-sm font-medium transition-smooth flex items-center gap-3 ${
                      isCurrent
                        ? 'bg-accent/10 border-accent text-foreground shadow-sm'
                        : 'border-border text-muted-foreground hover:text-foreground hover:bg-card hover:border-accent/30 hover:shadow-sm'
                    }`}
                  >
                    <FileText className="w-4 h-4 shrink-0" />
                    <span className="truncate flex-1">{archive.name || archive.id}</span>
                    {isCurrent && <span className="text-[10px] text-accent font-semibold shrink-0 px-2 py-0.5 bg-accent/20 rounded">当前</span>}
                  </button>
                )
              })}
            </div>
          )}

          {/* Divider */}
          <div className="border-t border-border/50 pt-4 mt-4" />

          {/* Menu Items */}
          <div className="space-y-1.5 text-sm">
            <button
              onClick={() => {
                router.push('/deep-reading')
                onClose()
              }}
              className="w-full text-left px-4 py-2.5 text-muted-foreground hover:text-foreground hover:bg-card rounded-lg transition-smooth"
            >
              深度解读
            </button>
            <button
              onClick={() => {
                router.push('/task-center')
                onClose()
              }}
              className="w-full text-left px-4 py-2.5 text-muted-foreground hover:text-foreground hover:bg-card rounded-lg transition-smooth"
            >
              任务中心
            </button>
            <button
              onClick={() => {
                window.open('https://discord.gg/your-server', '_blank')
                onClose()
              }}
              className="w-full text-left px-4 py-2.5 text-muted-foreground hover:text-foreground hover:bg-card rounded-lg transition-smooth"
            >
              Discord 社群
            </button>
            <button
              type="button"
              className="w-full text-left px-4 py-2.5 text-muted-foreground hover:text-foreground hover:bg-card rounded-lg transition-smooth"
            >
              联系客服
            </button>
          </div>
        </div>

        {/* Footer - User Info & Billing */}
        {userEmail && (
          <div className="border-t border-border/50 p-6 space-y-4 bg-card/30">
            {/* Email */}
            <span className="text-sm text-foreground/90 truncate block font-medium">{userEmail}</span>

            {/* Energy Display */}
            <div className="flex items-baseline gap-2.5 pb-1">
              <p className="text-3xl font-semibold text-accent animate-glow">{balance}</p>
              <p className="text-sm text-muted-foreground">能量</p>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3">
              <button
                onClick={() => setShowTopUp(true)}
                className="flex-1 px-4 py-2.5 bg-primary text-primary-foreground rounded-xl text-sm font-medium hover:shadow-mystical transition-smooth shadow-sm"
              >
                充值
              </button>
              <button
                onClick={() => setShowHistory(true)}
                className="flex-1 px-4 py-2.5 border border-border text-foreground rounded-xl text-sm font-medium hover:bg-card hover:border-accent/30 transition-smooth shadow-sm"
              >
                记录
              </button>
            </div>

            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 px-3 py-2.5 text-sm text-muted-foreground hover:text-foreground hover:bg-card/50 rounded-xl transition-smooth border border-transparent hover:border-border/50"
            >
              <LogOut className="w-4 h-4" />
              退出登录
            </button>
          </div>
        )}
      </div>

      {/* Dialogs */}
      <TopUpDialog isOpen={showTopUp} onClose={() => setShowTopUp(false)} />
      <TransactionHistoryDialog
        isOpen={showHistory}
        onClose={() => setShowHistory(false)}
      />
    </>
  )
}

