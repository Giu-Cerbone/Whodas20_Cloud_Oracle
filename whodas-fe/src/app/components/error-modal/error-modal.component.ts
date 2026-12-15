import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subscription } from 'rxjs';

import { ModalResponse, ModalType, ErrorModalService } from '../../services/error-modal.service';

@Component({
  selector: 'app-error-modal',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './error-modal.component.html',
  styleUrls: ['./error-modal.component.css']
})
export class ErrorModalComponent implements OnInit, OnDestroy {
  modal: ModalResponse | null = null;
  private subscription!: Subscription;

  constructor(private errorModalService: ErrorModalService) {}

  ngOnInit(): void {
    this.subscription = this.errorModalService.getError$().subscribe(modal => {
      this.modal = modal;
    });
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }

  onClose(): void {
    this.errorModalService.clearError();
  }

  getModalType(): ModalType {
    return this.modal?.type || 'error';
  }

  getTitle(): string {
    if (!this.modal) return 'Errore';
    if (this.getModalType() === 'success') return 'Successo';
    if (this.modal.status === 404) return 'Risorsa non trovata';
    if (this.modal.status === 400) return 'Richiesta non valida';
    if (this.modal.status === 403) return 'Non autorizzato';
    if (this.modal.status === 500) return 'Errore interno';
    return this.modal.error || 'Errore';
  }

  getIcon(): string {
    return this.getModalType() === 'success' ? 'fas fa-check-circle' : 'fas fa-exclamation-circle';
  }

  getHeaderClass(): string {
    return this.getModalType() === 'success' ? 'bg-success text-white' : 'bg-danger text-white';
  }

  getIconClass(): string {
    return this.getModalType() === 'success' ? 'text-success' : 'text-danger';
  }

  getCloseBtnClass(): string {
    return this.getModalType() === 'success' ? 'btn-close-white' : 'btn-close-white';
  }
}
