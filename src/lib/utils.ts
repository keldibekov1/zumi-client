import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

/** Tailwind klasslarini xavfsiz birlashtiradi (ziddiyatli klasslar oxirgisi g'olib) */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
