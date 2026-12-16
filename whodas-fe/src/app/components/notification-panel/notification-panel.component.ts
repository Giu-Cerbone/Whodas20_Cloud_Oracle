import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';

import { Notification, NotificationService } from '../../services/notification.service';

@Component({
  selector: 'app-notification-panel',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './notification-panel.component.html',
  styleUrls: ['./notification-panel.component.css']
})
export class NotificationPanelComponent implements OnInit, OnDestroy {
  notifications: Notification[] = [];
  unreadCount = 0;
  isOpen = false;
  isShaking = false;
  private notificationsSub!: Subscription;
  private unreadSub!: Subscription;
  private newNotificationSub!: Subscription;
  private shakeTimer: ReturnType<typeof setTimeout> | null = null;
  private audioContext: AudioContext | null = null;
  private lastSoundAt = 0;

  constructor(private notificationService: NotificationService) {}

  ngOnInit(): void {
    this.notificationsSub = this.notificationService.notifications$.subscribe(notifications => {
      this.notifications = notifications.filter(n => n.dataElimina === null && n.dataLettura === null);
    });
    this.unreadSub = this.notificationService.unreadCount$.subscribe(count => {
      this.unreadCount = count;
    });
    this.newNotificationSub = this.notificationService.newNotification$.subscribe(() => {
      this.onNewNotificationArrived();
    });
    this.refresh();
  }

  ngOnDestroy(): void {
    this.notificationsSub?.unsubscribe();
    this.unreadSub?.unsubscribe();
    this.newNotificationSub?.unsubscribe();
    if (this.shakeTimer) {
      clearTimeout(this.shakeTimer);
      this.shakeTimer = null;
    }
    if (this.audioContext) {
      void this.audioContext.close().catch(() => undefined);
      this.audioContext = null;
    }
  }

  private onNewNotificationArrived(): void {
    this.playDringSound();
    this.isShaking = true;
    if (this.shakeTimer) {
      clearTimeout(this.shakeTimer);
    }
    this.shakeTimer = setTimeout(() => this.isShaking = false, 2700);
  }

  private ensureAudioContext(): AudioContext | null {
    try {
      const ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!ctor) {
        return null;
      }
      if (!this.audioContext) {
        this.audioContext = new ctor();
      }
      if (this.audioContext.state === 'suspended') {
        void this.audioContext.resume();
      }
      return this.audioContext;
    } catch {
      return null;
    }
  }

  private playDringSound(): void {
    const now = Date.now();
    if (now - this.lastSoundAt < 1000) {
      return;
    }
    this.lastSoundAt = now;
    const ctx = this.ensureAudioContext();
    if (!ctx) {
      return;
    }
    const start = ctx.currentTime + 0.01;
    this.playBellTone(ctx, 1318.5, start, 0.18);
    this.playBellTone(ctx, 1760, start + 0.14, 0.15);
  }

  private playBellTone(ctx: AudioContext, frequency: number, start: number, volume: number): void {
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = 'sine';
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(volume, start + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.45);
    oscillator.connect(gain).connect(ctx.destination);
    oscillator.start(start);
    oscillator.stop(start + 0.5);
  }

  togglePanel(): void {
    this.ensureAudioContext();
    this.isOpen = !this.isOpen;
    if (this.isOpen) {
      this.refresh();
    }
  }

  private refresh(): void {
    this.notificationService.loadUnread().subscribe();
  }

  closePanel(): void {
    this.isOpen = false;
  }

  openNotification(notification: Notification): void {
    if (notification.dataLettura === null) {
      this.notificationService.markAsRead(notification.id!).subscribe();
    }
  }

  deleteNotification(notification: Notification): void {
    this.notificationService.deleteNotification(notification.id!).subscribe();
  }

  markAllAsRead(): void {
    this.notificationService.markAllAsRead().subscribe();
  }

  trackByIdx(_index: number, notification: Notification): number | undefined {
    return notification.id;
  }
}
