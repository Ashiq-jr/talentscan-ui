import { Component, OnInit, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api';
import { NotificationService } from '../../services/notification';
import { Report, AnalysisData } from '../../models';

@Component({
  selector: 'app-reports',
  imports: [CommonModule, FormsModule],
  templateUrl: './reports.html',
  styleUrl: './reports.css',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ReportsComponent implements OnInit {
  reports: Report[] = [];
  filteredReports: Report[] = [];
  jobTitles: { id: number; title: string }[] = [];
  selectedJobId: number | null = null;
  loading: boolean = false;
  
  // Modal
  showReportModal: boolean = false;
  selectedReport: Report | null = null;

  constructor(
    private apiService: ApiService,
    private notificationService: NotificationService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadJobTitles();
    this.loadReports();
  }

  loadJobTitles(): void {
    this.apiService.getJobTitles().subscribe({
      next: (data) => {
        this.jobTitles = data;
        this.cdr.markForCheck();
      },
      error: () => {
        this.notificationService.showError('Failed to load job titles');
        this.cdr.markForCheck();
      }
    });
  }

  loadReports(jobId?: number): void {
    this.loading = true;
    this.cdr.markForCheck();
    this.apiService.getReports(jobId).subscribe({
      next: (data) => {
        this.reports = data;
        this.filteredReports = data;
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.notificationService.showError('Failed to load reports');
        this.loading = false;
        this.cdr.markForCheck();
      }
    });
  }

  applyFilter(): void {
    if (this.selectedJobId) {
      this.loadReports(this.selectedJobId);
    } else {
      this.loadReports();
    }
  }

  clearFilter(): void {
    this.selectedJobId = null;
    this.loadReports();
  }

  viewReportDetails(report: Report): void {
    this.selectedReport = report;
    this.showReportModal = true;
    this.cdr.markForCheck();
  }

  closeReportModal(): void {
    this.showReportModal = false;
    this.selectedReport = null;
    this.cdr.markForCheck();
  }

  exportToExcel(): void {
    this.notificationService.showInfo('Preparing Excel export...');
    
    this.apiService.exportReports(this.selectedJobId || undefined).subscribe({
      next: (data) => {
        if (data.length === 0) {
          this.notificationService.showWarning('No data to export');
          return;
        }
        
        const csvContent = this.convertToCSV(data);
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        
        link.setAttribute('href', url);
        const fileName = this.selectedJobId
          ? `analysis_reports_filtered_${new Date().toISOString().split('T')[0]}.csv`
          : `analysis_reports_${new Date().toISOString().split('T')[0]}.csv`;
        link.setAttribute('download', fileName);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        this.notificationService.showSuccess('Excel file downloaded successfully');
      },
      error: () => {
        this.notificationService.showError('Failed to export data');
      }
    });
  }

  convertToCSV(data: any[]): string {
    if (data.length === 0) return '';
    
    const headers = Object.keys(data[0]);
    const csvHeaders = headers.join(',');
    
    const csvRows = data.map(row => {
      return headers.map(header => {
        const value = row[header] || '';
        const escapedValue = value.toString().replace(/"/g, '""');
        return escapedValue.includes(',') ? `"${escapedValue}"` : escapedValue;
      }).join(',');
    });
    
    return [csvHeaders, ...csvRows].join('\n');
  }

  parseAnalysisResult(resultJson: string): AnalysisData | null {
    try {
      return JSON.parse(resultJson);
    } catch {
      return null;
    }
  }

  getMatchScoreBadgeClass(score: number): string {
    if (score >= 80) return 'badge-success';
    if (score >= 60) return 'badge-warning';
    return 'badge-danger';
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
  trackByReport(index: number, report: Report): number {
    return report.id;
  }
}
