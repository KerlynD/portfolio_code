'use client'

import { createContext, useContext, useMemo } from 'react'

/**
 * Image URLs that show as the original picture instead of being dithered
 * (config `plainImages`, set per image from the admin image fields).
 */
const PlainImages = createContext<ReadonlySet<string>>(new Set())

export function PlainImagesProvider({ list, children }: { list: string[]; children: React.ReactNode }) {
  const key = list.join('\n')
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const set = useMemo(() => new Set(list), [key])
  return <PlainImages.Provider value={set}>{children}</PlainImages.Provider>
}

export const usePlainImages = () => useContext(PlainImages)
