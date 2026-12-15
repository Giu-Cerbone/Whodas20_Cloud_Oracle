import { CommonModule } from '@angular/common';
import { CeilValuePipe } from '../../pipes/ceil-value.pipe';
import { Component, OnInit } from '@angular/core';
import { RouterModule } from '@angular/router';

import { AssessmentService, AssessmentResult } from '../../services/assessment.service';
import { WhodasReportService, WhodasReport } from '../../services/whodas-report.service';
import { PatientService, Patient } from '../../services/patient.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CeilValuePipe, CommonModule, RouterModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {
  totalPatients = 0;
  totalAssessments = 0;
  totalReports = 0;
  recentPatients: Patient[] = [];
  recentAssessments: AssessmentResult[] = [];
  recentReports: WhodasReport[] = [];

  constructor(
    private patientService: PatientService,
    private assessmentService: AssessmentService,
    private reportService: WhodasReportService,
    public authService: AuthService
  ) {}

  ngOnInit(): void {
    this.loadDashboardData();
  }

  private loadDashboardData(): void {
    const currentUser = this.authService.getCurrentUser();
    const isAutonomo = currentUser?.userType === 'UTENTE_AUTONOMO';
    const username = currentUser?.username;

    // Patients - backend filters for UTENTE_AUTONOMO via X-Username header
    this.patientService.getAll().subscribe(patients => {
      let filtered = patients;
      // Fallback client-side filtering for UTENTE_AUTONOMO
      if (isAutonomo && username) {
        filtered = patients.filter(p => p.registeredUserUid === username);
      }
      this.totalPatients = filtered.length;
      this.recentPatients = filtered.slice(-5);
    });

    // Assessments - backend filters for UTENTE_AUTONOMO via X-Username header
    this.assessmentService.getAll().subscribe(assessments => {
      let filtered = assessments;
      // Fallback client-side filtering for UTENTE_AUTONOMO
      if (isAutonomo && username) {
        filtered = assessments.filter(a => a.registeredUserUid === username);
      }
      this.totalAssessments = filtered.length;
      // Get recent assessments for this user
      const userAssessments = filtered
        .sort((a, b) => new Date(b.updatedAt || 0).getTime() - new Date(a.updatedAt || 0).getTime())
        .slice(0, 5);
      this.recentAssessments = userAssessments;
    });

    // Reports - backend filters for UTENTE_AUTONOMO via X-Username header
    this.reportService.getAll().subscribe(reports => {
      let filtered = reports;
      // Fallback client-side filtering for UTENTE_AUTONOMO
      if (isAutonomo && username) {
        filtered = reports.filter(r => r.registeredUserUid === username);
      }
      this.totalReports = filtered.length;
      this.recentReports = filtered
        .sort((a, b) => new Date(b.administrationDate || 0).getTime() - new Date(a.administrationDate || 0).getTime())
        .slice(0, 5);
    });
  }

  getPatientLabel(): string {
    return this.authService.getCurrentUser()?.userType === 'UTENTE_PROXY' ? 'Richiedente' : 'Paziente';
  }

  getPatientLabelPlural(): string {
    return this.authService.getCurrentUser()?.userType === 'UTENTE_PROXY' ? 'Richiedenti' : 'Pazienti';
  }
}
