import type { User, Post } from "./types"
import { mockUsers, mockPosts } from "./mock-data"

const STORAGE_KEYS = {
  CURRENT_USER: "engagement_app_user",
  USERS: "engagement_app_users",
  POSTS: "engagement_app_posts",
}

export const storage = {
  // User operations
  getCurrentUser: (): User | null => {
    if (typeof window === "undefined") return null
    const data = localStorage.getItem(STORAGE_KEYS.CURRENT_USER)
    return data ? JSON.parse(data) : null
  },

  setCurrentUser: (user: User | null) => {
    if (typeof window === "undefined") return
    if (user) {
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user))
    } else {
      localStorage.removeItem(STORAGE_KEYS.CURRENT_USER)
    }
  },

  // Initialize data
  initializeData: () => {
    if (typeof window === "undefined") return

    if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(mockUsers))
    }

    if (!localStorage.getItem(STORAGE_KEYS.POSTS)) {
      localStorage.setItem(STORAGE_KEYS.POSTS, JSON.stringify(mockPosts))
    }
  },

  // Get all users
  getUsers: (): User[] => {
    if (typeof window === "undefined") return mockUsers
    const data = localStorage.getItem(STORAGE_KEYS.USERS)
    return data ? JSON.parse(data) : mockUsers
  },

  // Update user
  updateUser: (user: User) => {
    if (typeof window === "undefined") return
    const users = storage.getUsers()
    const index = users.findIndex((u) => u.id === user.id)
    if (index !== -1) {
      users[index] = user
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users))
    }
  },

  // Get all posts
  getPosts: (): Post[] => {
    if (typeof window === "undefined") return mockPosts
    const data = localStorage.getItem(STORAGE_KEYS.POSTS)
    return data ? JSON.parse(data) : mockPosts
  },

  // Update post
  updatePost: (post: Post) => {
    if (typeof window === "undefined") return
    const posts = storage.getPosts()
    const index = posts.findIndex((p) => p.id === post.id)
    if (index !== -1) {
      posts[index] = post
      localStorage.setItem(STORAGE_KEYS.POSTS, JSON.stringify(posts))
    }
  },
}
