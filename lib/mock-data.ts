import type { User, Post, Comment } from "./types"

export const mockUsers: User[] = [
  {
    id: "1",
    name: "João Silva",
    email: "joao@example.com",
    type: "user",
    points: 150,
    avatar: "/man-avatar.png",
  },
  {
    id: "2",
    name: "National Geographic",
    email: "natgeo@example.com",
    type: "creator",
    totalLikes: 1250,
    avatar: "/woman-avatar-1.png",
  },
  {
    id: "3",
    name: "Travel + Leisure",
    email: "travel@example.com",
    type: "creator",
    totalLikes: 890,
    avatar: "/woman-avatar-2.png",
  },
  {
    id: "4",
    name: "World Wonders",
    email: "wonders@example.com",
    type: "creator",
    totalLikes: 2100,
    avatar: "/woman-avatar-3.png",
  },
]

const mockComments: Comment[] = [
  {
    id: "c1",
    userName: "Pedro Lima",
    userAvatar: "/placeholder.svg?height=40&width=40",
    text: "Que vista espetacular! 🌄",
    createdAt: new Date(),
  },
  {
    id: "c2",
    userName: "Carlos Souza",
    userAvatar: "/placeholder.svg?height=40&width=40",
    text: "A natureza é perfeita! 🌍",
    createdAt: new Date(),
  },
  {
    id: "c3",
    userName: "Lucas Mendes",
    userAvatar: "/placeholder.svg?height=40&width=40",
    text: "Obra divina! ⛰️",
    createdAt: new Date(),
  },
  {
    id: "c4",
    userName: "Rafael Costa",
    userAvatar: "/placeholder.svg?height=40&width=40",
    text: "Preciso visitar esse lugar! ✈️",
    createdAt: new Date(),
  },
  {
    id: "c5",
    userName: "Bruno Silva",
    userAvatar: "/placeholder.svg?height=40&width=40",
    text: "Maravilha do mundo! 🗿",
    createdAt: new Date(),
  },
  {
    id: "c6",
    userName: "Thiago Martins",
    userAvatar: "/placeholder.svg?height=40&width=40",
    text: "Paisagem de tirar o fôlego! 😍",
    createdAt: new Date(),
  },
  {
    id: "c7",
    userName: "Diego Alves",
    userAvatar: "/placeholder.svg?height=40&width=40",
    text: "Beleza natural incomparável! 🏔️",
    createdAt: new Date(),
  },
  {
    id: "c8",
    userName: "Felipe Rocha",
    userAvatar: "/placeholder.svg?height=40&width=40",
    text: "Isso é real? Inacreditável! 🤯",
    createdAt: new Date(),
  },
  {
    id: "c9",
    userName: "Gustavo Dias",
    userAvatar: "/placeholder.svg?height=40&width=40",
    text: "Criação perfeita! 🌅",
    createdAt: new Date(),
  },
  {
    id: "c10",
    userName: "André Santos",
    userAvatar: "/placeholder.svg?height=40&width=40",
    text: "Melhor app de viagens! 🌏",
    createdAt: new Date(),
  },
]

const getRandomComments = (count: number): Comment[] => {
  const shuffled = [...mockComments].sort(() => 0.5 - Math.random())
  return shuffled.slice(0, count)
}

export const mockPosts: Post[] = [
  {
    id: "1",
    creatorId: "2",
    creatorName: "National Geographic",
    creatorAvatar: "/woman-avatar-1.png",
    imageUrl:
      "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/32c4e10d3f498d037f9c78ac0623e5e2-F66oxOTBTBJjbw7pLtDKHUIPgQnPe1.jpg",
    likes: 234,
    likedBy: [],
    createdAt: new Date("2025-01-15"),
    comments: getRandomComments(3),
  },
  {
    id: "2",
    creatorId: "3",
    creatorName: "Travel + Leisure",
    creatorAvatar: "/woman-avatar-2.png",
    imageUrl:
      "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/8e9b53bbb63c09632753fc8477271d91-kx5xHbBgjbN9QChBOj2c88xbsQdsRF.jpg",
    likes: 189,
    likedBy: [],
    createdAt: new Date("2025-01-14"),
    comments: getRandomComments(3),
  },
  {
    id: "3",
    creatorId: "4",
    creatorName: "World Wonders",
    creatorAvatar: "/woman-avatar-3.png",
    imageUrl:
      "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/bdbf60cb9c4c589a14a3ac1a4c2e489c-bCGWglFALb84HPU5ewPSXJqe7LuoMb.jpg",
    likes: 456,
    likedBy: [],
    createdAt: new Date("2025-01-13"),
    comments: getRandomComments(3),
  },
  {
    id: "4",
    creatorId: "2",
    creatorName: "National Geographic",
    creatorAvatar: "/woman-avatar-1.png",
    imageUrl:
      "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/08a34ed0f09778f10095a70b4b9a2b0f-PCyQlVe1Kjm2cXvjee0oMC7rfKX4i9.jpg",
    likes: 312,
    likedBy: [],
    createdAt: new Date("2025-01-12"),
    comments: getRandomComments(3),
  },
  {
    id: "5",
    creatorId: "3",
    creatorName: "Travel + Leisure",
    creatorAvatar: "/woman-avatar-2.png",
    imageUrl:
      "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/4b4b559042eee98ae932f933cda8d7fa-t1hsog0HDWzfzzrR8j9Kw6WqShwu3Z.jpg",
    likes: 278,
    likedBy: [],
    createdAt: new Date("2025-01-11"),
    comments: getRandomComments(3),
  },
  {
    id: "6",
    creatorId: "4",
    creatorName: "World Wonders",
    creatorAvatar: "/woman-avatar-3.png",
    imageUrl:
      "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/1c555178e51fb983fc92a61e47e1e7cc-m42i1z1F8CVSeeaNNA6h3iwpkvZTc4.jpg",
    likes: 523,
    likedBy: [],
    createdAt: new Date("2025-01-10"),
    comments: getRandomComments(3),
  },
  {
    id: "7",
    creatorId: "2",
    creatorName: "National Geographic",
    creatorAvatar: "/woman-avatar-1.png",
    imageUrl:
      "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/6e7b439c72519da43fe84d58e0a8a088-rkknnHn9BUWjbmzimIxMBlECKs7x2N.jpg",
    likes: 401,
    likedBy: [],
    createdAt: new Date("2025-01-09"),
    comments: getRandomComments(3),
  },
  {
    id: "8",
    creatorId: "3",
    creatorName: "Travel + Leisure",
    creatorAvatar: "/woman-avatar-2.png",
    imageUrl:
      "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/885840cc852fd986fabdabdb1163ce38-M2FdbQJrPnRU8In1LPZnUwkepnei9G.jpg",
    likes: 356,
    likedBy: [],
    createdAt: new Date("2025-01-08"),
    comments: getRandomComments(3),
  },
  {
    id: "9",
    creatorId: "4",
    creatorName: "World Wonders",
    creatorAvatar: "/woman-avatar-3.png",
    imageUrl:
      "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/77e2ec73fe85b99f02b2125d161bfe6a-WRXhDJ2P2UQve5eLdV5VzkPrvu89T9.jpg",
    likes: 612,
    likedBy: [],
    createdAt: new Date("2025-01-07"),
    comments: getRandomComments(3),
  },
  {
    id: "10",
    creatorId: "2",
    creatorName: "National Geographic",
    creatorAvatar: "/woman-avatar-1.png",
    imageUrl:
      "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/ca28f5d03e1921670766316fb270abe6-u1QZEjfx8ugV5mX8Mvp2w8InJ0zXSv.jpg",
    likes: 489,
    likedBy: [],
    createdAt: new Date("2025-01-06"),
    comments: getRandomComments(3),
  },
]
