import { CommonModule } from '@angular/common';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { NavigationEnd, NavigationStart, Router, RouterModule } from '@angular/router';
import { filter, Subscription, first } from 'rxjs';

import { AlertModalComponent } from './components/alert-modal/alert-modal.component';
import { ErrorModalComponent } from './components/error-modal/error-modal.component';
import { NotificationPanelComponent } from './components/notification-panel/notification-panel.component';
import { GuidelineModalComponent } from './components/guideline-modal/guideline-modal.component';
import { UserProfileModalComponent } from './components/user-profile-modal/user-profile-modal.component';
import { ErrorModalService } from './services/error-modal.service';
import { AuthService, AuthUser } from './services/auth.service';
import { NotificationService } from './services/notification.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterModule, ErrorModalComponent, AlertModalComponent, NotificationPanelComponent, GuidelineModalComponent, UserProfileModalComponent],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements OnInit, OnDestroy {
  title = 'whodas-fe';
  showNavbar = false;
  showGuideline = false;
  showUserProfile = false;
  private userSub!: Subscription;
  private routerSub!: Subscription;
  private popSub!: Subscription;
  private lastUrl = '';
  now: Date = new Date();
  hourDelay = '0s';
  minuteDelay = '0s';
  secondDelay = '0s';
  private clockTimer: number | undefined;

  constructor(
    private router: Router,
    public errorModalService: ErrorModalService,
    public authService: AuthService,
    public notificationService: NotificationService
  ) {}

  ngOnInit(): void {
    this.syncClock();
    this.startClockTimer();

    // Aspetta il primo NavigationEnd per conoscere l'URL reale (dopo redirect)
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      first()
    ).subscribe((event: NavigationEnd) => {
      this.showNavbar = !event.urlAfterRedirects.includes('/login') && !event.urlAfterRedirects.includes('/register') && !event.urlAfterRedirects.includes('/reset-password') && !event.urlAfterRedirects.includes('/forgot-password');
      if (this.showNavbar) {
        this.initNotifications();
        this.syncClock();
      }
    });

    // Gestisce navigazioni successive
    this.routerSub = this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd)
    ).subscribe((event: NavigationEnd) => {
      const newShowNavbar = !event.urlAfterRedirects.includes('/login') && !event.urlAfterRedirects.includes('/register') && !event.urlAfterRedirects.includes('/reset-password') && !event.urlAfterRedirects.includes('/forgot-password');
      if (newShowNavbar !== this.showNavbar) {
        this.showNavbar = newShowNavbar;
        if (this.showNavbar) {
          this.initNotifications();
          this.syncClock();
        } else {
          this.notificationService.disconnect();
          this.userSub?.unsubscribe();
        }
      }
      window.scrollTo(0, 0);
      this.lastUrl = event.urlAfterRedirects;
      history.pushState(null, '', location.href);
    });

    // Indietro/avanti del browser: si resta sempre sulla pagina corrente
    this.popSub = this.router.events.pipe(
      filter((event): event is NavigationStart =>
        event instanceof NavigationStart && event.navigationTrigger === 'popstate')
    ).subscribe(() => {
      if (this.lastUrl) {
        this.router.navigateByUrl(this.lastUrl, { replaceUrl: true });
      }
    });

    // Blocca il "indietro" del browser: ripristina la entry corrente
    window.addEventListener('popstate', this.blockBack);
  }

  private blockBack = (): void => {
    history.pushState(null, '', location.href);
  };

  private initNotifications(): void {
    this.userSub?.unsubscribe();
    this.userSub = this.authService.currentUser$.subscribe(user => {
      if (user && user.username) {
        this.notificationService.connect(user.username);
      } else {
        this.notificationService.disconnect();
      }
    });
  }

  ngOnDestroy(): void {
    this.stopClockTimer();
    this.userSub?.unsubscribe();
    this.routerSub?.unsubscribe();
    this.popSub?.unsubscribe();
    window.removeEventListener('popstate', this.blockBack);
    this.notificationService.disconnect();
  }

  logout(): void {
    this.notificationService.disconnect();
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  canSeeUsers(): boolean {
    const u = this.authService.getCurrentUser()?.username;
    return u === 'whodas_user' || u === 'testuser';
  }

  isAutonomo(): boolean {
    return this.authService.getCurrentUser()?.userType === 'UTENTE_AUTONOMO';
  }

  isIntervistatore(): boolean {
    return this.authService.getCurrentUser()?.userType === 'UTENTE_INTERVISTATORE';
  }

  isProxy(): boolean {
    return this.authService.getCurrentUser()?.userType === 'UTENTE_PROXY';
  }

  getMenuLabel(key: string): string {
    const isProxyUser = this.isProxy();
    const labels: { [key: string]: { normal: string; proxy: string } } = {
      'patients': { normal: 'Pazienti', proxy: 'Richiedenti' },
      'questionnaire': { normal: 'Questionario', proxy: 'Questionario' },
      'documents': { normal: 'Documenti', proxy: 'Documenti' },
      'reports': { normal: 'Certificati', proxy: 'Certificati' },
      'users': { normal: 'Utenti', proxy: 'Utenti' },
      'notifications': { normal: 'Notifiche', proxy: 'Notifiche' }
    };
    const label = labels[key];
    return label ? (isProxyUser ? label.proxy : label.normal) : key;
  }

  getUserTypeLabel(): string {
    if (this.canSeeUsers()) return 'Utente Admin/Speciale';
    const user = this.authService.getCurrentUser();
    if (!user || !user.userType) return 'N/D';
    switch (user.userType) {
      case 'UTENTE_AUTONOMO': return 'Autonomo';
      case 'UTENTE_INTERVISTATORE': {
        if (user.interviewerType) {
          return `Intervistatore (${user.interviewerType})`;
        }
        return 'Intervistatore';
      }
      case 'UTENTE_PROXY': {
        if (user.proxyType) {
          return `Proxy (${user.proxyType})`;
        }
        return 'Proxy';
      }
      default: return user.userType;
    }
  }

  getUserTypeBadgeClass(): string {
    if (this.canSeeUsers()) return 'badge bg-custom-user-type';
    const user = this.authService.getCurrentUser();
    if (!user || !user.userType) return 'badge bg-secondary';
    switch (user.userType) {
      case 'UTENTE_AUTONOMO': return 'badge bg-custom-user-type';
      case 'UTENTE_INTERVISTATORE': return 'badge bg-custom-user-type';
      case 'UTENTE_PROXY': return 'badge bg-custom-user-type';
      default: return 'badge bg-secondary';
    }
  }

  openGuideline(): void {
    this.showGuideline = true;
  }

  onGuidelineClose(): void {
    this.showGuideline = false;
  }

  openUserProfile(): void {
    this.showUserProfile = true;
  }

  onUserProfileClose(): void {
    this.showUserProfile = false;
  }

  private syncClock(): void {
    const d = new Date();
    this.now = d;
    const h = d.getHours() * 3600 + d.getMinutes() * 60 + d.getSeconds();
    const m = d.getMinutes() * 60 + d.getSeconds();
    this.hourDelay = `-${h % 43200}s`;
    this.minuteDelay = `-${m % 3600}s`;
    this.secondDelay = `-${d.getSeconds()}s`;
  }

  private startClockTimer(): void {
    const tick = (): void => {
      this.now = new Date();
      this.clockTimer = window.setTimeout(tick, 1000 - (Date.now() % 1000));
    };
    tick();
  }

  private stopClockTimer(): void {
    if (this.clockTimer !== undefined) {
      window.clearTimeout(this.clockTimer);
      this.clockTimer = undefined;
    }
  }

  clockHint(): string {
    const d = this.now;
    const opts: Intl.DateTimeFormatOptions = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' };
    const s = d.toLocaleString('it-IT', opts).replace(/,/g, ' ');
    const months = ['gennaio','febbraio','marzo','aprile','maggio','giugno','luglio','agosto','settembre','ottobre','novembre','dicembre'];
    let out = s.charAt(0).toUpperCase() + s.slice(1);
    months.forEach(m => { out = out.replace(m, m.charAt(0).toUpperCase() + m.slice(1)); });
    return out;
  }
}

