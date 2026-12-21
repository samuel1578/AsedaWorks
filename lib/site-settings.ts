import { displayGhanaPhone } from '@/lib/format'

function readValue(value: string | undefined) {
  const trimmed = value?.trim()
  return trimmed || undefined
}


const whatsappE164 = readValue(process.env.NEXT_PUBLIC_ASEDAWORKS_WHATSAPP_E164)
const phoneE164 = readValue(process.env.NEXT_PUBLIC_ASEDAWORKS_PHONE_E164)
const email = readValue(process.env.NEXT_PUBLIC_ASEDAWORKS_EMAIL)
const address = readValue(process.env.NEXT_PUBLIC_ASEDAWORKS_ADDRESS)

export const siteSettings = {
  whatsapp: whatsappE164 && /^\+233\d{9}$/.test(whatsappE164)
    ? { label: `WhatsApp ${displayGhanaPhone(whatsappE164)}`, href: `https://wa.me/${whatsappE164.slice(1)}` }
    : undefined,
  phone: phoneE164 && /^\+233\d{9}$/.test(phoneE164)
    ? { label: `Call ${displayGhanaPhone(phoneE164)}`, href: `tel:${phoneE164}` }
    : undefined,
  email: email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
    ? { label: email, href: `mailto:${email}` }
    : undefined,
  address,
  licenceNumber: readValue(process.env.NEXT_PUBLIC_ASEDAWORKS_LICENCE_NO),
  dataProtectionRegistration: readValue(process.env.NEXT_PUBLIC_ASEDAWORKS_DPC_REG_NO),
}

export const contactChannels = [
  siteSettings.whatsapp,
  siteSettings.phone,
  siteSettings.email,
  siteSettings.address ? { label: siteSettings.address } : undefined,
].filter((channel): channel is { label: string; href?: string } => Boolean(channel))
