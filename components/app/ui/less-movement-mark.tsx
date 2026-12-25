'use client';

import { useEffect, useState } from 'react';
import { z } from 'zod';
import { STORAGE_KEYS, useStoredPref } from '@/components/app/synth/storage';
import { useMarkLessMovement } from '@/components/app/ui/less-movement';

const OnSchema = z.boolean();

/** In the site's header, so every page with one keeps still for someone who chose that in Settings. Draws nothing. */
export function LessMovementMark() {
  const [on] = useStoredPref(STORAGE_KEYS.lessMovement, OnSchema, false);
  // What is stored is read in an effect after mount, declared above this one.
  const [read, setRead] = useState(false);
  useEffect(() => setRead(true), []);
  useMarkLessMovement(on, read);
  return null;
}
