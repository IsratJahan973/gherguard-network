export const photoAccept = 'image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp'
export const photoSizeLimit = 10 * 1024 * 1024
export const photoRequirements = 'Use a JPEG, PNG, or WebP photo up to 10 MB.'

export function photoValidationError(file: Pick<File, 'name' | 'size' | 'type'>) {
  const allowedType = ['image/jpeg', 'image/png', 'image/webp'].includes(file.type.toLowerCase())
  if (!allowedType && (file.type || !/\.(jpe?g|png|webp)$/i.test(file.name))) {
    return `Choose a photo file in a supported format. ${photoRequirements}`
  }
  if (file.size === 0) return 'This photo file is empty. Choose another photo.'
  if (file.size > photoSizeLimit) return 'This photo is larger than 10 MB. Choose a smaller photo.'
  return undefined
}
