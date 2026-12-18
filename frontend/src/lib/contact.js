export const whatsappUrl = (number, text = '') =>
  `https://wa.me/${number}${text ? `?text=${encodeURIComponent(text)}` : ''}`

export const telUrl = (phone) => `tel:${phone}`

export const mailUrl = (email, subject = '') => `mailto:${email}${subject ? `?subject=${encodeURIComponent(subject)}` : ''}`
