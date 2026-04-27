// lib/api.ts
const BASE_URL = '/api/proxy'
const AUTH_URL = `${BASE_URL}/auth`

/**
 * @typedef {Object} ApiResponse
 * @property {boolean} success
 * @property {string} [message]
 * @property {any} [data]
 * @property {string} [token]
 * @property {string} [userId]
 * @property {any} [user]
 */

export interface LoginCredentials {
  email: string
  password: string
}

export interface UserData {
  name: string
  email: string
  password: string
  phone?: string
  address?: string
  role?: string
}

export interface BarangData {
  nama: string
  harga: number
  stok: number
  deskripsi?: string
  gambar?: string
}

export interface TransactionData {
  userId: string
  items: Array<{
    barangId: string
    jumlah: number
    harga: number
  }>
  total: number
  alamat?: string
}

export interface ApiResponse {
  status: boolean
  message?: string | Record<string, string[]>
  data?: any
  token?: string
  userId?: string
  user?: any
}

/**
 * Login user
 * @param {LoginCredentials} credentials
 * @returns {Promise<ApiResponse>}
 */
export const loginUser = async (credentials: LoginCredentials): Promise<ApiResponse> => {
  try {
    const response = await fetch(`${AUTH_URL}/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(credentials)
    })
    
    const data = await response.json()
    
    if (data.status && data.token) {
      localStorage.setItem('token', data.token)
      localStorage.setItem('userId', String(data.user?.id || ''))
      localStorage.setItem('user', JSON.stringify(data.user || {}))
      localStorage.setItem('userRole', (data.user?.role || 'user').toLowerCase())
    }
    
    return data
  } catch (error) {
    return {
      status: false,
      message: 'Network error'
    }
  }
}

/**
 * Register user
 * @param {UserData} userData
 * @returns {Promise<ApiResponse>}
 */
export const registerUser = async (userData: UserData): Promise<ApiResponse> => {
  try {
    const response = await fetch(`${AUTH_URL}/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: userData.name,
        email: userData.email,
        password: userData.password,
        role: userData.role || 'user'
      })
    })
    return await response.json()
  } catch (error) {
    return { status: false, message: 'Network error' }
  }
}

/**
 * Logout user
 * @returns {Promise<ApiResponse>}
 */
export const logoutUser = async (): Promise<ApiResponse> => {
  try {
    localStorage.removeItem('token')
    localStorage.removeItem('userId')
    localStorage.removeItem('user')
    
    return {
      status: true,
      message: 'Logout berhasil'
    }
  } catch (error) {
    return {
      status: false,
      message: 'Logout error'
    }
  }
}

/**
 * Get current user data
 * @returns {Promise<ApiResponse>}
 */
export const getCurrentUser = async (): Promise<ApiResponse> => {
  try {
    const token = localStorage.getItem('token')
    const userId = localStorage.getItem('userId')
    
    if (!token || !userId) {
      return {
        status: false,
        message: 'User not authenticated'
      }
    }
    
    const response = await fetch(`${BASE_URL}/user/${userId}`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })
    
    return await response.json()
  } catch (error) {
    return {
      status: false,
      message: 'Network error'
    }
  }
}

/**
 * Get barang
 * @returns {Promise<ApiResponse>}
 */
export const getBarang = async (): Promise<ApiResponse> => {
  try {
    const token = localStorage.getItem('token')
    const headers: HeadersInit = {}
    if (token) headers['Authorization'] = `Bearer ${token}`
    const response = await fetch(`${BASE_URL}/admin/getbarang`, { headers })
    return await response.json()
  } catch (error) {
    return { status: false, message: 'Network error' }
  }
}

/**
 * Get barang by ID
 * @param {string} id
 * @returns {Promise<ApiResponse>}
 */
export const getBarangById = async (id: string): Promise<ApiResponse> => {
  try {
    const token = localStorage.getItem('token')
    const headers: HeadersInit = {}
    
    if (token) {
      headers['Authorization'] = `Bearer ${token}`
    }
    
    const response = await fetch(`${BASE_URL}/barang/${id}`, {
      headers
    })
    
    return await response.json()
  } catch (error) {
    return {
      status: false,
      message: 'Network error'
    }
  }
}

/**
 * Get users (admin)
 * @returns {Promise<ApiResponse>}
 */
export const getUsers = async (): Promise<ApiResponse> => {
  try {
    const token = localStorage.getItem('token')
    const response = await fetch(`${BASE_URL}/admin/getuser`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    const data = await response.json()
    // API returns { user: [...] } without status field
    return { status: true, ...data }
  } catch (error) {
    return { status: false, message: 'Network error' }
  }
}

export const insertBarang = async (barangData: BarangData): Promise<ApiResponse> => {
  try {
    const token = localStorage.getItem('token')
    const formData = new FormData()
    formData.append('nama_barang', barangData.nama)
    formData.append('harga', String(barangData.harga))
    formData.append('stok', String(barangData.stok))
    if (barangData.deskripsi) formData.append('deskripsi', barangData.deskripsi)
    if (barangData.gambar) formData.append('image', barangData.gambar)

    const response = await fetch(`${BASE_URL}/admin/insertbarang`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` },
      body: formData
    })
    return await response.json()
  } catch (error) {
    return { status: false, message: 'Network error' }
  }
}

export const insertBarangWithFile = async (formData: FormData): Promise<ApiResponse> => {
  try {
    const token = localStorage.getItem('token')
    const response = await fetch(`${BASE_URL}/admin/insertbarang`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` },
      body: formData
    })
    return await response.json()
  } catch (error) {
    return { status: false, message: 'Network error' }
  }
}

export const updateBarang = async (id: string, barangData: BarangData): Promise<ApiResponse> => {
  try {
    const token = localStorage.getItem('token')
    const formData = new FormData()
    formData.append('nama_barang', barangData.nama)
    formData.append('harga', String(barangData.harga))
    formData.append('stok', String(barangData.stok))
    if (barangData.deskripsi) formData.append('deskripsi', barangData.deskripsi)
    if (barangData.gambar) formData.append('image', barangData.gambar)

    const response = await fetch(`${BASE_URL}/admin/updatebarang/${id}`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` },
      body: formData
    })
    return await response.json()
  } catch (error) {
    return { status: false, message: 'Network error' }
  }
}

export const updateBarangWithFile = async (id: string, formData: FormData): Promise<ApiResponse> => {
  try {
    const token = localStorage.getItem('token')
    const response = await fetch(`${BASE_URL}/admin/updatebarang/${id}`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` },
      body: formData
    })
    return await response.json()
  } catch (error) {
    return { status: false, message: 'Network error' }
  }
}

/**
 * Delete barang (admin)
 * @param {string} id
 * @returns {Promise<ApiResponse>}
 */
export const deleteBarang = async (id: string): Promise<ApiResponse> => {
  try {
    const token = localStorage.getItem('token')
    const response = await fetch(`${BASE_URL}/admin/deletebarang/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    })
    return await response.json()
  } catch (error) {
    return { status: false, message: 'Network error' }
  }
}

/**
 * Post transaction
 * @param {TransactionData} transactionData
 * @returns {Promise<ApiResponse>}
 */
export const postTransaction = async (transactionData: TransactionData): Promise<ApiResponse> => {
  try {
    const token = localStorage.getItem('token')
    const response = await fetch(`${BASE_URL}/transaksi`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(transactionData)
    })
    
    return await response.json()
  } catch (error) {
    return {
      status: false,
      message: 'Network error'
    }
  }
}

/**
 * Get history for current user
 * @returns {Promise<ApiResponse>}
 */
export const getHistory = async (): Promise<ApiResponse> => {
  try {
    const token = localStorage.getItem('token')
    const userId = localStorage.getItem('userId')
    
    if (!token || !userId) {
      return {
        status: false,
        message: 'User not authenticated'
      }
    }
    
    const response = await fetch(`${BASE_URL}/history/${userId}`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })
    
    return await response.json()
  } catch (error) {
    return {
      status: false,
      message: 'Network error'
    }
  }
}

/**
 * Get all transactions (admin)
 * @returns {Promise<ApiResponse>}
 */
export const getAllTransactions = async (): Promise<ApiResponse> => {
  try {
    const token = localStorage.getItem('token')
    const response = await fetch(`${BASE_URL}/admin/transaksi`, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    })
    
    return await response.json()
  } catch (error) {
    return {
      status: false,
      message: 'Network error'
    }
  }
}

/**
 * Upload image
 * @param {File} file
 * @returns {Promise<ApiResponse>}
 */
export const uploadImage = async (file: File): Promise<ApiResponse> => {
  try {
    const token = localStorage.getItem('token')
    const formData = new FormData()
    formData.append('image', file)
    
    const response = await fetch(`${BASE_URL}/upload`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      },
      body: formData
    })
    
    return await response.json()
  } catch (error) {
    return {
      status: false,
      message: 'Network error'
    }
  }
}

/**
 * Check authentication status
 * @returns {boolean}
 */
export const isAuthenticated = (): boolean => {
  const token = localStorage.getItem('token')
  return !!token
}

/**
 * Get auth headers
 * @returns {HeadersInit}
 */
export const getAuthHeaders = (): HeadersInit => {
  const token = localStorage.getItem('token')
  return {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  }
}
