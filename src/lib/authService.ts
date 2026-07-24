import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  User as FirebaseUser,
  sendPasswordResetEmail
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db, googleAuthProvider } from './firebase';
import { User, UserRole } from '../types';

// Map Firebase Auth User to App User format
export async function syncFirebaseUserToFirestore(
  fbUser: FirebaseUser,
  additionalData?: Partial<User>
): Promise<User> {
  const userRef = doc(db, 'users', fbUser.uid);
  const userSnap = await getDoc(userRef);

  if (userSnap.exists()) {
    const existing = userSnap.data() as User;
    // Update last login or avatar if changed
    const updated: User = {
      ...existing,
      email: fbUser.email || existing.email,
      name: fbUser.displayName || existing.name,
      avatar: fbUser.photoURL || existing.avatar || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
      ...additionalData
    };
    await setDoc(userRef, updated, { merge: true });
    return updated;
  } else {
    // Default new user profile
    const newUser: User = {
      id: fbUser.uid,
      email: fbUser.email || 'usuario@condado.com',
      name: fbUser.displayName || fbUser.email?.split('@')[0] || 'Usuario Condado',
      role: additionalData?.role || 'tecnico',
      phone: fbUser.phoneNumber || additionalData?.phone || '+507 6000-0000',
      company: additionalData?.company || 'PH Condado Country Club',
      assignedTowers: additionalData?.assignedTowers || ['ALL'],
      avatar: fbUser.photoURL || additionalData?.avatar || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80'
    };
    await setDoc(userRef, newUser);
    return newUser;
  }
}

// Sign in with Email & Password
export async function loginWithEmail(email: string, pass: string): Promise<User> {
  const userCred = await signInWithEmailAndPassword(auth, email, pass);
  return await syncFirebaseUserToFirestore(userCred.user);
}

// Register with Email & Password
export async function registerWithEmail(
  email: string,
  pass: string,
  userData: Partial<User>
): Promise<User> {
  const userCred = await createUserWithEmailAndPassword(auth, email, pass);
  return await syncFirebaseUserToFirestore(userCred.user, userData);
}

// Sign in with Google Popup
export async function loginWithGoogle(): Promise<User> {
  const userCred = await signInWithPopup(auth, googleAuthProvider);
  return await syncFirebaseUserToFirestore(userCred.user);
}

// Sign out from Firebase Auth
export async function logoutFirebase(): Promise<void> {
  await firebaseSignOut(auth);
}

// Send Password Reset
export async function resetPassword(email: string): Promise<void> {
  await sendPasswordResetEmail(auth, email);
}

// Listen to Auth State
export function listenAuthState(onUserChanged: (user: User | null, fbUser: FirebaseUser | null) => void) {
  return onAuthStateChanged(auth, async (fbUser) => {
    if (fbUser) {
      try {
        const appUser = await syncFirebaseUserToFirestore(fbUser);
        onUserChanged(appUser, fbUser);
      } catch (err) {
        console.error('Error syncing auth state with Firestore:', err);
        onUserChanged(null, fbUser);
      }
    } else {
      onUserChanged(null, null);
    }
  });
}
