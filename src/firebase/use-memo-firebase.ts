
'use client';

import { useMemo, useRef } from 'react';
import { Query, DocumentReference } from 'firebase/firestore';

/**
 * A custom hook to stabilize Firestore queries and references to prevent infinite re-renders.
 */
export function useMemoFirebase<T extends Query<any> | DocumentReference<any> | null>(
  factory: () => T,
  dependencies: any[]
): T {
  const ref = useRef<T | null>(null);
  const depsRef = useRef<any[]>([]);

  const hasChanged = dependencies.some((dep, i) => dep !== depsRef.current[i]);

  if (hasChanged || !ref.current) {
    ref.current = factory();
    depsRef.current = dependencies;
  }

  return ref.current as T;
}
