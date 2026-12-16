import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';

import { Notification, NotificationPriority, NotificationService } from '../../services/notification.service';
import { User, UserService } from '../../services/user.service';
import { ErrorModalService } from '../../services/error-modal.service';

@Component({
  selector: 'app-notification-send',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './notification-send.component.html',
  styleUrls: ['./notification-send.component.css']
})
export class NotificationSendComponent implements OnInit {
  notificationForm: FormGroup;
  users: User[] = [];
  usersLoading = true;
  usersError = '';
  userSearch = '';
  userDropdownOpen = false;
  sending = false;
  sentNotification: Notification | null = null;

  priorities: { value: NotificationPriority; label: string; icon: string; badgeClass: string }[] = [
    { value: 'BASSA', label: 'Bassa', icon: 'fa-circle-info', badgeClass: 'bg-info text-dark' },
    { value: 'MEDIA', label: 'Media', icon: 'fa-circle', badgeClass: 'bg-primary' },
    { value: 'ALTA', label: 'Alta', icon: 'fa-triangle-exclamation', badgeClass: 'bg-warning text-dark' },
    { value: 'URGENTE', label: 'Urgente', icon: 'fa-circle-exclamation', badgeClass: 'bg-danger' }
  ];

  constructor(
    private fb: FormBuilder,
    private notificationService: NotificationService,
    private userService: UserService,
    private errorModalService: ErrorModalService,
    private router: Router
  ) {
    this.notificationForm = this.fb.group({
      username: ['', Validators.required],
      priorita: ['MEDIA', Validators.required],
      oggetto: ['', [Validators.required, Validators.maxLength(255)]],
      description: ['', Validators.required],
      dataSpedizione: ['', Validators.required]
    });
  }

  ngOnInit(): void {
    this.notificationForm.get('dataSpedizione')?.setValue(this.toLocalInputValue(new Date()));
    this.loadUsers();
  }

  loadUsers(): void {
    this.usersLoading = true;
    this.usersError = '';
    this.userService.getAllUsers().subscribe({
      next: users => {
        this.users = (users || []).filter(u => u.status !== 'CANCELLATO')
          .sort((a, b) => this.userLabel(a).localeCompare(this.userLabel(b)));
        this.usersLoading = false;
      },
      error: err => {
        this.usersError = err.error?.message || 'Errore durante il caricamento degli utenti';
        this.usersLoading = false;
      }
    });
  }

  get filteredUsers(): User[] {
    const term = this.userSearch.trim().toLowerCase();
    if (!term) {
      return this.users;
    }
    return this.users.filter(u =>
      u.username.toLowerCase().includes(term) ||
      `${u.firstName} ${u.lastName}`.toLowerCase().includes(term) ||
      (u.email || '').toLowerCase().includes(term));
  }

  userLabel(user: User): string {
    const name = `${user.firstName || ''} ${user.lastName || ''}`.trim();
    return name ? `${name} (${user.username})` : user.username;
  }

  userDisplayValue(user: User): string {
    return `${this.userLabel(user)}${user.email ? ' - ' + user.email : ''}`;
  }

  openUserDropdown(): void {
    if (!this.usersLoading) {
      this.userDropdownOpen = true;
    }
  }

  closeUserDropdownOnBlur(): void {
    this.notificationForm.get('username')?.markAsTouched();
    setTimeout(() => this.userDropdownOpen = false, 150);
  }

  onUserSearchInput(event: Event): void {
    this.userDropdownOpen = true;
    const typedValue = (event.target as HTMLInputElement).value;
    const selected = this.selectedUser;
    if (!selected || typedValue !== this.userDisplayValue(selected)) {
      this.notificationForm.get('username')?.setValue(null);
    }
  }

  selectUser(user: User): void {
    this.userSearch = this.userDisplayValue(user);
    this.notificationForm.get('username')?.setValue(user.username);
    this.userDropdownOpen = false;
  }

  get dataSpedizioneFormatted(): string {
    const value = this.notificationForm.get('dataSpedizione')?.value;
    if (!value) return '';
    const d = new Date(value);
    if (isNaN(d.getTime())) return '';
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${pad(d.getDate())}-${pad(d.getMonth() + 1)}-${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }
  get isScheduled(): boolean {
    const value = this.notificationForm.get('dataSpedizione')?.value;
    return !!value && new Date(value).getTime() > Date.now();
  }

  get selectedUser(): User | null {
    const username = this.notificationForm.get('username')?.value;
    return this.users.find(u => u.username === username) || null;
  }

  getPriorityBadgeClass(): string {
    const priority = this.priorities.find(p => p.value === this.notificationForm.get('priorita')?.value);
    return priority ? `badge ${priority.badgeClass}` : 'badge bg-secondary';
  }

  onSubmit(): void {
    if (this.notificationForm.invalid) {
      this.notificationForm.markAllAsTouched();
      return;
    }

    this.sending = true;
    this.sentNotification = null;
    const raw = this.notificationForm.getRawValue();

    this.notificationService.sendNotification({
      username: raw.username,
      priorita: raw.priorita,
      oggetto: raw.oggetto,
      description: raw.description,
      dataSpedizione: this.toLocalDateTime(raw.dataSpedizione)
    }).subscribe({
      next: notification => {
        this.sending = false;
        this.sentNotification = notification;
        this.notificationForm.patchValue({
          oggetto: '',
          description: '',
          dataSpedizione: this.toLocalInputValue(new Date())
        });
      },
      error: err => {
        this.sending = false;
        this.errorModalService.showError(err.error?.message || 'Errore durante l\'invio della notifica');
      }
    });
  }

  goToReceivedNotifications(): void {
    this.router.navigate(['/notifications']);
  }

  onReset(): void {
    this.sentNotification = null;
    this.userSearch = '';
    this.userDropdownOpen = false;
    this.notificationForm.reset({
      username: '',
      priorita: 'MEDIA',
      oggetto: '',
      description: '',
      dataSpedizione: this.toLocalInputValue(new Date())
    });
  }

  private toLocalInputValue(date: Date): string {
    const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
    return local.toISOString().slice(0, 16);
  }

  private toLocalDateTime(value: string): string {
    return value.length === 16 ? `${value}:00` : value;
  }
}
