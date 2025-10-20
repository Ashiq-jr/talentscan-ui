import { Component, OnInit, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api';
import { NotificationService } from '../../services/notification';
import { JobDescription } from '../../models';

@Component({
  selector: 'app-job-descriptions',
  imports: [CommonModule, FormsModule],
  templateUrl: './job-descriptions.html',
  styleUrl: './job-descriptions.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class JobDescriptionsComponent implements OnInit {
  jobDescriptions: JobDescription[] = [];
  loading: boolean = false;
  
  // Form fields
  jobTitle: string = '';
  jobDescription: string = '';
  currentEditingId: number | null = null;
  
  // Modals
  showViewModal: boolean = false;
  showDeleteModal: boolean = false;
  selectedJob: JobDescription | null = null;
  jobToDelete: JobDescription | null = null;

  constructor(
    private apiService: ApiService,
    private notificationService: NotificationService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadJobDescriptions();
  }

  loadJobDescriptions(): void {
    this.loading = true;
    this.cdr.markForCheck();
    this.apiService.getJobDescriptions().subscribe({
      next: (data) => {
        this.jobDescriptions = data;
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.notificationService.showError('Failed to load job descriptions');
        this.loading = false;
        this.cdr.markForCheck();
      }
    });
  }

  saveJobDescription(): void {
    if (!this.jobTitle.trim() || !this.jobDescription.trim()) {
      this.notificationService.showError('Please fill in all required fields');
      return;
    }

    const jobData = {
      title: this.jobTitle,
      description: this.jobDescription
    };

    if (this.currentEditingId) {
      this.apiService.updateJobDescription(this.currentEditingId, jobData).subscribe({
        next: () => {
          this.notificationService.showSuccess('Job description updated successfully');
          this.loadJobDescriptions();
          this.clearForm();
          this.cdr.markForCheck();
        },
        error: () => {
          this.notificationService.showError('Failed to update job description');
          this.cdr.markForCheck();
        }
      });
    } else {
      this.apiService.createJobDescription(jobData).subscribe({
        next: () => {
          this.notificationService.showSuccess('Job description created successfully');
          this.loadJobDescriptions();
          this.clearForm();
          this.cdr.markForCheck();
        },
        error: () => {
          this.notificationService.showError('Failed to create job description');
          this.cdr.markForCheck();
        }
      });
    }
  }

  editJobDescription(job: JobDescription): void {
    this.currentEditingId = job.id;
    this.jobTitle = job.title;
    this.jobDescription = job.description;
    this.cdr.markForCheck();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  viewJobDescription(job: JobDescription): void {
    this.selectedJob = job;
    this.showViewModal = true;
    this.cdr.markForCheck();
  }

  confirmDelete(job: JobDescription): void {
    this.jobToDelete = job;
    this.showDeleteModal = true;
    this.cdr.markForCheck();
  }

  deleteJobDescription(): void {
    if (this.jobToDelete) {
      this.apiService.deleteJobDescription(this.jobToDelete.id).subscribe({
        next: () => {
          this.notificationService.showSuccess('Job description deleted successfully');
          this.loadJobDescriptions();
          this.closeDeleteModal();
          this.cdr.markForCheck();
        },
        error: () => {
          this.notificationService.showError('Failed to delete job description');
          this.cdr.markForCheck();
        }
      });
    }
  }

  clearForm(): void {
    this.jobTitle = '';
    this.jobDescription = '';
    this.currentEditingId = null;
    this.cdr.markForCheck();
  }

  cancelEdit(): void {
    this.clearForm();
  }

  closeViewModal(): void {
    this.showViewModal = false;
    this.selectedJob = null;
    this.cdr.markForCheck();
  }

  closeDeleteModal(): void {
    this.showDeleteModal = false;
    this.jobToDelete = null;
    this.cdr.markForCheck();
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

  truncateText(text: string, maxLength: number): string {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  }

  formatDescription(description: string): string {
    return description.replace(/\n/g, '<br>');
  }

  // TrackBy function for better performance
  trackByJob(index: number, job: JobDescription): number {
    return job.id;
  }
}
