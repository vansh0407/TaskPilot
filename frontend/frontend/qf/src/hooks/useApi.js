"use client"

import { useState, useCallback } from "react"
import { useAppContext } from "../context/AppContext"

export function useApi() {
  const { dispatch } = useAppContext()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const executeRequest = useCallback(
    async (apiFunction, ...args) => {
      try {
        setLoading(true)
        setError(null)
        dispatch({ type: "SET_LOADING", payload: true })

        const result = await apiFunction(...args)
        return result
      } catch (err) {
        const errorMessage = err.response?.data?.message || err.message || "An error occurred"
        setError(errorMessage)
        dispatch({ type: "SET_ERROR", payload: errorMessage })
        throw err
      } finally {
        setLoading(false)
        dispatch({ type: "SET_LOADING", payload: false })
      }
    },
    [dispatch],
  )

  const clearError = useCallback(() => {
    setError(null)
    dispatch({ type: "SET_ERROR", payload: null })
  }, [dispatch])

  return {
    loading,
    error,
    executeRequest,
    clearError,
  }
}
