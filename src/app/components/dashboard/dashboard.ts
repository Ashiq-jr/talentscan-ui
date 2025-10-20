import { Component, OnInit, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api';
import { NotificationService } from '../../services/notification';
import { JobDescription, Candidate, AnalysisItem } from '../../models';

@Component({
  selector: 'app-dashboard',
  imports: [CommonModule, FormsModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DashboardComponent implements OnInit {
  // Mode management
  batchMode: boolean = false;
  
  // Job descriptions
  jobDescriptions: JobDescription[] = [];
  currentJobId: number | null = null;
  currentJobDescription: string = '';
  
  // Candidates
  candidates: Candidate[] = [];
  currentCandidateId: number | null = null;
  
  // Analysis items
  analysisItems: AnalysisItem[] = [];
  
  // Modals
  showJobModal: boolean = false;
  showCandidateModal: boolean = false;
  showResultModal: boolean = false;
  showBatchPairModal: boolean = false;
  
  // Batch mode fields
  batchCandidateId: number | null = null;
  batchFile: File | null = null;
  batchFileName: string = '';
  
  // Drag and drop
  isDragging: boolean = false;
  
  // Result viewing
  selectedResult: AnalysisItem | null = null;
  
  // Form data
  jobTitle: string = '';
  jobDescription: string = '';
  candidateName: string = '';
  candidateEmail: string = '';
  candidatePhone: string = '';
  
  // Loading states
  loading: boolean = false;
  analyzing: boolean = false;

  constructor(
    private apiService: ApiService,
    private notificationService: NotificationService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadJobDescriptions();
    this.loadCandidates();
  }

  switchToSingleMode(): void {
    this.batchMode = false;
    this.cdr.markForCheck();
  }

  switchToBatchMode(): void {
    this.batchMode = true;
    this.cdr.markForCheck();
  }

  loadJobDescriptions(): void {
    this.apiService.getJobDescriptions().subscribe({
      next: (data) => {
        this.jobDescriptions = data;
        this.cdr.markForCheck();
      },
      error: () => {
        this.notificationService.showError('Failed to load job descriptions');
        this.cdr.markForCheck();
      }
    });
  }

  loadCandidates(): void {
    this.apiService.getCandidates().subscribe({
      next: (data) => {
        this.candidates = data;
        this.cdr.markForCheck();
      },
      error: () => {
        this.notificationService.showError('Failed to load candidates');
        this.cdr.markForCheck();
      }
    });
  }

  openJobModal(): void {
    this.jobTitle = '';
    this.jobDescription = '';
    this.showJobModal = true;
    this.cdr.markForCheck();
  }

  closeJobModal(): void {
    this.showJobModal = false;
    this.cdr.markForCheck();
  }

  openCandidateModal(): void {
    this.candidateName = '';
    this.candidateEmail = '';
    this.candidatePhone = '';
    this.showCandidateModal = true;
    this.cdr.markForCheck();
  }

  closeCandidateModal(): void {
    this.showCandidateModal = false;
    this.cdr.markForCheck();
  }

  saveJobDescription(): void {
    if (!this.jobTitle.trim() || !this.jobDescription.trim()) {
      this.notificationService.showError('Please fill in all required fields');
      return;
    }

    this.apiService.createJobDescription({
      title: this.jobTitle,
      description: this.jobDescription
    }).subscribe({
      next: (job) => {
        this.notificationService.showSuccess('Job description saved successfully');
        this.loadJobDescriptions();
        this.currentJobId = job.id;
        this.currentJobDescription = job.description;
        this.closeJobModal();
        this.cdr.markForCheck();
      },
      error: () => {
        this.notificationService.showError('Failed to save job description');
      }
    });
  }

  saveCandidate(): void {
    if (!this.candidateName.trim() || !this.candidateEmail.trim()) {
      this.notificationService.showError('Please fill in all required fields');
      return;
    }

    this.apiService.createCandidate({
      name: this.candidateName,
      email: this.candidateEmail,
      phoneNumber: this.candidatePhone
    }).subscribe({
      next: (candidate) => {
        this.notificationService.showSuccess('Candidate saved successfully');
        this.loadCandidates();
        this.currentCandidateId = candidate.id;
        this.closeCandidateModal();
        this.cdr.markForCheck();
      },
      error: () => {
        this.notificationService.showError('Failed to save candidate');
      }
    });
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.processFiles(Array.from(input.files));
      input.value = ''; // Reset input
    }
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = false;
    
    const files = event.dataTransfer?.files;
    if (files && files.length > 0) {
      this.processFiles(Array.from(files));
    }
    this.cdr.markForCheck();
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = true;
    this.cdr.markForCheck();
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = false;
    this.cdr.markForCheck();
  }

  private processFiles(files: File[]): void {
    files.forEach(file => {
      if (file.type !== 'application/pdf') {
        this.notificationService.showWarning(`${file.name} is not a PDF file and will be skipped`);
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        this.notificationService.showWarning(`${file.name} exceeds the 10MB size limit`);
        return;
      }
      if (this.analysisItems.some(item => item.fileName === file.name)) {
        this.notificationService.showWarning(`${file.name} is already in the list`);
        return;
      }
      this.addFileToQueue(file);
    });
  }

  addFileToQueue(file: File): void {
    // In single mode, require both job and candidate
    if (!this.batchMode) {
      if (!this.currentJobId) {
        this.notificationService.showWarning('Please select a job description first');
        return;
      }
      if (!this.currentCandidateId) {
        this.notificationService.showWarning('Please select a candidate first');
        return;
      }
    }

    const candidate = this.candidates.find(c => c.id === this.currentCandidateId);
    
    const item: AnalysisItem = {
      id: Date.now(),
      candidateId: this.currentCandidateId || 0,
      candidateName: candidate?.name || 'Unknown',
      candidateEmail: candidate?.email || '',
      file: file,
      fileName: file.name,
      fileSize: file.size,
      status: 'pending',
      mode: this.batchMode ? 'batch' : 'single'
    };
    this.analysisItems.push(item);
    this.notificationService.showSuccess(`${file.name} added to queue`);
    this.cdr.markForCheck();
  }

  analyzeAllResumes(): void {
    if (!this.currentJobId || this.analysisItems.length === 0) {
      this.notificationService.showWarning('Please select a job description and upload resumes');
      return;
    }

    // Ensure job description is set from the selected job
    const selectedJob = this.jobDescriptions.find(j => j.id === this.currentJobId);
    this.currentJobDescription = selectedJob?.description || '';

    if (!this.currentJobDescription) {
      this.notificationService.showError('Job description not found');
      return;
    }

    this.analyzing = true;
    this.cdr.markForCheck();
    this.analysisItems.forEach(item => {
      this.analyzeResume(item);
    });
  }

  analyzeResume(item: AnalysisItem): void {
    if (!this.currentJobId) {
      this.notificationService.showError('Job ID is missing. Please select a job description.');
      return;
    }

    item.status = 'analyzing';
    this.cdr.markForCheck();
    
    const formData = new FormData();
    formData.append('Resume', item.file);
    formData.append('JobDescription', this.currentJobDescription);
    formData.append('JId', this.currentJobId.toString());
    formData.append('CandidateId', item.candidateId.toString());

    this.apiService.analyzeResume(formData).subscribe({
      next: (result) => {
        item.status = 'completed';
        // Handle both PascalCase and camelCase from API
        item.matchScore = result.matchScore || result.MatchScore;
        // Normalize the result to PascalCase for consistency
        item.result = {
          MatchScore: result.matchScore || result.MatchScore,
          MatchedSkills: result.matchedSkills || result.MatchedSkills || [],
          MissingSkills: result.missingSkills || result.MissingSkills || [],
          Recommendation: result.recommendation || result.Recommendation || '',
          Analysis: result.analysis || result.Analysis || ''
        };
        this.notificationService.showSuccess(`Analysis completed for ${item.fileName}`);
        
        // Sort by match score (highest first)
        this.sortAnalysisItems();
        
        // Check if all analyses are complete
        this.checkAnalysisCompletion();
        
        this.cdr.markForCheck();
      },
      error: (error) => {
        item.status = 'error';
        const errorMsg = error.error?.message || error.message || 'Unknown error';
        this.notificationService.showError(`Analysis failed: ${errorMsg}`);
        
        // Check if all analyses are complete
        this.checkAnalysisCompletion();
        
        this.cdr.markForCheck();
      }
    });
  }

  private sortAnalysisItems(): void {
    this.analysisItems.sort((a, b) => {
      // Completed items with scores first
      if (a.status === 'completed' && b.status === 'completed') {
        return (b.matchScore || 0) - (a.matchScore || 0);
      }
      // Completed items before non-completed
      if (a.status === 'completed') return -1;
      if (b.status === 'completed') return 1;
      // Analyzing before pending
      if (a.status === 'analyzing' && b.status !== 'analyzing') return -1;
      if (b.status === 'analyzing' && a.status !== 'analyzing') return 1;
      // Keep original order for same status
      return 0;
    });
  }

  private checkAnalysisCompletion(): void {
    const total = this.analysisItems.length;
    const completed = this.analysisItems.filter(item => 
      item.status === 'completed' || item.status === 'error'
    ).length;
    
    if (completed === total && total > 0) {
      this.analyzing = false;
      const successCount = this.analysisItems.filter(item => item.status === 'completed').length;
      this.notificationService.showSuccess(`Analysis complete! ${successCount}/${total} successful`);
    }
  }

  getBatchStatusMessage(): string {
    const total = this.analysisItems.length;
    if (total === 0) {
      return 'Add candidates to begin batch analysis';
    }
    
    const completed = this.analysisItems.filter(item => item.status === 'completed').length;
    const analyzing = this.analysisItems.filter(item => item.status === 'analyzing').length;
    const errors = this.analysisItems.filter(item => item.status === 'error').length;
    
    if (analyzing > 0) {
      return `Analyzing: ${completed}/${total} completed`;
    }
    
    if (completed + errors === total) {
      return `Analysis complete: ${completed} successful, ${errors} failed`;
    }
    
    return `Ready to analyze ${total} candidate(s)`;
  }

  clearAllItems(): void {
    this.analysisItems = [];
    this.cdr.markForCheck();
  }

  removeItem(item: AnalysisItem): void {
    const index = this.analysisItems.indexOf(item);
    if (index > -1) {
      this.analysisItems.splice(index, 1);
      this.cdr.markForCheck();
    }
  }

  onJobChange(): void {
    const selectedJob = this.jobDescriptions.find(j => j.id === this.currentJobId);
    this.currentJobDescription = selectedJob?.description || '';
    this.cdr.markForCheck();
  }

  // Batch mode methods
  openBatchPairModal(): void {
    if (!this.currentJobId) {
      this.notificationService.showError('Please select a job description first');
      return;
    }
    this.batchCandidateId = null;
    this.batchFile = null;
    this.batchFileName = '';
    this.showBatchPairModal = true;
    this.cdr.markForCheck();
  }

  closeBatchPairModal(): void {
    this.showBatchPairModal = false;
    this.batchCandidateId = null;
    this.batchFile = null;
    this.batchFileName = '';
    this.cdr.markForCheck();
  }

  onBatchFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    
    if (!file) return;
    
    if (file.type !== 'application/pdf') {
      this.notificationService.showError('Please select a PDF file');
      input.value = '';
      return;
    }
    
    if (file.size > 10 * 1024 * 1024) {
      this.notificationService.showError('File size exceeds 10MB limit');
      input.value = '';
      return;
    }
    
    this.batchFile = file;
    this.batchFileName = file.name;
    this.cdr.markForCheck();
  }

  clearBatchFile(): void {
    this.batchFile = null;
    this.batchFileName = '';
    this.cdr.markForCheck();
  }

  addBatchPair(): void {
    if (!this.batchCandidateId || !this.batchFile) {
      this.notificationService.showError('Please select both candidate and resume');
      return;
    }

    // Check for duplicate
    if (this.analysisItems.some(item => item.mode === 'batch' && item.candidateId === this.batchCandidateId)) {
      this.notificationService.showWarning('This candidate is already in the batch');
      return;
    }

    const candidate = this.candidates.find(c => c.id === this.batchCandidateId);
    if (!candidate) return;

    const item: AnalysisItem = {
      id: Date.now(),
      candidateId: candidate.id,
      candidateName: candidate.name,
      candidateEmail: candidate.email,
      file: this.batchFile,
      fileName: this.batchFile.name,
      fileSize: this.batchFile.size,
      status: 'pending',
      mode: 'batch'
    };

    this.analysisItems.push(item);
    this.notificationService.showSuccess(`Added ${candidate.name} to batch`);
    this.closeBatchPairModal();
  }

  viewResult(item: AnalysisItem): void {
    this.selectedResult = item;
    this.showResultModal = true;
    this.cdr.markForCheck();
  }

  closeResultModal(): void {
    this.showResultModal = false;
    this.selectedResult = null;
    this.cdr.markForCheck();
  }

  // TrackBy functions for better performance
  trackByJob(index: number, job: JobDescription): number {
    return job.id;
  }

  trackByCandidate(index: number, candidate: Candidate): number {
    return candidate.id;
  }

  trackByAnalysisItem(index: number, item: AnalysisItem): number {
    return item.id;
  }
}
