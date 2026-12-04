'use client';

import { useEffect } from 'react';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

export function FirebaseErrorListener() {
  useEffect(() => {
    const unsubscribe = errorEmitter.on('permission-error', (error: FirestorePermissionError) => {
      // In development, we want these errors to bubble up to the Next.js error overlay
      // for better debugging of Security Rules.
      if (process.env.NODE_ENV === 'development') {
        throw error;
      }
    });

    return () => unsubscribe();
  }, []);

  return null;
}