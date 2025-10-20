# Component Implementation Templates

This document provides starter templates for implementing each component.

## Candidates Component

### candidates.ts
```typescript
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api.service';
import { NotificationService } from '../../services/notification.service';
import { Candidate, AnalysisData } from '../../models';

@Component({
  selector: 'app-candidates',
  imports: [CommonModule, FormsModule],
  templateUrl: './candidates.html',
  styleUrl: './candidates.css'
})
export class CandidatesComponent implements OnInit {
  candidates: Candidate[] = [];
  filteredCandidates: Candidate[] = [];
  nameFilter: string = '';
  loading: boolean = false;
  selectedCandidate: Candidate | null = null;
  showModal: boolean = false;

  constructor(
    private apiService: ApiService,
    private notificationService: NotificationService
  ) {}

  ngOnInit(): void {
    this.loadCandidates();
  }

  loadCandidates(): void {
    this.loading = true;
    this.apiService.getCandidates().subscribe({
      next: (data) => {
        this.candidates = data;
        // Load latest analysis for each candidate
        this.candidates.forEach(candidate => {
          this.apiService.getCandidateLatestAnalysis(candidate.id).subscribe({
            next: (analysis) => {
              candidate.latestAnalysis = analysis;
              if (analysis && analysis.jid) {
                this.apiService.getJobDescription(analysis.jid).subscribe({
                  next: (job) => {
                    candidate.jobDescription = job;
                  }
                });
              }
            },
            error: () => {
              candidate.latestAnalysis = undefined;
            }
          });
        });
        this.filteredCandidates = [...this.candidates];
        this.loading = false;
      },
      error: (error) => {
        this.notificationService.showError('Failed to load candidates');
        this.loading = false;
      }
    });
  }

  searchCandidates(): void {
    if (!this.nameFilter.trim()) {
      this.filteredCandidates = [...this.candidates];
      return;
    }
    
    this.filteredCandidates = this.candidates.filter(c => 
      c.name.toLowerCase().includes(this.nameFilter.toLowerCase())
    );
  }

  clearFilters(): void {
    this.nameFilter = '';
    this.filteredCandidates = [...this.candidates];
  }

  viewCandidate(candidate: Candidate): void {
    this.selectedCandidate = candidate;
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
    this.selectedCandidate = null;
  }

  parseAnalysisResult(resultJson: string): AnalysisData | null {
    try {
      return JSON.parse(resultJson);
    } catch {
      return null;
    }
  }

  getScoreClass(score: number): string {
    if (score >= 80) return 'high';
    if (score >= 60) return 'medium';
    return 'low';
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
}
```

### candidates.html
```html
<div class="container">
  <main class="main-content">
    <!-- Search and Filter Section -->
    <section class="filter-section">
      <div class="card">
        <div class="card-header">
          <h2><i class="fas fa-filter"></i> Search & Filter Candidates</h2>
        </div>
        <div class="card-body">
          <div class="filter-controls">
            <div class="filter-group">
              <label for="nameFilter">Name:</label>
              <input 
                type="text" 
                id="nameFilter" 
                [(ngModel)]="nameFilter"
                (keyup.enter)="searchCandidates()"
                placeholder="Search by candidate name..." 
                class="form-input">
            </div>
            <div class="filter-actions">
              <button (click)="searchCandidates()" class="btn btn-primary">
                <i class="fas fa-search"></i> Search
              </button>
              <button (click)="clearFilters()" class="btn btn-outline">
                <i class="fas fa-times"></i> Clear
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Candidates Grid Section -->
    <section class="candidates-section">
      <div class="card">
        <div class="card-header">
          <h2><i class="fas fa-users"></i> All Candidates</h2>
          <div class="candidates-actions">
            <button (click)="loadCandidates()" class="btn btn-outline">
              <i class="fas fa-sync"></i> Refresh
            </button>
          </div>
        </div>
        <div class="card-body">
          <div *ngIf="loading" class="loading-state">
            <i class="fas fa-spinner fa-spin"></i>
            <p>Loading candidates...</p>
          </div>

          <div *ngIf="!loading && filteredCandidates.length === 0" class="empty-state">
            <i class="fas fa-users"></i>
            <h3>No Candidates Found</h3>
            <p>No candidates match your search criteria or none have been added yet.</p>
          </div>

          <div *ngIf="!loading && filteredCandidates.length > 0" class="table-container">
            <table class="candidates-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Applications</th>
                  <th>Latest Analysis</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let candidate of filteredCandidates">
                  <td>
                    <div class="candidate-name">
                      <strong>{{ candidate.name }}</strong>
                    </div>
                  </td>
                  <td>
                    <div class="candidate-email">
                      <i class="fas fa-envelope"></i>
                      {{ candidate.email }}
                    </div>
                  </td>
                  <td>
                    <div class="candidate-phone">
                      <span *ngIf="candidate.phoneNumber">
                        <i class="fas fa-phone"></i> {{ candidate.phoneNumber }}
                      </span>
                      <span *ngIf="!candidate.phoneNumber" class="text-muted">Not provided</span>
                    </div>
                  </td>
                  <td>
                    <div class="application-count">
                      <span class="badge" [class.badge-success]="candidate.latestAnalysis" [class.badge-secondary]="!candidate.latestAnalysis">
                        {{ candidate.latestAnalysis ? '1' : '0' }} Applications
                      </span>
                    </div>
                  </td>
                  <td>
                    <div class="latest-analysis">
                      <div *ngIf="candidate.latestAnalysis" class="analysis-date">
                        {{ formatDate(candidate.latestAnalysis.createdAt) }}
                      </div>
                      <span *ngIf="!candidate.latestAnalysis" class="text-muted">No analysis yet</span>
                    </div>
                  </td>
                  <td>
                    <div class="candidate-actions">
                      <button 
                        (click)="viewCandidate(candidate)" 
                        [disabled]="!candidate.latestAnalysis"
                        class="btn btn-sm btn-primary">
                        <i class="fas fa-eye"></i> View
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  </main>
</div>

<!-- Candidate Details Modal -->
<div *ngIf="showModal" class="modal" (click)="closeModal()">
  <div class="modal-content" (click)="$event.stopPropagation()">
    <div class="modal-header">
      <h3>{{ selectedCandidate?.name }}</h3>
      <button class="modal-close" (click)="closeModal()">
        <i class="fas fa-times"></i>
      </button>
    </div>
    <div class="modal-body" *ngIf="selectedCandidate">
      <div class="candidate-details">
        <div class="detail-section">
          <h4><i class="fas fa-user"></i> Personal Information</h4>
          <div class="detail-grid">
            <div class="detail-item">
              <label>Name:</label>
              <span>{{ selectedCandidate.name }}</span>
            </div>
            <div class="detail-item">
              <label>Email:</label>
              <span>{{ selectedCandidate.email }}</span>
            </div>
            <div class="detail-item">
              <label>Phone:</label>
              <span>{{ selectedCandidate.phoneNumber || 'Not provided' }}</span>
            </div>
            <div class="detail-item">
              <label>Registered:</label>
              <span>{{ formatDate(selectedCandidate.createdAt) }}</span>
            </div>
          </div>
        </div>

        <div class="detail-section" *ngIf="selectedCandidate.latestAnalysis">
          <h4><i class="fas fa-chart-line"></i> Latest Analysis Result</h4>
          <ng-container *ngIf="parseAnalysisResult(selectedCandidate.latestAnalysis.resultJson) as result">
            <div class="match-score-section">
              <div class="score-display">
                <span class="score-label">Match Score</span>
                <span class="score-value" [ngClass]="'score-' + getScoreClass(result.MatchScore)">
                  {{ result.MatchScore }}%
                </span>
              </div>
            </div>

            <div class="skills-section" *ngIf="result.MatchedSkills && result.MatchedSkills.length > 0">
              <h5><i class="fas fa-check-circle"></i> Matched Skills</h5>
              <div class="skills-tags">
                <span *ngFor="let skill of result.MatchedSkills" class="skill-tag skill-matched">
                  {{ skill }}
                </span>
              </div>
            </div>

            <div class="skills-section" *ngIf="result.MissingSkills && result.MissingSkills.length > 0">
              <h5><i class="fas fa-exclamation-circle"></i> Missing Skills</h5>
              <div class="skills-tags">
                <span *ngFor="let skill of result.MissingSkills" class="skill-tag skill-missing">
                  {{ skill }}
                </span>
              </div>
            </div>

            <div class="recommendation-section" *ngIf="result.Recommendation">
              <h5><i class="fas fa-lightbulb"></i> Recommendation</h5>
              <p class="recommendation-text">{{ result.Recommendation }}</p>
            </div>

            <div class="analysis-section" *ngIf="result.Analysis">
              <h5><i class="fas fa-clipboard-list"></i> Detailed Analysis</h5>
              <p class="analysis-text">{{ result.Analysis }}</p>
            </div>
          </ng-container>
        </div>

        <div class="detail-section" *ngIf="!selectedCandidate.latestAnalysis">
          <div class="no-analysis">
            <i class="fas fa-chart-line"></i>
            <p>No analysis results found for this candidate.</p>
            <small class="text-muted">Upload and analyze a resume to see results here.</small>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>
```

## Quick Start for Other Components

### Dashboard Component
- Implement mode toggle (single/batch)
- Job description dropdown and creation
- Candidate selection
- File upload with drag & drop
- Analysis queue table
- Progress tracking

### Job Descriptions Component
- Form for create/edit
- Table listing all job descriptions
- View/Edit/Delete actions
- Modals for details and delete confirmation

### Reports Component
- Job title filter dropdown
- Reports table with match scores
- Export to CSV functionality
- Detailed report modal

## Common Patterns

### Loading State
```html
<div *ngIf="loading" class="loading-state">
  <i class="fas fa-spinner fa-spin"></i>
  <p>Loading...</p>
</div>
```

### Empty State
```html
<div *ngIf="!loading && items.length === 0" class="empty-state">
  <i class="fas fa-inbox"></i>
  <h3>No Items Found</h3>
  <p>Description text here</p>
</div>
```

### Modal Pattern
```html
<div *ngIf="showModal" class="modal" (click)="closeModal()">
  <div class="modal-content" (click)="$event.stopPropagation()">
    <!-- Modal content -->
  </div>
</div>
```

### API Call Pattern
```typescript
this.apiService.getData().subscribe({
  next: (data) => {
    // Handle success
    this.notificationService.showSuccess('Success message');
  },
  error: (error) => {
    // Handle error
    this.notificationService.showError('Error message');
  }
});
```
