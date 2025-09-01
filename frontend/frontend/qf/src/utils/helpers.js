export const formatDate = (dateString) => {
  const date = new Date(dateString)
  return date.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  })
}

export const formatCurrency = (amount) => {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount)
}

export const getStatusColor = (status) => {
  switch (status?.toLowerCase()) {
    case "confirmed":
      return "bg-green-100 text-green-800"
    case "pending":
      return "bg-yellow-100 text-yellow-800"
    case "cancelled":
      return "bg-red-100 text-red-800"
    case "completed":
      return "bg-blue-100 text-blue-800"
    default:
      return "bg-gray-100 text-gray-800"
  }
}

export const renderStars = (rating) => {
  const stars = []
  const fullStars = Math.floor(rating)
  const hasHalfStar = rating % 1 !== 0

  for (let i = 0; i < fullStars; i++) {
    stars.push(
      <span key={i} className="text-yellow-500">
        ★
      </span>,
    )
  }

  if (hasHalfStar) {
    stars.push(
      <span key="half" className="text-yellow-500">
        ☆
      </span>,
    )
  }

  const remainingStars = 5 - Math.ceil(rating)
  for (let i = 0; i < remainingStars; i++) {
    stars.push(
      <span key={`empty-${i}`} className="text-gray-300">
        ★
      </span>,
    )
  }

  return stars
}

export const filterProviders = (providers, filters) => {
  return providers.filter((provider) => {
    if (filters.serviceType && provider.service_type !== filters.serviceType) {
      return false
    }
    if (filters.minRating && provider.rating < Number.parseFloat(filters.minRating)) {
      return false
    }
    if (filters.maxPrice && provider.price_per_hour > Number.parseFloat(filters.maxPrice)) {
      return false
    }
    return true
  })
}

export const sortProviders = (providers, sortBy = "rating") => {
  return [...providers].sort((a, b) => {
    switch (sortBy) {
      case "rating":
        return b.rating - a.rating
      case "price_low":
        return a.price_per_hour - b.price_per_hour
      case "price_high":
        return b.price_per_hour - a.price_per_hour
      case "name":
        return a.name.localeCompare(b.name)
      default:
        return 0
    }
  })
}

export const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

export const validatePhone = (phone) => {
  const phoneRegex = /^\+?[\d\s\-$$$$]+$/
  return phoneRegex.test(phone)
}

export const debounce = (func, wait) => {
  let timeout
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout)
      func(...args)
    }
    clearTimeout(timeout)
    timeout = setTimeout(later, wait)
  }
}
