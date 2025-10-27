'use client';

import { firebaseConfig } from '@/firebase/config';
import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { getFirestore, type Firestore } from 'firebase/firestore'

// Cache das instâncias para evitar reinicialização.
let firebaseApp: FirebaseApp;
let auth: Auth;
let firestore: Firestore;

// Função de inicialização centralizada e corrigida.
export function initializeFirebase() {
  if (getApps().length === 0) {
    try {
      // Tenta inicializar com a configuração automática do App Hosting
      firebaseApp = initializeApp();
    } catch (e) {
      // Recorre à configuração explícita para desenvolvimento local ou outros ambientes.
      firebaseApp = initializeApp(firebaseConfig);
    }
  } else {
    // Se já inicializado, apenas obtém a instância existente.
    firebaseApp = getApp();
  }

  // Obtém as instâncias dos serviços a partir do app inicializado.
  auth = getAuth(firebaseApp);
  firestore = getFirestore(firebaseApp);
  
  return { firebaseApp, auth, firestore };
}

export * from './provider';
export * from './client-provider';
export * from './firestore/use-collection';
export * from './firestore/use-doc';
export * from './errors';
export * from './error-emitter';
