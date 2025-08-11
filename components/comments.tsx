"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { ScrollArea } from "@/components/ui/scroll-area"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Separator } from "@/components/ui/separator"
import { MoreHorizontal, Send } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

type Comment = {
  id: string
  username: string
  message: string
  createdAt: number
}

const MAX_LEN = 400

function initials(name: string) {
  const parts = name.trim().split(/\s+/).slice(0, 2)
  const init = parts.map((p) => p[0]?.toUpperCase()).join("")
  return init || "U"
}

function timeAgo(ts: number) {
  const diff = Date.now() - ts
  const sec = Math.floor(diff / 1000)
  if (sec < 10) return "just now"
  if (sec < 60) return `${sec}s ago`
  const min = Math.floor(sec / 60)
  if (min < 60) return `${min}m ago`
  const hr = Math.floor(min / 60)
  if (hr < 24) return `${hr}h ago`
  const d = Math.floor(hr / 24)
  return `${d}d ago`
}

function useBroadcast<T = unknown>(channelName: string, onMessage: (data: T) => void) {
  const ref = React.useRef<BroadcastChannel | null>(null)
  React.useEffect(() => {
    if (typeof window === "undefined") return
    const ch = new BroadcastChannel(channelName)
    ref.current = ch
    ch.onmessage = (ev) => onMessage(ev.data as T)
    return () => ch.close()
  }, [channelName, onMessage])
  const post = React.useCallback((data: T) => ref.current?.postMessage(data), [])
  return post
}

export function CommentsPanel() {
  const { toast } = useToast()
  const [username, setUsername] = React.useState("")
  const [message, setMessage] = React.useState("")
  const [comments, setComments] = React.useState<Comment[]>([])
  const [remaining, setRemaining] = React.useState(MAX_LEN)

  // Load persisted state
  React.useEffect(() => {
    try {
      const savedUser = localStorage.getItem("lc:username") || ""
      setUsername(savedUser)
      const saved = localStorage.getItem("lc:comments")
      if (saved) {
        const parsed = JSON.parse(saved) as Comment[]
        setComments(parsed)
      }
    } catch {
      // ignore
    }
  }, [])

  // Persist comments and username
  React.useEffect(() => {
    try {
      localStorage.setItem("lc:comments", JSON.stringify(comments))
    } catch {
      // ignore
    }
  }, [comments])

  React.useEffect(() => {
    try {
      localStorage.setItem("lc:username", username)
    } catch {
      // ignore
    }
  }, [username])

  // Broadcast across tabs
  const postBroadcast = useBroadcast<{ type: "add" | "delete"; payload: any }>("lc:channel", (data) => {
    if (data.type === "add") {
      setComments((prev) => {
        if (prev.some((c) => c.id === data.payload.id)) return prev
        return [data.payload as Comment, ...prev]
      })
    } else if (data.type === "delete") {
      const id = String(data.payload)
      setComments((prev) => prev.filter((c) => c.id !== id))
    }
  })

  const onChangeMessage = (v: string) => {
    const trimmed = v.slice(0, MAX_LEN)
    setMessage(trimmed)
    setRemaining(MAX_LEN - trimmed.length)
  }

  const submit = () => {
    const name = username.trim()
    const body = message.trim()
    if (!name || !body) {
      toast({
        title: "Missing fields",
        description: "Please enter your name and a comment.",
      })
      return
    }
    const newComment: Comment = {
      id: crypto.randomUUID(),
      username: name.slice(0, 60),
      message: body,
      createdAt: Date.now(),
    }
    setComments((prev) => [newComment, ...prev])
    postBroadcast({ type: "add", payload: newComment })
    setMessage("")
    setRemaining(MAX_LEN)
    toast({
      title: "Comment posted",
      description: "Your comment is live.",
    })
  }

  // Keyboard: Cmd/Ctrl+Enter
  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault()
      submit()
    }
  }

  const deleteComment = (id: string) => {
    setComments((prev) => prev.filter((c) => c.id !== id))
    postBroadcast({ type: "delete", payload: id })
  }

  return (
    <div className="flex h-full min-h-[480px] flex-col gap-2">
      {/* Form */}
      <div role="form" aria-label="Post a comment" className="rounded-lg border bg-background/50 p-2 shadow-sm">
        <div className="flex items-center gap-2">
          <Input
            aria-label="Your name"
            placeholder="Your name"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
        </div>
        <div className="mt-2">
          <Textarea
            aria-label="Write a comment"
            placeholder="Write a comment..."
            value={message}
            onChange={(e) => onChangeMessage(e.target.value)}
            onKeyDown={onKeyDown}
            className="min-h-[88px] resize-y"
          />
          <div className="mt-1 flex items-center justify-between">
            <span className={`text-xs ${remaining < 20 ? "text-destructive" : "text-muted-foreground"}`}>
              {remaining} characters left
            </span>
            <Button type="button" size="sm" onClick={submit} disabled={!username.trim() || !message.trim()}>
              Post Comment <Send className="ml-2 size-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Comments List */}
      <div className="min-h-0 flex-1 overflow-hidden rounded-lg border bg-background/50 shadow-sm">
        {comments.length === 0 ? (
          <div className="flex h-40 items-center justify-center px-4 text-center text-sm text-muted-foreground">
            Be the first to start the conversation.
          </div>
        ) : (
          <ScrollArea className="h-full">
            <ul role="list" className="divide-y">
              {comments.map((c) => (
                <li key={c.id} className="p-3">
                  <div className="flex items-start gap-3">
                    <Avatar className="size-8">
                      <AvatarFallback className="text-[11px]">{initials(c.username)}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-sm font-medium">{c.username}</span>
                        <Separator orientation="vertical" className="h-3" />
                        <span className="text-xs text-muted-foreground">{timeAgo(c.createdAt)}</span>
                      </div>
                      <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-relaxed">{c.message}</p>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="size-7">
                          <MoreHorizontal className="size-4" />
                          <span className="sr-only">More actions</span>
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-40">
                        <DropdownMenuItem onClick={() => deleteComment(c.id)}>Delete</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </li>
              ))}
            </ul>
          </ScrollArea>
        )}
      </div>
    </div>
  )
}
