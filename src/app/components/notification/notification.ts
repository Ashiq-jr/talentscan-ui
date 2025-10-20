import { Component, OnInit, OnDestroy, ChangeDetectorRef, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NotificationService, NotificationMessage } from '../../services/notification';
import { Subscription } from 'rxjs';

interface Toast extends NotificationMessage {
  id: number;
  show: boolean;
}

@Component({
  selector: 'app-notification',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './notification.html',
  styleUrl: './notification.css'
})
export class NotificationComponent implements OnInit, OnDestroy {
  toasts: Toast[] = [];
  private subscription?: Subscription;
  private nextId = 0;

  constructor(
    private notificationService: NotificationService,
    private cdr: ChangeDetectorRef,
    private ngZone: NgZone
  ) {}

  ngOnInit(): void {
    this.subscription = this.notificationService.notification$.subscribe(
      (notification) => {
        this.addToast(notification);
      }
    );
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
  }

  private addToast(notification: NotificationMessage): void {
    this.ngZone.run(() => {
      const toast: Toast = {
        ...notification,
        id: this.nextId++,
        show: false
      };

      this.toasts.push(toast);
      this.cdr.detectChanges();

      // Trigger animation
      setTimeout(() => {
        toast.show = true;
        this.cdr.detectChanges();
      }, 100);

      // Auto remove after 4 seconds
      setTimeout(() => {
        this.removeToast(toast.id);
      }, 4000);
    });
  }

  removeToast(id: number): void {
    this.ngZone.run(() => {
      const toast = this.toasts.find(t => t.id === id);
      if (toast) {
        toast.show = false;
        this.cdr.detectChanges();
        setTimeout(() => {
          this.toasts = this.toasts.filter(t => t.id !== id);
          this.cdr.detectChanges();
        }, 300);
      }
    });
  }

  getIcon(type: string): string {
    const icons: Record<string, string> = {
      success: 'fa-check-circle',
      error: 'fa-exclamation-circle',
      warning: 'fa-exclamation-triangle',
      info: 'fa-info-circle'
    };
    return icons[type] || icons['info'];
  }
}
