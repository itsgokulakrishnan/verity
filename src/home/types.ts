export interface Rating { score: number | null; count: number }
export interface Evidence { count: number; total: number }
export interface Business { id: string; name: string; category: string; initials: string; rating: Rating; evidence: Evidence; strength: string; domain?: string; location?: string }
export interface Product { id: string; businessId: string; name: string; image: string; rating: Rating; verified: Evidence; strength: string }
export interface Category { name: string; icon: string; count?: number }
