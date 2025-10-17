"use client"

import { useState } from "react"
import { StoryViewer } from "@/components/story-viewer"
import { Onboarding } from "@/components/onboarding"
import { mockPosts } from "@/lib/mock-data"

export default function HomePage() {
  const [showOnboarding, setShowOnboarding] = useState(true)
  const [showStories, setShowStories] = useState(false)

  if (showOnboarding) {
    return (
      <Onboarding
        onComplete={() => {
          setShowOnboarding(false)
          setShowStories(true)
        }}
      />
    )
  }

  if (showStories) {
    return <StoryViewer posts={mockPosts} onClose={() => setShowStories(false)} />
  }

  return null
}
