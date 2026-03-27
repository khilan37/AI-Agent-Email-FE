import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatListModule } from '@angular/material/list';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { CommonModule } from '@angular/common';
import { environment } from '../../../environments/environment';

interface DashboardStats {
  totalEmails: number;
  unreadEmails: number;
  urgentEmails: number;
  pendingTasks: number;
  totalTasks: number;
  recentEmails: RecentEmail[];
  recentTasks: RecentTask[];
}

interface RecentEmail {
  id: number;
  subject: string;
  senderName: string;
  category: string;
  receivedDate: string;
}

interface RecentTask {
  id: number;
  title: string;
  status: string;
  dueDate: string;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatChipsModule,
    MatListModule,
    MatProgressSpinnerModule
  ],
  template: `
    <div class="page-container">
      <h1 class="mat-headline-4">Dashboard</h1>
      
      <div *ngIf="loading" class="loading-container">
        <mat-spinner></mat-spinner>
      </div>

      <div *ngIf="!loading && stats" class="dashboard-content">
        <!-- Stats Cards -->
        <div class="card-grid">
          <mat-card class="stat-card">
            <mat-card-content>
              <div class="stat-icon primary">
                <mat-icon>email</mat-icon>
              </div>
              <div class="stat-info">
                <h3>{{ stats.totalEmails }}</h3>
                <p>Total Emails</p>
              </div>
            </mat-card-content>
          </mat-card>

          <mat-card class="stat-card">
            <mat-card-content>
              <div class="stat-icon accent">
                <mat-icon>mark_email_unread</mat-icon>
              </div>
              <div class="stat-info">
                <h3>{{ stats.unreadEmails }}</h3>
                <p>Unread</p>
              </div>
            </mat-card-content>
          </mat-card>

          <mat-card class="stat-card">
            <mat-card-content>
              <div class="stat-icon warn">
                <mat-icon>priority_high</mat-icon>
              </div>
              <div class="stat-info">
                <h3>{{ stats.urgentEmails }}</h3>
                <p>Urgent</p>
              </div>
            </mat-card-content>
          </mat-card>

          <mat-card class="stat-card">
            <mat-card-content>
              <div class="stat-icon success">
                <mat-icon>task</mat-icon>
              </div>
              <div class="stat-info">
                <h3>{{ stats.pendingTasks }}</h3>
                <p>Pending Tasks</p>
              </div>
            </mat-card-content>
          </mat-card>
        </div>

        <div class="dashboard-row">
          <!-- Recent Emails -->
          <mat-card class="recent-card">
            <mat-card-header>
              <mat-card-title>Recent Emails</mat-card-title>
              <button mat-icon-button (click)="router.navigate(['/emails'])">
                <mat-icon>arrow_forward</mat-icon>
              </button>
            </mat-card-header>
            <mat-card-content>
              <mat-list>
                <mat-list-item *ngFor="let email of stats.recentEmails" (click)="viewEmail(email.id)" class="clickable">
                  <mat-icon matListItemIcon>email</mat-icon>
                  <div matListItemTitle>{{ email.subject }}</div>
                  <div matListItemLine>From: {{ email.senderName }}</div>
                  <mat-chip-set matListItemMeta>
                    <mat-chip [class]="'category-chip ' + (email.category?.toLowerCase() || '')" 
                              *ngIf="email.category">
                      {{ email.category }}
                    </mat-chip>
                  </mat-chip-set>
                </mat-list-item>
              </mat-list>
            </mat-card-content>
          </mat-card>

          <!-- Recent Tasks -->
          <mat-card class="recent-card">
            <mat-card-header>
              <mat-card-title>Recent Tasks</mat-card-title>
              <button mat-icon-button (click)="router.navigate(['/tasks'])">
                <mat-icon>arrow_forward</mat-icon>
              </button>
            </mat-card-header>
            <mat-card-content>
              <mat-list>
                <mat-list-item *ngFor="let task of stats.recentTasks" (click)="viewTask(task.id)" class="clickable">
                  <mat-icon matListItemIcon>task</mat-icon>
                  <div matListItemTitle>{{ task.title }}</div>
                  <mat-chip-set matListItemMeta>
                    <mat-chip [color]="getStatusColor(task.status)">
                      {{ task.status }}
                    </mat-chip>
                  </mat-chip-set>
                </mat-list-item>
              </mat-list>
            </mat-card-content>
          </mat-card>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .stat-card {
      mat-card-content {
        display: flex;
        align-items: center;
        padding: 20px;
      }
      .stat-icon {
        width: 56px;
        height: 56px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        margin-right: 16px;
        mat-icon { color: white; font-size: 28px; }
        &.primary { background-color: #3f51b5; }
        &.accent { background-color: #ff4081; }
        &.warn { background-color: #f44336; }
        &.success { background-color: #4caf50; }
      }
      .stat-info {
        h3 { margin: 0; font-size: 32px; font-weight: 500; }
        p { margin: 4px 0 0; color: #666; }
      }
    }
    .dashboard-row {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
      gap: 24px;
      margin-top: 24px;
    }
    .recent-card {
      mat-card-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
      }
      .clickable {
        cursor: pointer;
        &:hover { background-color: #f5f5f5; }
      }
    }
    .category-chip {
      &.important { background-color: #2196f3; color: white; }
      &.urgent { background-color: #f44336; color: white; }
      &.work { background-color: #4caf50; color: white; }
      &.personal { background-color: #ff9800; color: white; }
    }
  `]
})
export class DashboardComponent implements OnInit {
  stats: DashboardStats | null = null;
  loading = true;

  constructor(private http: HttpClient, public router: Router) {}

  ngOnInit(): void {
    this.loadStats();
  }

  loadStats(): void {
    this.http.get<DashboardStats>(`${environment.apiUrl}/dashboard/stats`).subscribe({
      next: (stats) => {
        this.stats = stats;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  viewEmail(id: number): void {
    this.router.navigate(['/emails', id]);
  }

  viewTask(id: number): void {
    this.router.navigate(['/tasks']);
  }

  getStatusColor(status: string): string {
    switch (status.toLowerCase()) {
      case 'completed': return 'primary';
      case 'pending': return 'warn';
      case 'inprogress': return 'accent';
      default: return '';
    }
  }
}
