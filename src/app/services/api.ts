import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { JobDescription, Candidate, AnalysisResult, Report } from '../models';
import { clearCache } from '../interceptors/cache.interceptor';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  // Using HTTPS - make sure API certificate is trusted
  private readonly API_BASE_URL = 'https://localhost:59639/api';

  constructor(private http: HttpClient) { }

  // Job Description APIs
  getJobDescriptions(): Observable<JobDescription[]> {
    return this.http.get<JobDescription[]>(`${this.API_BASE_URL}/JobDescription`);
  }

  getJobDescription(id: number): Observable<JobDescription> {
    return this.http.get<JobDescription>(`${this.API_BASE_URL}/JobDescription/${id}`);
  }

  createJobDescription(data: { title: string; description: string }): Observable<JobDescription> {
    return this.http.post<JobDescription>(`${this.API_BASE_URL}/JobDescription`, data).pipe(
      tap(() => clearCache('JobDescription'))
    );
  }

  updateJobDescription(id: number, data: { title: string; description: string }): Observable<JobDescription> {
    return this.http.put<JobDescription>(`${this.API_BASE_URL}/JobDescription/${id}`, data).pipe(
      tap(() => clearCache('JobDescription'))
    );
  }

  deleteJobDescription(id: number): Observable<void> {
    return this.http.delete<void>(`${this.API_BASE_URL}/JobDescription/${id}`).pipe(
      tap(() => clearCache('JobDescription'))
    );
  }

  // Candidate APIs
  getCandidates(name?: string): Observable<Candidate[]> {
    const url = name 
      ? `${this.API_BASE_URL}/Candidate?name=${encodeURIComponent(name)}`
      : `${this.API_BASE_URL}/Candidate`;
    return this.http.get<Candidate[]>(url);
  }

  getCandidate(id: number): Observable<Candidate> {
    return this.http.get<Candidate>(`${this.API_BASE_URL}/Candidate/${id}`);
  }

  createCandidate(data: { name: string; email: string; phoneNumber?: string }): Observable<Candidate> {
    return this.http.post<Candidate>(`${this.API_BASE_URL}/Candidate`, data).pipe(
      tap(() => clearCache('Candidate'))
    );
  }

  getCandidateLatestAnalysis(candidateId: number): Observable<AnalysisResult> {
    return this.http.get<AnalysisResult>(`${this.API_BASE_URL}/Candidate/${candidateId}/latest-analysis`);
  }

  // Resume Analysis APIs
  analyzeResume(formData: FormData): Observable<any> {
    return this.http.post<any>(`${this.API_BASE_URL}/ResumeAnalysis/analyse`, formData).pipe(
      tap(() => {
        clearCache('Reports');
        clearCache('Candidate');
      })
    );
  }

  // Reports APIs
  getReports(jobId?: number): Observable<Report[]> {
    const url = jobId 
      ? `${this.API_BASE_URL}/Reports?jobId=${jobId}`
      : `${this.API_BASE_URL}/Reports`;
    return this.http.get<Report[]>(url);
  }

  getJobTitles(): Observable<{ id: number; title: string }[]> {
    return this.http.get<{ id: number; title: string }[]>(`${this.API_BASE_URL}/Reports/job-titles`);
  }

  exportReports(jobId?: number): Observable<any[]> {
    const url = jobId 
      ? `${this.API_BASE_URL}/Reports/export?jobId=${jobId}`
      : `${this.API_BASE_URL}/Reports/export`;
    return this.http.get<any[]>(url);
  }
}
