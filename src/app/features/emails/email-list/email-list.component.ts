import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatListModule } from '@angular/material/list';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { environment } from '../../../environments/environment';

interface Email {
  id: number;
  subject: string;
  senderName: string;
  senderEmail: string;
  receivedDate: string;
  category: string;
  intent: string;
  status: string;
  isProcessed: boolean;
  confidenceScore: number;
}

@Component({
  selector: 'app-email-list',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatChipsModule,
    MatListModule,
    MatProgressSpinnerModule,
    MatFormFieldModule,
    MatSelectModule,
    MatInputModule
  ],
  template: `
    <div class="page-container">
      <div class="page-header">
        <h1>Inbox</h1>
        <button mat-raised-button color="primary" (click)="syncEmails()">
          <mat-icon>sync</mat-icon>
          Sync Emails
        </button>
      </div>

      <!-- Filters -->
      <mat-card class="filter-card">
        <mat-card-content>
          <div class="filters">
            <mat-form-field appearance="outline">
              <mat-label>Category</mat-label>
              <mat-select [(ngModel)]="selectedCategory" (selectionChange)="applyFilters()">
                <mat-option value="">All</mat-option>
                <mat-option value="Important">Important</mat-option>
                <mat-option value="Urgent">Urgent</mat-option>
                <mat-option value="Work">Work</mat-option>
                <mat-option value="Personal">Personal</mat-option>
              </mat-select>
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Status</mat-label>
              <mat-select [(ngModel)]="selectedStatus" (selectionChange)="applyFilters()">
                <mat-option value="">All</mat-option>
                <mat-option value="Unread">Unread</mat-option>
                <mat-option value="Processed">Processed</mat-option>
                <mat-option value="Replied">Replied</mat-option>
              </mat-select>
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Search</mat-label>
              <input matInput [(ngModel)]="searchQuery" placeholder="Search emails...">
            </mat-form-field>
          </div>
        </mat-card-content>
      </mat-card>

      <div *ngIf="loading" class="loading-container">
        <mat-spinner></mat-spinner>
      </div>

      <div *ngIf="!loading" class="email-list">
        <mat-card *ngFor="let email of filteredEmails" class="email-card" (click)="viewEmail(email.id)">
          <mat-card-content>
            <div class="email-header">
              <div class="email-info">
                <h3 class="subject">{{ email.subject || '(No Subject)' }}</h3>
                <p class="sender">{{ email.senderName }} &lt;{{ email.senderEmail }}&gt;</p>
                <p class="date">{{ email.receivedDate | date:'medium' }}</p>
              </div>
              <div class="email-badges">
                <mat-chip-set>
                  <mat-chip *ngIf="email.category" [class]="'category-chip ' + email.category.toLowerCase()">
                    {{ email.category }}
                  </mat-chip>
                  <mat-chip *ngIf="email.intent" [class]="'intent-chip ' + getIntentClass(email.intent)">
                    {{ email.intent }}
                  </mat-chip>
                </mat-chip-set>
                <mat-icon *ngIf="!email.isProcessed" color="warn" class="unprocessed-icon">pending</mat-icon>
              </div>
            </div>
          </mat-card-content>
        </mat-card>

        <div *ngIf="filteredEmails.length === 0" class="empty-state">
          <mat-icon>inbox</mat-icon>
          <p>No emails found</p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 24px;
    }
    .filter-card {
      margin-bottom: 24px;
      .filters {
        display: flex;
        gap: 16px;
        flex-wrap: wrap;
        mat-form-field {
          flex: 1;
          min-width: 200px;
        }
      }
    }
    .email-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .email-card {
      cursor: pointer;
      transition: box-shadow 0.2s;
      &:hover {
        box-shadow: 0 4px 8px rgba(0,0,0,0.1);
      }
      .email-header {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
      }
      .email-info {
        flex: 1;
        .subject {
          margin: 0 0 8px 0;
          font-size: 16px;
          font-weight: 500;
        }
        .sender {
          margin: 0 0 4px 0;
          color: #666;
          font-size: 14px;
        }
        .date {
          margin: 0;
          color: #999;
          font-size: 12px;
        }
      }
      .email-badges {
        display: flex;
        align-items: center;
        gap: 8px;
        .unprocessed-icon {
          margin-left: 8px;
        }
      }
    }
    .empty-state {
      text-align: center;
      padding: 48px;
      mat-icon {
        font-size: 64px;
        width: 64px;
        height: 64px;
        color: #ccc;
      }
      p {
        color: #666;
        margin-top: 16px;
      }
    }
  `]
})
export class EmailListComponent implements OnInit {
  emails: Email[] = [];
  filteredEmails: Email[] = [];
  loading = true;
  selectedCategory = '';
  selectedStatus = '';
  searchQuery = '';

  constructor(private http: HttpClient, private router: Router) {}

  ngOnInit(): void {
    this.loadEmails();
  }

  loadEmails(): void {
    this.http.get<{ emails: Email[] }>(`${environment.apiUrl}/email`).subscribe({
      next: (response) => {
        this.emails = response.emails;
        this.filteredEmails = response.emails;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  applyFilters(): void {
    this.filteredEmails = this.emails.filter(email => {
      const matchesCategory = !this.selectedCategory || email.category === this.selectedCategory;
      const matchesStatus = !this.selectedStatus || email.status === this.selectedStatus;
      const matchesSearch = !this.searchQuery || 
        email.subject?.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
        email.senderName?.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
        email.senderEmail?.toLowerCase().includes(this.searchQuery.toLowerCase());
      
      return matchesCategory && matchesStatus && matchesSearch;
    });
  }

  viewEmail(id: number): void {
    this.router.navigate(['/emails', id]);
  }

  syncEmails(): void {
    this.loading = true;
    this.http.get(`${environment.apiUrl}/email/sync`).subscribe({
      next: () => {
        setTimeout(() => this.loadEmails(), 2000);
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  getIntentClass(intent: string): string {
    const map: { [key: string]: string } = {
      'MeetingRequest': 'meeting',
      'TaskAssignment': 'task',
      'FollowUp': 'followup',
      'Complaint': 'complaint',
      'GeneralInquiry': 'inquiry'
    };
    return map[intent] || '';
  }
}
