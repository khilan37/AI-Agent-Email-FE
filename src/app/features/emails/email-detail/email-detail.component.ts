import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router, ActivatedRoute } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatExpansionModule } from '@angular/material/expansion';
import { CommonModule } from '@angular/common';
import { environment } from '../../../environments/environment';

interface EmailDetail {
  id: number;
  subject: string;
  body: string;
  senderName: string;
  senderEmail: string;
  receivedDate: string;
  category: string;
  intent: string;
  priority: string;
  confidenceScore: number;
  suggestedAction: string;
  generatedReply: string;
  status: string;
  isAutoReplied: boolean;
  meetingDate: string;
  taskTitle: string;
  followUpDate: string;
  tasks: Task[];
}

interface Task {
  id: number;
  title: string;
  status: string;
}

@Component({
  selector: 'app-email-detail',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatChipsModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
    MatExpansionModule
  ],
  template: `
    <div class="page-container">
      <div class="page-header">
        <button mat-icon-button (click)="goBack()">
          <mat-icon>arrow_back</mat-icon>
        </button>
        <h1>Email Details</h1>
      </div>

      <div *ngIf="loading" class="loading-container">
        <mat-spinner></mat-spinner>
      </div>

      <div *ngIf="!loading && email" class="email-detail">
        <!-- AI Insights Card -->
        <mat-card class="insights-card" *ngIf="email.category || email.intent">
          <mat-card-header>
            <mat-icon mat-card-avatar>psychology</mat-icon>
            <mat-card-title>AI Insights</mat-card-title>
            <mat-card-subtitle *ngIf="email.confidenceScore">
              Confidence: {{ (email.confidenceScore * 100).toFixed(0) }}%
            </mat-card-subtitle>
          </mat-card-header>
          <mat-card-content>
            <div class="insights-grid">
              <div class="insight-item" *ngIf="email.category">
                <span class="label">Category</span>
                <mat-chip [class]="'category-chip ' + email.category.toLowerCase()">
                  {{ email.category }}
                </mat-chip>
              </div>
              <div class="insight-item" *ngIf="email.intent">
                <span class="label">Intent</span>
                <mat-chip [class]="'intent-chip ' + getIntentClass(email.intent)">
                  {{ email.intent }}
                </mat-chip>
              </div>
              <div class="insight-item" *ngIf="email.priority">
                <span class="label">Priority</span>
                <mat-chip>{{ email.priority }}</mat-chip>
              </div>
              <div class="insight-item" *ngIf="email.suggestedAction">
                <span class="label">Suggested Action</span>
                <span class="action">{{ email.suggestedAction }}</span>
              </div>
            </div>

            <div class="extracted-data" *ngIf="email.meetingDate || email.taskTitle || email.followUpDate">
              <h4>Extracted Data</h4>
              <p *ngIf="email.meetingDate">Meeting: {{ email.meetingDate | date:'medium' }}</p>
              <p *ngIf="email.taskTitle">Task: {{ email.taskTitle }}</p>
              <p *ngIf="email.followUpDate">Follow-up: {{ email.followUpDate | date:'medium' }}</p>
            </div>
          </mat-card-content>
        </mat-card>

        <!-- Email Content -->
        <mat-card class="email-card">
          <mat-card-header>
            <mat-card-title>{{ email.subject || '(No Subject)' }}</mat-card-title>
            <mat-card-subtitle>
              From: {{ email.senderName }} &lt;{{ email.senderEmail }}&gt;
            </mat-card-subtitle>
          </mat-card-header>
          <mat-card-content>
            <p class="date">Received: {{ email.receivedDate | date:'full' }}</p>
            <div class="email-body" [innerHTML]="email.body"></div>
          </mat-card-content>
        </mat-card>

        <!-- Suggested Reply -->
        <mat-card class="reply-card" *ngIf="email.generatedReply">
          <mat-card-header>
            <mat-icon mat-card-avatar>auto_awesome</mat-icon>
            <mat-card-title>Suggested Reply</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <div class="reply-content">{{ email.generatedReply }}</div>
          </mat-card-content>
          <mat-card-actions>
            <button mat-raised-button color="primary" (click)="sendReply()">
              <mat-icon>send</mat-icon>
              Approve & Send
            </button>
            <button mat-button (click)="createTask()" *ngIf="email.taskTitle">
              <mat-icon>add_task</mat-icon>
              Create Task
            </button>
            <button mat-button color="warn" (click)="ignoreEmail()">
              <mat-icon>block</mat-icon>
              Ignore
            </button>
          </mat-card-actions>
        </mat-card>

        <!-- Linked Tasks -->
        <mat-card *ngIf="email.tasks?.length">
          <mat-card-header>
            <mat-card-title>Linked Tasks</mat-card-title>
          </mat-card-header>
          <mat-card-content>
            <div class="task-list">
              <div *ngFor="let task of email.tasks" class="task-item">
                <mat-icon>task</mat-icon>
                <span>{{ task.title }}</span>
                <mat-chip>{{ task.status }}</mat-chip>
              </div>
            </div>
          </mat-card-content>
        </mat-card>
      </div>
    </div>
  `,
  styles: [`
    .page-header {
      display: flex;
      align-items: center;
      gap: 16px;
      margin-bottom: 24px;
    }
    .insights-card {
      margin-bottom: 24px;
      background-color: #f3e5f5;
      .insights-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
        gap: 16px;
        margin-bottom: 16px;
      }
      .insight-item {
        display: flex;
        flex-direction: column;
        .label {
          font-size: 12px;
          color: #666;
          margin-bottom: 4px;
        }
        .action {
          font-weight: 500;
          color: #3f51b5;
        }
      }
      .extracted-data {
        background-color: white;
        padding: 16px;
        border-radius: 8px;
        margin-top: 16px;
        h4 { margin: 0 0 8px 0; }
        p { margin: 4px 0; }
      }
    }
    .email-card {
      margin-bottom: 24px;
      .date {
        color: #666;
        font-size: 14px;
        margin-bottom: 16px;
      }
      .email-body {
        white-space: pre-wrap;
        line-height: 1.6;
      }
    }
    .reply-card {
      margin-bottom: 24px;
      background-color: #e3f2fd;
      .reply-content {
        background-color: white;
        padding: 16px;
        border-radius: 8px;
        border-left: 4px solid #2196f3;
        white-space: pre-wrap;
      }
    }
    .task-list {
      .task-item {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 8px 0;
        border-bottom: 1px solid #eee;
      }
    }
  `]
})
export class EmailDetailComponent implements OnInit {
  email: EmailDetail | null = null;
  loading = true;

  constructor(
    private http: HttpClient,
    private router: Router,
    private route: ActivatedRoute,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadEmail(+id);
    }
  }

  loadEmail(id: number): void {
    this.http.get<EmailDetail>(`${environment.apiUrl}/email/${id}`).subscribe({
      next: (email) => {
        this.email = email;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.snackBar.open('Failed to load email', 'Close', { duration: 5000 });
      }
    });
  }

  goBack(): void {
    this.router.navigate(['/emails']);
  }

  sendReply(): void {
    if (!this.email?.generatedReply) return;
    
    this.http.post(`${environment.apiUrl}/email/${this.email.id}/reply`, {
      replyBody: this.email.generatedReply
    }).subscribe({
      next: () => {
        this.snackBar.open('Reply sent successfully', 'Close', { duration: 3000 });
        this.loadEmail(this.email!.id);
      },
      error: () => {
        this.snackBar.open('Failed to send reply', 'Close', { duration: 5000 });
      }
    });
  }

  createTask(): void {
    if (!this.email) return;
    
    this.http.post(`${environment.apiUrl}/task`, {
      emailId: this.email.id,
      title: this.email.taskTitle || `Follow up: ${this.email.subject}`,
      description: `Created from email: ${this.email.subject}`
    }).subscribe({
      next: () => {
        this.snackBar.open('Task created successfully', 'Close', { duration: 3000 });
        this.loadEmail(this.email!.id);
      },
      error: () => {
        this.snackBar.open('Failed to create task', 'Close', { duration: 5000 });
      }
    });
  }

  ignoreEmail(): void {
    if (!this.email) return;
    
    this.http.post(`${environment.apiUrl}/email/${this.email.id}/ignore`, {}).subscribe({
      next: () => {
        this.snackBar.open('Email ignored', 'Close', { duration: 3000 });
        this.router.navigate(['/emails']);
      },
      error: () => {
        this.snackBar.open('Failed to ignore email', 'Close', { duration: 5000 });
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
