export type UserType = "user" | "creator"

export interface User {
  id: string
  name: string
  email: string
  type: UserType
  points?: number // Para usuários normais
  totalLikes?: number // Para criadoras
  avatar: string
}

export interface Post {
  id: string
  creatorId: string
  creatorName: string
  creatorAvatar: string
  imageUrl: string
  likes: number
  likedBy: string[]
  createdAt: Date
  comments: Comment[]
}

export interface Comment {
  id: string
  userName: string
  userAvatar: string
  text: string
  createdAt: Date | string
}

export interface AuthContextType {
  user: User | null
  login: (email: string, password: string, type: UserType) => Promise<boolean>
  logout: () => void
  isLoading: boolean
}
