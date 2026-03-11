import { Injectable } from '@angular/core';
import { initializeApp } from 'firebase/app';
import {
  Auth,
  User,
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updatePassword
} from 'firebase/auth';
import { BehaviorSubject } from 'rxjs';
import { firebaseConfig } from '../firebase.config';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private app = initializeApp(firebaseConfig);
  private auth: Auth = getAuth(this.app);
  private userSubject = new BehaviorSubject<User | null>(null);
  readonly user$ = this.userSubject.asObservable();

  /** Resolves once Firebase has determined the initial auth state. */
  readonly ready: Promise<User | null>;

  constructor() {
    this.ready = new Promise<User | null>((resolve) => {
      const unsub = onAuthStateChanged(this.auth, (user) => {
        this.userSubject.next(user);
        resolve(user);
        unsub();
      });
    });
    // Keep updating on subsequent changes (login/logout)
    onAuthStateChanged(this.auth, (user) => {
      this.userSubject.next(user);
    });
  }

  async signIn(email: string, password: string): Promise<void> {
    await signInWithEmailAndPassword(this.auth, email.trim(), password);
  }

  async signOut(): Promise<void> {
    await signOut(this.auth);
  }

  async changePassword(newPassword: string): Promise<void> {
    const user = this.auth.currentUser;
    if (!user) throw new Error('No hay usuario activo.');
    await updatePassword(user, newPassword);
  }

  get currentUser(): User | null {
    return this.userSubject.value;
  }

  async getIdToken(forceRefresh = false): Promise<string> {
    const user = this.auth.currentUser;
    if (!user) return '';
    return user.getIdToken(forceRefresh);
  }
}
