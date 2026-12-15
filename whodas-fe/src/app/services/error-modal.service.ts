import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export type ModalType = 'error' | 'success';

export interface ModalResponse {
  timestamp?: string;
  status?: number;
  error?: string;
  message?: string;
  code?: string;
  path?: string;
  type?: ModalType;
}

@Injectable({providedIn: 'root'})
export class ErrorModalService {
  private modalSubject = new BehaviorSubject<ModalResponse | null>(null);

  constructor() {}

  showError(message: string, code?: string, status?: number): void {
    this.modalSubject.next({ message, code, status, error: 'Error', timestamp: new Date().toISOString(), type: 'error' });
  }

  showSuccess(message: string, code?: string, status?: number): void {
    this.modalSubject.next({ message, code, status, error: 'Success', timestamp: new Date().toISOString(), type: 'success' });
  }

  showResponse(response: ModalResponse): void {
    this.modalSubject.next(response);
  }

  clearError(): void {
    this.modalSubject.next(null);
  }

  getError$(): Observable<ModalResponse | null> {
    return this.modalSubject.asObservable();
  }
}