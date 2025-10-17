"use client"

import type React from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"

import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import {
  Heart,
  Sparkles,
  DollarSign,
  X,
  Pause,
  Play,
  MoreVertical,
  Send,
  CheckCircle2,
  Bookmark,
  Globe,
  MessageCircle,
} from "lucide-react"
import type { Post, Comment } from "@/lib/types"
import { cn } from "@/lib/utils"
import { CheckoutModal } from "@/components/checkout-modal"

interface FloatingReaction {
  id: string
  emoji: string
  x: number
  y: number
}

interface CommentPosition {
  x: number
  y: number
}

interface StoryViewerProps {
  posts: Post[]
  onClose?: () => void
}

export function StoryViewer({ posts, onClose }: StoryViewerProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [furthestReached, setFurthestReached] = useState(0)
  const [likedPosts, setLikedPosts] = useState<Set<string>>(new Set())
  const [totalEarned, setTotalEarned] = useState(0)
  const [showMoneyAnimation, setShowMoneyAnimation] = useState(false)
  const [touchStart, setTouchStart] = useState(0)
  const [touchEnd, setTouchEnd] = useState(0)
  const [showCompletionModal, setShowCompletionModal] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [visibleComments, setVisibleComments] = useState<Comment[]>([])
  const [replyText, setReplyText] = useState("")
  const [isHeartAnimating, setIsHeartAnimating] = useState(false)
  const [showInvestmentModal, setShowInvestmentModal] = useState(false)
  const [showCheckoutModal, setShowCheckoutModal] = useState(false)
  const [showWithdrawalModal, setShowWithdrawalModal] = useState(false)
  const [showConfetti, setShowConfetti] = useState(false)
  const [slideDirection, setSlideDirection] = useState<"left" | "right" | null>(null)
  const [shownCommentsCount, setShownCommentsCount] = useState(0)
  const [displayedComment, setDisplayedComment] = useState<Comment | null>(null)
  const [commentPosition, setCommentPosition] = useState<CommentPosition>({ x: 10, y: 25 })
  const [floatingReactions, setFloatingReactions] = useState<FloatingReaction[]>([])
  const [dynamicLikes, setDynamicLikes] = useState(0)
  const [lastTap, setLastTap] = useState(0)
  const [doubleTapHeart, setDoubleTapHeart] = useState(false)
  const imageRef = useRef<HTMLDivElement>(null)
  const [allComments, setAllComments] = useState<Comment[]>([])
  const commentTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  const currentPost = posts[currentIndex]
  const isLiked = likedPosts.has(currentPost.id)
  const isLastPost = currentIndex === posts.length - 1
  const canAdvanceWithoutLiking = currentIndex < furthestReached

  useEffect(() => {
    setVisibleComments([])

    const comments = currentPost.comments || []
    comments.forEach((comment, index) => {
      setTimeout(
        () => {
          setVisibleComments((prev) => [...prev, comment])
        },
        (index + 1) * 2000,
      )
    })
  }, [currentIndex, currentPost.comments])

  useEffect(() => {
    const comments = currentPost.comments || []
    setAllComments(comments)
    setShownCommentsCount(0)
    setDisplayedComment(null)

    if (comments.length === 0) {
      return
    }

    if (commentTimeoutRef.current) {
      clearTimeout(commentTimeoutRef.current)
    }

    const cycleComments = (index: number, count: number) => {
      if (count >= 3) {
        return
      }

      const delay = Math.random() * 2000 + 13000

      commentTimeoutRef.current = setTimeout(() => {
        const nextIndex = index % comments.length
        setDisplayedComment(comments[nextIndex])
        setCommentPosition({
          x: Math.random() * 40 + 15,
          y: Math.random() * 25 + 30,
        })
        setShownCommentsCount(count + 1)

        cycleComments(nextIndex + 1, count + 1)
      }, delay)
    }

    const initialDelay = Math.random() * 2000 + 8000
    commentTimeoutRef.current = setTimeout(() => {
      setDisplayedComment(comments[0])
      setCommentPosition({
        x: Math.random() * 40 + 15,
        y: Math.random() * 25 + 30,
      })
      setShownCommentsCount(1)
      cycleComments(1, 1)
    }, initialDelay)

    return () => {
      if (commentTimeoutRef.current) {
        clearTimeout(commentTimeoutRef.current)
      }
    }
  }, [currentIndex, currentPost.comments])

  useEffect(() => {
    const reactionEmojis = ["❤️", "🔥", "❤️", "🔥", "❤️"]

    const generateReaction = () => {
      const emoji = reactionEmojis[Math.floor(Math.random() * reactionEmojis.length)]
      const x = Math.random() * 80 + 10
      const y = Math.random() * 20 + 40

      const newReaction: FloatingReaction = {
        id: `reaction-${Date.now()}-${Math.random()}`,
        emoji,
        x,
        y,
      }

      setFloatingReactions((prev) => [...prev, newReaction])
      setDynamicLikes((prev) => prev + 1)

      setTimeout(() => {
        setFloatingReactions((prev) => prev.filter((r) => r.id !== newReaction.id))
      }, 3000)
    }

    const scheduleNextReaction = () => {
      const delay = Math.random() * 5000 + 5000
      setTimeout(() => {
        generateReaction()
        scheduleNextReaction()
      }, delay)
    }

    scheduleNextReaction()

    return () => {
      // Cleanup is handled by the timeout chain
    }
  }, [currentIndex])

  const handleLike = () => {
    if (isLiked) return

    setLikedPosts((prev) => new Set(prev).add(currentPost.id))
    setTotalEarned((prev) => prev + 5)
    setShowMoneyAnimation(true)
    setShowConfetti(true)
    setIsHeartAnimating(true)

    setTimeout(() => setShowMoneyAnimation(false), 1000)
    setTimeout(() => setShowConfetti(false), 2000)
    setTimeout(() => setIsHeartAnimating(false), 600)

    if (isLastPost) {
      setTimeout(() => {
        setShowCompletionModal(true)
      }, 1500)
    } else {
      setTimeout(() => {
        handleNext()
      }, 1500)
    }
  }

  const handleDoubleTap = (e: React.MouseEvent | React.TouchEvent) => {
    const currentTime = new Date().getTime()
    const tapLength = currentTime - lastTap

    if (tapLength < 300 && tapLength > 0) {
      if (!isLiked) {
        handleLike()
        setDoubleTapHeart(true)
        setTimeout(() => setDoubleTapHeart(false), 1000)
      }
    }

    setLastTap(currentTime)
  }

  const handleSendReply = () => {
    if (!replyText.trim()) return

    const userComment: Comment = {
      id: `user-${Date.now()}`,
      userName: "Você",
      userAvatar: "/placeholder.svg",
      text: replyText.trim(),
      timestamp: new Date().toISOString(),
    }

    const updatedComments = [...allComments, userComment]
    setAllComments(updatedComments)

    setDisplayedComment(userComment)
    setCommentPosition({
      x: Math.random() * 40 + 15,
      y: Math.random() * 25 + 30,
    })

    setReplyText("")
  }

  const handleNext = () => {
    if (currentIndex < posts.length - 1) {
      setSlideDirection("left")
      setTimeout(() => {
        const nextIndex = currentIndex + 1
        setCurrentIndex(nextIndex)
        if (nextIndex > furthestReached) {
          setFurthestReached(nextIndex)
        }
        setDynamicLikes(0)
        setSlideDirection(null)
      }, 75)
    }
  }

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setSlideDirection("right")
      setTimeout(() => {
        setCurrentIndex((prev) => prev - 1)
        setDynamicLikes(0)
        setSlideDirection(null)
      }, 75)
    }
  }

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStart(e.targetTouches[0].clientX)
  }

  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX)
  }

  const handleTouchEnd = () => {
    if (!touchStart || !touchEnd) return

    const distance = touchStart - touchEnd
    const isLeftSwipe = distance > 50
    const isRightSwipe = distance < -50

    if (isLeftSwipe) {
      handleNext()
    }
    if (isRightSwipe) {
      handlePrevious()
    }

    setTouchStart(0)
    setTouchEnd(0)
  }

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") handleNext()
      if (e.key === "ArrowLeft") handlePrevious()
      if (e.key === "Escape" && onClose) onClose()
    }

    window.addEventListener("keydown", handleKeyDown)
    return () => window.removeEventListener("keydown", handleKeyDown)
  }, [currentIndex])

  const handleInvestment = () => {
    setShowCompletionModal(false)
    setShowInvestmentModal(true)
  }

  const handlePayment = () => {
    setShowInvestmentModal(false)
    setShowCheckoutModal(true)
  }

  const handlePaymentSuccess = () => {
    setShowCheckoutModal(false)
    setTimeout(() => {
      setShowWithdrawalModal(true)
    }, 500)
  }

  return (
    <div className="fixed inset-0 bg-black/20 backdrop-blur-md z-50 overflow-hidden touch-none">
      <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/30 pointer-events-none" />

      <div className="absolute top-0 left-0 right-0 z-30 flex gap-1 p-2 pt-safe">
        {posts.map((post, index) => (
          <div key={index} className="flex-1 h-1 bg-white/30 rounded-full overflow-hidden">
            <div
              className={cn(
                "h-full bg-white transition-all duration-300",
                index <= currentIndex && "w-full",
                index > currentIndex && "w-0",
              )}
            />
          </div>
        ))}
      </div>

      <div className="absolute top-0 left-0 right-0 z-30 px-4 pt-4 pb-2 bg-gradient-to-b from-black/70 to-transparent pt-safe">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            <Avatar className="w-10 h-10 border-2 border-white flex-shrink-0">
              <AvatarImage src={currentPost.creatorAvatar || "/placeholder.svg"} alt={currentPost.creatorName} />
              <AvatarFallback>{currentPost.creatorName[0]}</AvatarFallback>
            </Avatar>
            <div className="flex items-center gap-2 min-w-0">
              <p className="font-semibold text-white text-sm flex items-center gap-1.5 truncate">
                {currentPost.creatorName}
                <Globe className="w-4 h-4 text-cyan-400 flex-shrink-0" />
              </p>
              <span className="text-white/80 text-xs flex-shrink-0">2h</span>
            </div>
          </div>

          <div className="flex items-center gap-1 flex-shrink-0">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsPaused(!isPaused)}
              className="w-10 h-10 text-white hover:bg-white/20 active:bg-white/30 touch-manipulation"
            >
              {isPaused ? <Play className="w-5 h-5" /> : <Pause className="w-5 h-5" />}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="w-10 h-10 text-white hover:bg-white/20 cursor-default touch-manipulation"
            >
              <MoreVertical className="w-5 h-5" />
            </Button>
            {onClose && (
              <Button
                variant="ghost"
                size="icon"
                className="w-10 h-10 text-white hover:bg-white/20 cursor-default touch-manipulation"
              >
                <X className="w-5 h-5" />
              </Button>
            )}
          </div>
        </div>
      </div>

      <div
        key={currentPost.id}
        ref={imageRef}
        className={cn(
          "absolute inset-0 flex items-center justify-center transition-opacity duration-75 select-none bg-black",
          slideDirection === "left" && "animate-slide-out-left",
          slideDirection === "right" && "animate-slide-out-right",
        )}
        onClick={handleDoubleTap}
        onTouchEnd={handleDoubleTap}
      >
        <img
          src={currentPost.imageUrl || "/placeholder.svg?height=800&width=600"}
          alt="Story"
          className="w-full h-full object-contain select-none pointer-events-none"
          draggable={false}
          loading="eager"
          onError={(e) => {
            console.log("[v0] Erro ao carregar imagem:", currentPost.id, currentPost.imageUrl)
            e.currentTarget.src = "/beautiful-landscape.png"
          }}
        />

        {doubleTapHeart && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-20">
            <Heart className="w-32 h-32 fill-white text-white animate-ping-once" />
          </div>
        )}

        <button
          onClick={(e) => {
            e.stopPropagation()
            handlePrevious()
          }}
          disabled={currentIndex === 0}
          className="absolute left-0 top-0 bottom-0 w-1/3 cursor-pointer focus:outline-none disabled:cursor-not-allowed z-10 active:bg-white/5 touch-manipulation"
          aria-label="Anterior"
        />

        {canAdvanceWithoutLiking && (
          <button
            onClick={(e) => {
              e.stopPropagation()
              handleNext()
            }}
            className="absolute right-0 top-0 bottom-0 w-1/3 cursor-pointer focus:outline-none z-10 active:bg-white/5 touch-manipulation"
            aria-label="Próximo"
          />
        )}
      </div>

      {displayedComment && (
        <div
          className="absolute z-20 pointer-events-none px-4"
          style={{
            left: `${commentPosition.x}%`,
            top: `${commentPosition.y}%`,
            maxWidth: "min(280px, 75vw)",
            transform: "translateX(-50%)",
          }}
        >
          <div className="animate-comment-quick">
            <div className="bg-black/70 backdrop-blur-xl rounded-2xl px-3.5 py-2.5 shadow-2xl border border-white/10">
              <div className="flex items-center gap-2 mb-1.5">
                <Avatar className="w-6 h-6 flex-shrink-0 border border-white/20">
                  <AvatarImage
                    src={displayedComment.userAvatar || "/placeholder.svg"}
                    alt={displayedComment.userName}
                  />
                  <AvatarFallback className="text-[9px]">{displayedComment.userName[0]}</AvatarFallback>
                </Avatar>
                <p className="text-white text-xs font-semibold flex items-center gap-1.5">
                  {displayedComment.userName}
                  {displayedComment.userName !== "Você" && <CheckCircle2 className="w-3.5 h-3.5 text-blue-400" />}
                </p>
              </div>
              <p className="text-white/95 text-sm leading-relaxed pl-8">{displayedComment.text}</p>
            </div>
          </div>
        </div>
      )}

      <div className="absolute inset-0 z-20 bg-gradient-to-b from-black/30 via-transparent to-black/30 pointer-events-none" />

      <div className="hidden lg:block">
        {currentIndex > 0 && (
          <Button
            variant="ghost"
            size="icon"
            onClick={handlePrevious}
            className="absolute left-4 top-1/2 -translate-y-1/2 z-20 bg-white/20 backdrop-blur-sm hover:bg-white/30 text-white"
          >
            <ChevronLeft className="w-6 h-6" />
          </Button>
        )}
        {canAdvanceWithoutLiking && (
          <Button
            variant="ghost"
            size="icon"
            onClick={handleNext}
            className="absolute right-4 top-1/2 -translate-y-1/2 z-20 bg-white/20 backdrop-blur-sm hover:bg-white/30 text-white"
          >
            <ChevronRight className="w-6 h-6" />
          </Button>
        )}
      </div>

      <div className="absolute bottom-0 left-0 right-0 z-30 pb-safe">
        <div className="bg-gradient-to-t from-black/80 via-black/60 to-transparent px-4 pt-10 pb-4">
          <div className="flex items-center justify-center gap-2 mb-4 flex-wrap">
            <div className="flex items-center gap-2 bg-black/50 backdrop-blur-md px-3.5 py-2 rounded-full border border-white/10">
              <Heart className="w-4 h-4 fill-cyan-500 text-cyan-500" />
              <span className="font-semibold text-sm text-white">
                {(currentPost.likes + dynamicLikes).toLocaleString()}
              </span>
            </div>
            <div className="flex items-center gap-2 bg-emerald-600/50 backdrop-blur-md px-3.5 py-2 rounded-full border border-emerald-400/30">
              <DollarSign className="w-4 h-4 text-emerald-300" />
              <span className="font-bold text-emerald-300 text-base">R$ {totalEarned.toFixed(2)}</span>
            </div>
            <div className="bg-black/50 backdrop-blur-md px-3.5 py-2 rounded-full border border-white/10">
              <span className="text-white text-sm font-medium">
                {currentIndex + 1}/{posts.length}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex-1 bg-black/50 backdrop-blur-md border border-white/20 rounded-full px-4 py-3 flex items-center min-w-0">
              <input
                type="text"
                placeholder="Compartilhe sua admiração..."
                className="flex-1 bg-transparent text-white placeholder:text-gray-400 text-sm focus:outline-none min-w-0"
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    handleSendReply()
                  }
                }}
              />
              <MessageCircle className="w-4 h-4 text-gray-400 ml-2 flex-shrink-0" />
            </div>
            <Button
              variant="ghost"
              size="icon"
              className={cn(
                "w-12 h-12 text-white hover:bg-white/20 active:bg-white/30 rounded-full transition-all flex-shrink-0 touch-manipulation",
                isLiked && "scale-110",
                isHeartAnimating && "scale-125",
              )}
              onClick={(e) => {
                e.stopPropagation()
                handleLike()
              }}
            >
              <Heart className={cn("w-6 h-6", isLiked && "fill-cyan-500 text-cyan-500")} />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="w-12 h-12 text-white hover:bg-white/20 active:bg-white/30 rounded-full flex-shrink-0 touch-manipulation"
              onClick={handleSendReply}
            >
              <Send className="w-5 h-5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="w-12 h-12 text-white hover:bg-white/20 active:bg-white/30 rounded-full flex-shrink-0 touch-manipulation"
            >
              <Bookmark className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </div>

      {floatingReactions.map((reaction) => (
        <div
          key={reaction.id}
          className="absolute animate-float-reaction"
          style={{
            left: `${reaction.x}%`,
            top: `${reaction.y}%`,
          }}
        >
          <span className="text-3xl drop-shadow-2xl">{reaction.emoji}</span>
        </div>
      ))}

      {showMoneyAnimation && (
        <div className="absolute inset-0 z-40 pointer-events-none flex items-center justify-center">
          <div className="animate-float-up">
            <div className="bg-gradient-to-r from-green-400 to-emerald-500 text-white px-6 py-3 rounded-full text-xl font-bold shadow-2xl flex items-center gap-2">
              <DollarSign className="w-6 h-6" />
              +R$ 5,00
              <Sparkles className="w-6 h-6" />
            </div>
          </div>
        </div>
      )}

      {showConfetti && (
        <div className="absolute inset-0 z-40 pointer-events-none">
          {[...Array(30)].map((_, i) => (
            <div
              key={i}
              className="absolute animate-confetti"
              style={{
                left: `${Math.random() * 100}%`,
                top: `-10%`,
                animationDelay: `${Math.random() * 0.3}s`,
              }}
            >
              <Sparkles className="w-4 h-4 text-yellow-400" />
            </div>
          ))}
        </div>
      )}

      {showCompletionModal && (
        <div className="absolute inset-0 z-40 bg-black/95 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto overscroll-contain">
          <div className="bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 rounded-2xl p-6 max-w-sm w-full text-center space-y-4 animate-slide-in shadow-2xl border border-blue-500/30 my-auto">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-cyan-600 to-blue-600 rounded-full animate-bounce shadow-lg shadow-cyan-500/50">
              <Globe className="w-8 h-8 text-white" />
            </div>

            <div className="space-y-1">
              <h2 className="text-2xl font-bold text-white">Incrível! 🌍</h2>
              <p className="text-gray-300 text-sm">Você apreciou as maravilhas do mundo</p>
            </div>

            <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-4 border border-cyan-500/30">
              <p className="text-xs text-gray-400 mb-1">Você Ganhou na Demo</p>
              <p className="text-4xl font-bold text-emerald-400">R$ {totalEarned.toFixed(2)}</p>
            </div>

            <div className="bg-gradient-to-r from-cyan-600/20 to-blue-600/20 backdrop-blur-sm rounded-xl p-4 border border-cyan-500/40 space-y-2">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Sparkles className="w-5 h-5 text-cyan-400" />
                <p className="text-cyan-400 font-bold text-sm uppercase tracking-wide">Acesso Total Liberado</p>
                <Sparkles className="w-5 h-5 text-cyan-400" />
              </div>
              <p className="text-white font-semibold text-base leading-relaxed">
                Invista apenas <span className="text-cyan-400 font-bold text-xl">R$ 25</span> e desbloqueie:
              </p>
              <div className="space-y-2 text-left">
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-400 flex-shrink-0 mt-0.5" />
                  <p className="text-white text-sm leading-relaxed">
                    Saque seus <span className="font-bold text-emerald-400">R$ {totalEarned.toFixed(2)}</span> AGORA
                  </p>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-400 flex-shrink-0 mt-0.5" />
                  <p className="text-white text-sm leading-relaxed">
                    <span className="font-bold text-cyan-400">+5.000 paisagens</span> das 7 Maravilhas do Mundo
                  </p>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-400 flex-shrink-0 mt-0.5" />
                  <p className="text-white text-sm leading-relaxed">
                    Continue ganhando <span className="font-bold text-yellow-400">R$ 5,00 por curtida</span> ilimitado
                  </p>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-400 flex-shrink-0 mt-0.5" />
                  <p className="text-white text-sm leading-relaxed">
                    Grupo VIP Telegram com <span className="font-bold text-purple-400">+8.000 membros</span> ativos
                  </p>
                </div>
              </div>
              <div className="bg-orange-600/30 backdrop-blur-sm rounded-lg p-2.5 mt-3 border border-orange-500/40">
                <p className="text-orange-300 text-xs font-semibold">⚡ URGENTE: Apenas 23 vagas restantes hoje</p>
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <Button
                onClick={handleInvestment}
                size="lg"
                className="w-full bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold text-base h-14 shadow-lg shadow-cyan-500/50 border border-cyan-400/30 touch-manipulation"
              >
                🚀 Investir R$ 25 e Liberar Tudo
              </Button>
            </div>
          </div>
        </div>
      )}

      {showInvestmentModal && (
        <div className="absolute inset-0 z-40 bg-black/95 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto overscroll-contain">
          <div className="bg-gradient-to-br from-cyan-600 via-blue-600 to-indigo-600 rounded-2xl p-6 max-w-sm w-full text-center space-y-4 animate-slide-in shadow-2xl my-auto">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-white rounded-full animate-bounce">
              <DollarSign className="w-8 h-8 text-cyan-600" />
            </div>

            <div className="space-y-1">
              <h2 className="text-2xl font-bold text-white">Último Passo! 🎯</h2>
              <p className="text-white/90 text-sm">Confirme e desbloqueie o mundo inteiro</p>
            </div>

            <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4 border border-white/30 space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-white/80 text-sm">Investimento único</span>
                <span className="text-white font-bold text-xl">R$ 25,00</span>
              </div>
              <div className="h-px bg-white/20" />
              <div className="flex justify-between items-center">
                <span className="text-white/80 text-sm">Você saca agora</span>
                <span className="text-green-400 font-bold text-xl">R$ {totalEarned.toFixed(2)}</span>
              </div>
              <div className="h-px bg-white/20" />
              <div className="flex justify-between items-center">
                <span className="text-white/80 text-sm">Grupo VIP Telegram</span>
                <span className="text-cyan-400 font-bold text-sm">Acesso vitalício</span>
              </div>
            </div>

            <div className="bg-gradient-to-r from-emerald-500/30 to-teal-500/30 backdrop-blur-sm rounded-xl p-3.5 border border-emerald-400/40">
              <p className="text-white text-sm font-semibold mb-1.5">🌍 O que você está ganhando:</p>
              <p className="text-white/90 text-xs leading-relaxed">
                Acesso ilimitado a mais de 5.000 imagens das paisagens mais épicas do planeta: Machu Picchu, Grande
                Muralha da China, Cristo Redentor, Taj Mahal, Coliseu, Chichén Itzá, Petra e MUITO mais. Ganhe R$ 5,00
                por curtida SEM LIMITE.
              </p>
            </div>

            <div className="bg-yellow-500/20 backdrop-blur-sm rounded-lg p-2.5 border border-yellow-400/30">
              <p className="text-yellow-300 text-xs font-bold">
                ⏰ Oferta expira em: <span className="text-white">14:59</span>
              </p>
            </div>

            <div className="space-y-2 pt-2">
              <Button
                onClick={handlePayment}
                size="lg"
                className="w-full bg-white text-cyan-600 hover:bg-white/90 font-bold text-base h-14 animate-pulse-glow touch-manipulation"
              >
                💳 Confirmar R$ 25 e Liberar Tudo
              </Button>

              <Button
                onClick={() => setShowInvestmentModal(false)}
                variant="ghost"
                size="sm"
                className="w-full text-white/60 hover:bg-white/10 font-semibold text-xs h-10 touch-manipulation"
              >
                Voltar
              </Button>
            </div>
          </div>
        </div>
      )}

      {showCheckoutModal && (
        <CheckoutModal
          totalAmount={25}
          totalEarned={totalEarned}
          onClose={() => setShowCheckoutModal(false)}
          onSuccess={handlePaymentSuccess}
        />
      )}

      {showWithdrawalModal && (
        <div className="absolute inset-0 z-40 bg-black/95 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto overscroll-contain">
          <div className="bg-gradient-to-br from-green-500 via-emerald-600 to-teal-600 rounded-2xl p-6 max-w-sm w-full text-center space-y-4 animate-slide-in shadow-2xl my-auto">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-white rounded-full animate-bounce">
              <CheckCircle2 className="w-8 h-8 text-green-600" />
            </div>

            <div className="space-y-1">
              <h2 className="text-2xl font-bold text-white">Saque Liberado!</h2>
              <p className="text-white/90 text-sm">Seu investimento foi confirmado</p>
            </div>

            <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4 border border-white/30">
              <p className="text-xs text-white/80 mb-1">Disponível para saque</p>
              <p className="text-4xl font-bold text-white">R$ {totalEarned.toFixed(2)}</p>
            </div>

            <div className="bg-white/20 backdrop-blur-sm rounded-xl p-3.5 border border-white/30">
              <p className="text-white text-sm leading-relaxed">
                Continue curtindo as maravilhas do mundo no app completo e ganhe MUITO mais! Cada curtida vale R$ 5,00
                sem limite.
              </p>
            </div>

            <div className="space-y-2 pt-2">
              <Button
                onClick={() => {
                  /* Aqui iria para a tela de saque real */
                }}
                size="lg"
                className="w-full bg-white text-green-600 hover:bg-white/90 font-bold text-base h-14 animate-pulse-glow touch-manipulation"
              >
                💰 Sacar R$ {totalEarned.toFixed(2)} Agora
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
