import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatListModule } from '@angular/material/list';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatSelectModule } from '@angular/material/select';
import { MatInputModule } from '@angular/material/input';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { environment } from '../../../environments/environment';

interface Task {
  id: number;
  emailId: number | null;
  title: string;
  description: string | null;
  status: string;
  dueDate: string | null;
  createdAt: string;
  completedAt: string | null;
}

@Component({
  selector: 'app-task-list',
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
    MatInputModule,
    MatDialogModule,
    MatSnackBarModule
  ],
  template: `
    <div class="page-container">
      <div class="page-header">
        <h1>Tasks</h1>
        <button mat-raised-button color="primary" (click)="createTask()">
          <mat-icon>add</mat-icon>
          New Task
        </button>
      </div>

      <!-- Stats -->
      <div class="card-grid" *ngIf="stats">
        <mat-card>
          <mat-card-content class="stat-content">
            <h2>{{ stats.total }}</h2>
            <p>Total Tasks</p>
          </mat-card-content>
        </mat-card>
        <mat-card>
          <mat-card-content class="stat-content">
            <h2>{{ stats.pending }}</h2>
            <p>Pending</p>
          </mat-card-content>
        </mat-card>
        <mat-card>
          <mat-card-content class="stat-content">
            <h2>{{ stats.completed }}</h2>
            <p>Completed</p>
          </mat-card-content>
        </mat-card>
      </div>

      <!-- Filters -->
      <mat-card class="filter-card">
        <mat-card-content>
          <div class="filters">
            <mat-form-field appearance="outline">
              <mat-label>Status</mat-label>
              <mat-select [(ngModel)]="selectedStatus" (selectionChange)="applyFilters()">
                <mat-option value="">All</mat-option>
                <mat-option value="Pending">Pending</mat-option>
                <mat-option value="InProgress">In Progress</mat-option>
                <mat-option value="Completed">Completed</mat-option>
              </mat-select>
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Search</mat-label>
              <input matInput [(ngModel)]="searchQuery" (input)="applyFilters()" placeholder="Search tasks...">
            </mat-form-field>
          </div>
        </mat-card-content>
      </mat-card>

      <div *ngIf="loading" class="loading-container">
        <mat-spinner></mat-spinner>
      </div>

      <div *ngIf="!loading" class="task-list">
        <mat-card *ngFor="let task of filteredTasks" class="task-card">
          <mat-card-content>
            <div class="task-header">
              <div class="task-info">
                <h3>{{ task.title }}</h3>
                <p *ngIf="task.description">{{ task.description }}</p>
                <p class="due-date" *ngIf="task.dueDate">
                  Due: {{ task.dueDate | date:'mediumDate' }}
                </p>
              </div>
              <div class="task-actions">
                <mat-chip [color]="getStatusColor(task.status)">{{ task.status }}</mat-chip>
                <div class="action-buttons">
                  <button mat-icon-button *ngIf="task.status !== 'Completed'" (click)="completeTask(task.id)" color="primary">
                    <mat-icon>check_circle</mat-icon>
                  </button>
                  <button mat-icon-button (click)="deleteTask(task.id)" color="warn">
                    <mat-icon>delete</mat-icon>
                  </button>
                </div>
              </div>
            </div>
          </mat-card-content>
        </mat-card>

        <div *ngIf="filteredTasks.length === 0" class="empty-state">
          <mat-icon>task_alt</mat-icon>
          <p>No tasks found</p>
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
    .stat-content {
      text-align: center;
      h2 { margin: 0; font-size: 36px; color: #3f51b5; }
      p { margin: 8px 0 0; color: #666; }
    }
    .filter-card {
      margin-bottom: 24px;
      .filters {
        display: flex;
        gap: 16px;
        flex-wrap: wrap;
        mat-form-field { flex: 1; min-width: 200px; }
      }
    }
    .task-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .task-card {
      .task-header {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
      }
      .task-info {
        flex: 1;
        h3 { margin: 0 0 8px 0; font-size: 16px; }
        p {
          margin: 0 0 4px 0;
          color: #666;
          font-size: 14px;
        }
        .due-date {
          color: #f44336;
          font-size: 12px;
        }
      }
      .task-actions {
        display: flex;
        align-items: center;
        gap: 12px;
        .action-buttons {
          display: flex;
          gap: 4px;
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
      p { color: #666; margin-top: 16px; }
    }
  `]
})
export class TaskListComponent implements OnInit {
  tasks: Task[] = [];
  filteredTasks: Task[] = [];
  loading = true;
  selectedStatus = '';
  searchQuery = '';
  stats: { total: number; pending: number; completed: number } | null = null;

  constructor(
    private http: HttpClient,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.loadTasks();
    this.loadStats();
  }

  loadTasks(): void {
    this.http.get<Task[]>(`${environment.apiUrl}/task`).subscribe({
      next: (tasks) => {
        this.tasks = tasks;
        this.filteredTasks = tasks;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  loadStats(): void {
    this.http.get<{ total: number; pending: number; completed: number }>(`${environment.apiUrl}/task/stats`).subscribe({
      next: (stats) => {
        this.stats = stats;
      }
    });
  }

  applyFilters(): void {
    this.filteredTasks = this.tasks.filter(task => {
      const matchesStatus = !this.selectedStatus || task.status === this.selectedStatus;
      const matchesSearch = !this.searchQuery ||
        task.title?.toLowerCase().includes(this.searchQuery.toLowerCase()) ||
        task.description?.toLowerCase().includes(this.searchQuery.toLowerCase());
      return matchesStatus && matchesSearch;
    });
  }

  completeTask(id: number): void {
    this.http.post(`${environment.apiUrl}/task/${id}/complete`, {}).subscribe({
      next: () => {
        this.snackBar.open('Task completed', 'Close', { duration: 3000 });
        this.loadTasks();
        this.loadStats();
      },
      error: () => {
        this.snackBar.open('Failed to complete task', 'Close', { duration: 5000 });
      }
    });
  }

  deleteTask(id: number): void {
    if (!confirm('Are you sure you want to delete this task?')) return;
    
    this.http.delete(`${environment.apiUrl}/task/${id}`).subscribe({
      next: () => {
        this.snackBar.open('Task deleted', 'Close', { duration: 3000 });
        this.loadTasks();
        this.loadStats();
      },
      error: () => {
        this.snackBar.open('Failed to delete task', 'Close', { duration: 5000 });
      }
    });
  }

  createTask(): void {
    const title = prompt('Enter task title:');
    if (!title) return;

    this.http.post(`${environment.apiUrl}/task`, { title }).subscribe({
      next: () => {
        this.snackBar.open('Task created', 'Close', { duration: 3000 });
        this.loadTasks();
        this.loadStats();
      },
      error: () => {
        this.snackBar.open('Failed to create task', 'Close', { duration: 5000 });
      }
    });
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
