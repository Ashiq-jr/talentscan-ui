import { Routes } from '@angular/router';
import { DashboardComponent } from './components/dashboard/dashboard';
import { CandidatesComponent } from './components/candidates/candidates';
import { JobDescriptionsComponent } from './components/job-descriptions/job-descriptions';
import { ReportsComponent } from './components/reports/reports';

export const routes: Routes = [
  { path: '', redirectTo: '/dashboard', pathMatch: 'full' },
  { path: 'dashboard', component: DashboardComponent },
  { path: 'candidates', component: CandidatesComponent },
  { path: 'job-descriptions', component: JobDescriptionsComponent },
  { path: 'reports', component: ReportsComponent },
  { path: '**', redirectTo: '/dashboard' }
];
