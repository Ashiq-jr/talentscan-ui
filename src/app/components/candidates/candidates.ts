import { Component, OnInit, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api';
import { NotificationService } from '../../services/notification';
import { Candidate, AnalysisData } from '../../models';

@Component({
  selector: 'app-candidates',
  imports: [CommonModule, FormsModule],
  templateUrl: './candidates.html',
  styleUrl: './candidates.css',
  changeDetection: ChangeDetectionStrategy.OnPush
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
    private notificationService: NotificationService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadCandidates();
  }

  loadCandidates(): void {
    this.loading = true;
    this.apiService.getCandidates().subscribe({
      next: (data) => {
        this.candidates = data;
        this.filteredCandidates = [...this.candidates];
        this.loading = false;
        this.cdr.markForCheck();
        
        // Load analysis data in background (now optimized with caching)
        this.loadAnalysisDataInBackground();
      },
      error: (error) => {
        this.notificationService.showError('Failed to load candidates');
        this.loading = false;
        this.cdr.markForCheck();
      }
    });
  }

  private loadAnalysisDataInBackground(): void {
    // Load analysis data for all candidates in parallel (cached for performance)
    const analysisRequests = this.candidates.map(candidate =>
      this.apiService.getCandidateLatestAnalysis(candidate.id).pipe(
        catchError(() => of(null))
      )
    );

    forkJoin(analysisRequests).subscribe({
      next: (analyses) => {
        analyses.forEach((analysis, index) => {
          if (analysis) {
            this.candidates[index].latestAnalysis = analysis;
            
            // Load job description if available
            if (analysis.jid) {
              this.apiService.getJobDescription(analysis.jid).pipe(
                catchError(() => of(null))
              ).subscribe(job => {
                if (job) {
                  this.candidates[index].jobDescription = job;
                  this.cdr.markForCheck();
                }
              });
            }
          }
        });
        this.cdr.markForCheck();
      }
    });
  }

  searchCandidates(): void {
    if (!this.nameFilter.trim()) {
      this.filteredCandidates = [...this.candidates];
      this.cdr.markForCheck();
      return;
    }
    
    this.filteredCandidates = this.candidates.filter(c => 
      c.name.toLowerCase().includes(this.nameFilter.toLowerCase())
    );
    this.cdr.markForCheck();
  }

  clearFilters(): void {
    this.nameFilter = '';
    this.filteredCandidates = [...this.candidates];
    this.cdr.markForCheck();
  }

  viewCandidate(candidate: Candidate): void {
    this.selectedCandidate = candidate;
    this.showModal = true;
    this.cdr.markForCheck();
  }

  closeModal(): void {
    this.showModal = false;
    this.selectedCandidate = null;
    this.cdr.markForCheck();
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

  // TrackBy function for better performance
  trackByCandidate(index: number, candidate: Candidate): number {
    return candidate.id;
  }
}
