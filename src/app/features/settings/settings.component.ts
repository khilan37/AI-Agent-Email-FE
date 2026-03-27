import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDividerModule } from '@angular/material/divider';
import { MatListModule } from '@angular/material/list';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { environment } from '../../../environments/environment';

interface UserSettings {
  autoReplyEnabled: boolean;
  defaultReplyDelayMinutes: number;
  emailCheckIntervalMinutes: number;
  requireApprovalForReplies: boolean;
  minConfidenceThreshold: number;
  defaultReplyLanguage: string;
  emailNotificationsEnabled: boolean;
  inAppNotificationsEnabled: boolean;
}

interface EmailAccount {
  id: number;
  provider: string;
  email: string;
  isActive: boolean;
  isConnected: boolean;
}

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatSlideToggleModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatDividerModule,
    MatListModule,
    MatSnackBarModule,
    MatProgressSpinnerModule
  ],
  template: `
    <div class="page-container">
      <h1>Settings</h1>

      <div *ngIf="loading" class="loading-container">
        <mat-spinner></mat-spinner>
      </div>

      <div *ngIf="!loading && settings" class="settings-content">
        <!-- AI Agent Settings -->
        <mat-card class="settings-card">
          <mat-card-header>
            <mat-icon mat-card-avatar>smart_toy</mat-icon>
            <mat-card-title>AI Agent Settings</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <div class="setting-item">
              <div class="setting-label">
                <h4>Auto Reply</h4>
                <p>Automatically send AI-generated replies</p>
              </div>
              <mat-slide-toggle [(ngModel)]="settings.autoReplyEnabled"></mat-slide-toggle>
            </div>

            <div class="setting-item">
              <div class="setting-label">
                <h4>Require Approval</h4>
                <p>Require manual approval before sending auto-replies</p>
              </div>
              <mat-slide-toggle [(ngModel)]="settings.requireApprovalForReplies"></mat-slide-toggle>
            </div>

            <mat-divider></mat-divider>

            <div class="setting-item">
              <mat-form-field appearance="outline">
                <mat-label>Minimum Confidence Threshold</mat-label>
                <input matInput type="number" [(ngModel)]="settings.minConfidenceThreshold" min="0" max="1" step="0.1">
                <mat-hint>0.0 - 1.0 (Higher = more strict)</mat-hint>
              </mat-form-field>
            </div>

            <div class="setting-item">
              <mat-form-field appearance="outline">
                <mat-label>Email Check Interval (minutes)</mat-label>
                <input matInput type="number" [(ngModel)]="settings.emailCheckIntervalMinutes" min="1">
              </mat-form-field>
            </div>

            <div class="setting-item">
              <mat-form-field appearance="outline">
                <mat-label>Default Reply Language</mat-label>
                <mat-select [(ngModel)]="settings.defaultReplyLanguage">
                  <mat-option value="en">English</mat-option>
                  <mat-option value="es">Spanish</mat-option>
                  <mat-option value="fr">French</mat-option>
                  <mat-option value="de">German</mat-option>
                  <mat-option value="auto">Auto-detect</mat-option>
                </mat-select>
              </mat-form-field>
            </div>
          </mat-card-content>
        </mat-card>

        <!-- Notifications -->
        <mat-card class="settings-card">
          <mat-card-header>
            <mat-icon mat-card-avatar>notifications</mat-icon>
            <mat-card-title>Notifications</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <div class="setting-item">
              <div class="setting-label">
                <h4>Email Notifications</h4>
                <p>Receive email notifications for important events</p>
              </div>
              <mat-slide-toggle [(ngModel)]="settings.emailNotificationsEnabled"></mat-slide-toggle>
            </div>

            <div class="setting-item">
              <div class="setting-label">
                <h4>In-App Notifications</h4>
                <p>Show in-app notifications</p>
              </div>
              <mat-slide-toggle [(ngModel)]="settings.inAppNotificationsEnabled"></mat-slide-toggle>
            </div>
          </mat-card-content>
        </mat-card>

        <!-- Connected Accounts -->
        <mat-card class="settings-card">
          <mat-card-header>
            <mat-icon mat-card-avatar>email</mat-icon>
            <mat-card-title>Connected Accounts</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <mat-list>
              <mat-list-item *ngFor="let account of accounts">
                <mat-icon matListItemIcon>email</mat-icon>
                <div matListItemTitle>{{ account.email }}</div>
                <div matListItemLine>{{ account.provider }}</div>
                <mat-chip-set matListItemMeta>
                  <mat-chip *ngIf="account.isConnected" color="primary">Connected</mat-chip>
                  <mat-chip *ngIf="!account.isConnected">Disconnected</mat-chip>
                </mat-chip-set>
                <button mat-icon-button matListItemMeta (click)="disconnectAccount(account.id)">
                  <mat-icon>delete</mat-icon>
                </button>
              </mat-list-item>
            </mat-list>

            <button mat-raised-button color="primary" class="connect-button">
              <mat-icon>add</mat-icon>
              Connect Gmail Account
            </button>
          </mat-card-content>
        </mat-card>

        <!-- Save Button -->
        <div class="save-section">
          <button mat-raised-button color="primary" (click)="saveSettings()" [disabled]="saving">
            <mat-icon *ngIf="!saving">save</mat-icon>
            <mat-spinner diameter="20" *ngIf="saving"></mat-spinner>
            {{ saving ? 'Saving...' : 'Save Settings' }}
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .settings-content {
      max-width: 800px;
    }
    .settings-card {
      margin-bottom: 24px;
      .setting-item {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 16px 0;
        mat-form-field {
          width: 100%;
        }
      }
      .setting-label {
        flex: 1;
        h4 { margin: 0 0 4px 0; }
        p { margin: 0; color: #666; font-size: 14px; }
      }
    }
    .connect-button {
      margin-top: 16px;
      width: 100%;
    }
    .save-section {
      position: sticky;
      bottom: 24px;
      display: flex;
      justify-content: flex-end;
      button {
        min-width: 150px;
      }
    }
  `]
})
export class SettingsComponent implements OnInit {
  settings: UserSettings | null = null;
  accounts: EmailAccount[] = [];
  loading = true;
  saving = false;

  constructor(
    private http: HttpClient,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.loadSettings();
    this.loadAccounts();
  }

  loadSettings(): void {
    this.http.get<UserSettings>(`${environment.apiUrl}/settings`).subscribe({
      next: (settings) => {
        this.settings = settings;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  loadAccounts(): void {
    this.http.get<EmailAccount[]>(`${environment.apiUrl}/settings/accounts`).subscribe({
      next: (accounts) => {
        this.accounts = accounts;
      }
    });
  }

  saveSettings(): void {
    if (!this.settings) return;

    this.saving = true;
    this.http.put(`${environment.apiUrl}/settings`, this.settings).subscribe({
      next: () => {
        this.saving = false;
        this.snackBar.open('Settings saved successfully', 'Close', { duration: 3000 });
      },
      error: () => {
        this.saving = false;
        this.snackBar.open('Failed to save settings', 'Close', { duration: 5000 });
      }
    });
  }

  disconnectAccount(id: number): void {
    if (!confirm('Are you sure you want to disconnect this account?')) return;

    this.http.delete(`${environment.apiUrl}/settings/accounts/${id}`).subscribe({
      next: () => {
        this.snackBar.open('Account disconnected', 'Close', { duration: 3000 });
        this.loadAccounts();
      },
      error: () => {
        this.snackBar.open('Failed to disconnect account', 'Close', { duration: 5000 });
      }
    });
  }
}
