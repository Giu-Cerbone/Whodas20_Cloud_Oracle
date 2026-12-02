import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Observable } from 'rxjs';

import { CeilValuePipe } from '../../pipes/ceil-value.pipe';
import { WhodasReport, WhodasReportService } from '../../services/whodas-report.service';
import { ErrorModalService } from '../../services/error-modal.service';
import { AlertModalService } from '../../services/alert-modal.service';
import { PatientService } from '../../services/patient.service';
import { Assessment, AssessmentService } from '../../services/assessment.service';
import { AuthService } from '../../services/auth.service';

type SortDirection = 'asc' | 'desc' | '';

@Component({
  selector: 'app-whodas-report-management',
  standalone: true,
  imports: [CeilValuePipe, CommonModule, FormsModule],
  templateUrl: './whodas-report-management.component.html',
  styleUrls: ['./whodas-report-management.component.css']
})
export class WhodasReportManagementComponent implements OnInit {
  reports: WhodasReport[] = [];
  isLoading = false;

  filters = {
    reportNumber: '',
    patientName: '',
    fiscalCode: '',
    assessmentId: '',
    administrationDateFrom: '',
    administrationDateTo: ''
  };

  sortState: { column: string; direction: SortDirection } = { column: '', direction: '' };
  private fiscalCodes = new Map<string, string>();

  selected: WhodasReport | null = null;

  readonly pageSize = 10;
  currentPage = 1;

  formVisible = false;
  editingId: number | null = null;
  form: WhodasReport = {};
  submitted = false;
  isSaving = false;

  // Ricerca paziente nel modal
  patientSearchFirstName = '';
  patientSearchLastName = '';
  patientSearchFiscalCode = '';
  patientSearchResults: any[] = [];
  patientResultPage = 1;
  readonly patientPageSize = 5;
  get paginatedPatientResults(): any[] {
    const start = (this.patientResultPage - 1) * this.patientPageSize;
    return this.patientSearchResults.slice(start, start + this.patientPageSize);
  }
  get totalPatientResultPages(): number {
    return Math.max(1, Math.ceil(this.patientSearchResults.length / this.patientPageSize));
  }
  patientPrevPage(): void { if (this.patientResultPage > 1) this.patientResultPage--; }
  patientNextPage(): void { if (this.patientResultPage < this.totalPatientResultPages) this.patientResultPage++; }
  isSearchingPatients = false;

  constructor(
    private reportService: WhodasReportService,
    private errorModalService: ErrorModalService,
    private alertModalService: AlertModalService,
    private patientService: PatientService,
    private assessmentService: AssessmentService,
    public authService: AuthService
  ) {}

  ngOnInit(): void {
    this.patientService.getAll().subscribe({
      next: patients => patients.forEach(p => {
        if (p.id != null && p.fiscalCode) {
          this.fiscalCodes.set(String(p.id), p.fiscalCode);
        }
      }),
      error: () => {}
    });
    this.loadAll();
  }

  fiscalCodeOf(r: WhodasReport): string {
    return this.fiscalCodes.get((r.patientId ?? '').trim()) ?? '';
  }

  get hasActiveFilters(): boolean {
    return Object.values(this.filters).some(v => `${v}`.trim() !== '');
  }

  get filteredReports(): WhodasReport[] {
    const f = this.filters;
    const contains = (value: string | undefined, term: string) =>
      !term.trim() || (value ?? '').toLowerCase().includes(term.trim().toLowerCase());

    let list = this.reports.filter(r => {
      if (!contains(r.reportNumber, f.reportNumber)) return false;
      if (!contains(r.patientName, f.patientName)) return false;
      if (!contains(this.fiscalCodeOf(r), f.fiscalCode)) return false;
      if (!contains(r.assessmentId != null ? String(r.assessmentId) : '', f.assessmentId)) return false;
      const admDate = (r.administrationDate ?? '').substring(0, 10);
      if (f.administrationDateFrom && (!admDate || admDate < f.administrationDateFrom)) return false;
      if (f.administrationDateTo && (!admDate || admDate > f.administrationDateTo)) return false;
      return true;
    });

    const { column, direction } = this.sortState;
    if (column && direction) {
      const factor = direction === 'asc' ? 1 : -1;
      list = [...list].sort((a, b) => {
        const va = this.sortValue(a, column);
        const vb = this.sortValue(b, column);
        if (va === vb) return 0;
        if (va === '') return 1;
        if (vb === '') return -1;
        if (typeof va === 'number' && typeof vb === 'number') return (va - vb) * factor;
        return String(va).localeCompare(String(vb), 'it', { sensitivity: 'base' }) * factor;
      });
    }
    return list;
  }

  private sortValue(r: WhodasReport, column: string): string | number {
    switch (column) {
      case 'reportNumber': return r.reportNumber ?? '';
      case 'patientName': return r.patientName ?? '';
      case 'fiscalCode': return this.fiscalCodeOf(r);
      case 'assessmentId': return r.assessmentId ?? '';
      case 'administrationDate': return r.administrationDate ?? '';
      case 'overallPercentDisability': return r.overallPercentDisability ?? '';
      default: return '';
    }
  }

  onSort(column: string): void {
    if (this.sortState.column === column) {
      if (this.sortState.direction === 'asc') {
        this.sortState.direction = 'desc';
      } else {
        this.sortState = { column: '', direction: '' };
      }
    } else {
      this.sortState = { column, direction: 'asc' };
    }
    this.currentPage = 1;
  }

  getSortIcon(column: string): string {
    if (this.sortState.column !== column) return 'fa-sort';
    return this.sortState.direction === 'asc' ? 'fa-sort-up' : 'fa-sort-down';
  }

  get totalItems(): number {
    return this.filteredReports.length;
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.totalItems / this.pageSize));
  }

  get paginatedReports(): WhodasReport[] {
    const page = Math.min(this.currentPage, this.totalPages);
    const start = (page - 1) * this.pageSize;
    return this.filteredReports.slice(start, start + this.pageSize);
  }

  get pages(): number[] {
    const total = this.totalPages;
    const start = Math.max(1, Math.min(this.currentPage - 2, total - 4));
    const end = Math.min(total, start + 4);
    return Array.from({ length: end - start + 1 }, (_, i) => start + i);
  }

  get firstItemIndex(): number {
    return this.totalItems === 0 ? 0 : (this.currentPage - 1) * this.pageSize + 1;
  }

  get lastItemIndex(): number {
    return Math.min(this.currentPage * this.pageSize, this.totalItems);
  }

  onPageChange(page: number): void {
    this.currentPage = Math.min(Math.max(1, page), this.totalPages);
  }

  onFilterChange(): void {
    this.currentPage = 1;
  }

  clearFilters(): void {
    this.filters = {
      reportNumber: '',
      patientName: '',
      fiscalCode: '',
      assessmentId: '',
      administrationDateFrom: '',
      administrationDateTo: ''
    };
    this.currentPage = 1;
  }

  loadAll(): void {
    this.load(this.reportService.getAll(), 'Impossibile caricare i report WHODAS');
  }

  private load(request: Observable<WhodasReport[]>, errorMessage: string): void {
    this.isLoading = true;
    request.subscribe({
      next: result => {
        this.reports = result ?? [];
        this.isLoading = false;
        this.currentPage = Math.min(this.currentPage, this.totalPages);
      },
      error: () => {
        this.reports = [];
        this.isLoading = false;
        this.errorModalService.showError(errorMessage);
      }
    });
  }

  onView(report: WhodasReport): void {
    if (report.id == null) {
      this.selected = report;
      return;
    }
    this.reportService.findById(report.id).subscribe({
      next: detail => this.selected = detail,
      error: () => this.errorModalService.showError('Impossibile caricare il dettaglio del report')
    });
  }

  closeDetail(): void {
    this.selected = null;
  }

  onNew(): void {
    this.selected = null;
    this.editingId = null;
    this.form = { administrationDate: new Date().toISOString().substring(0, 10) };
    this.submitted = false;
    this.formVisible = true;
    this.reportService.getNextReportNumber().subscribe({
      next: nextNum => this.form.reportNumber = nextNum,
      error: () => {}
    });
  }

  onAssessmentBlur(): void {
    const value = this.form.assessmentId;
    if (value) {
      const assessmentIdNum = Number(value);
      if (!isNaN(assessmentIdNum)) {
        this.assessmentService.findById(assessmentIdNum).subscribe({
          next: (assessment: Assessment) => {
            this.form.patientId = assessment.patientId;
            this.form.overallPercentDisability = assessment.overallPercentDisability !== undefined
              ? Math.floor(assessment.overallPercentDisability * 100) / 100
              : undefined;
            this.form.overallComplexScore = assessment.overallComplexScore;
            this.form.administrationDate = assessment.createdAt?.substring(0, 10) || new Date().toISOString().substring(0, 10);
            // Fetch patient name separately
            if (assessment.patientId) {
              const patientIdNum = Number(assessment.patientId);
              if (!isNaN(patientIdNum)) {
                this.patientService.findById(patientIdNum).subscribe({
                  next: (patient) => this.form.patientName = `${patient.firstName || ''} ${patient.lastName || ''}`.trim(),
                  error: () => {}
                });
              }
            }
          },
          error: () => this.alertModalService.showWarning('Valutazione non trovata')
        });
      } else {
        this.alertModalService.showWarning('Valutazione non trovata');
      }
    } else {
      this.form.patientId = '';
      this.form.patientName = '';
      this.form.overallPercentDisability = undefined;
      this.form.overallComplexScore = undefined;
    }
  }

  onPatientIdBlur(): void {
    if (this.form.patientId) {
      const patientIdNum = Number(this.form.patientId);
      if (!isNaN(patientIdNum)) {
        this.patientService.findById(patientIdNum).subscribe({
          next: (patient) => this.form.patientName = `${patient.firstName || ''} ${patient.lastName || ''}`.trim(),
          error: () => this.alertModalService.showWarning(`${this.getPatientLabel()} non trovato`)
        });
      } else {
        this.alertModalService.showWarning(`${this.getPatientLabel()} non trovato`);
      }
    } else {
      this.form.patientName = '';
    }
  }

  onEdit(report: WhodasReport): void {
    this.selected = null;
    this.editingId = report.id ?? null;
    this.form = {
      ...report,
      administrationDate: (report.administrationDate ?? '').substring(0, 10)
    };
    this.submitted = false;
    this.formVisible = true;
  }

  searchPatients(): void {
    this.isSearchingPatients = true;
    this.patientService.getAll().subscribe({
      next: (patients) => {
        const fn = this.patientSearchFirstName.trim().toLowerCase();
        const ln = this.patientSearchLastName.trim().toLowerCase();
        const fc = this.patientSearchFiscalCode.trim().toLowerCase();
        this.patientResultPage = 1;
        this.patientSearchResults = (patients ?? []).filter(p =>
          (!fn || (p.firstName || '').toLowerCase().includes(fn)) &&
          (!ln || (p.lastName || '').toLowerCase().includes(ln)) &&
          (!fc || (p.fiscalCode || '').toLowerCase().includes(fc))
        );
        this.isSearchingPatients = false;
      },
      error: () => { this.patientSearchResults = []; this.isSearchingPatients = false; }
    });
  }

  selectPatient(patient: any): void {
    this.form.patientId = String(patient.id);
    this.form.patientName = `${patient.firstName || ''} ${patient.lastName || ''}`.trim();
    // carica valutazioni del paziente e prende l'ultima
    this.assessmentService.findByPatientId(String(patient.id)).subscribe({
      next: (assessments) => {
        if (assessments && assessments.length) {
          const last = assessments[assessments.length - 1];
          if (last.id != null) {
            this.form.assessmentId = last.id;
            this.onAssessmentBlur();
          }
        }
      },
      error: () => {}
    });
  }

  cancelForm(): void {
    this.formVisible = false;
    this.editingId = null;
    this.form = {};
    this.submitted = false;
  }

  private isFormValid(): boolean {
    return !!this.form.assessmentId;
  }

  onlyNumbers(event: KeyboardEvent): void {
    const allowedKeys = ['Backspace', 'Tab', 'ArrowLeft', 'ArrowRight', 'Delete', 'Home', 'End'];
    if (allowedKeys.includes(event.key)) {
      return;
    }
    if (!/^\d$/.test(event.key)) {
      event.preventDefault();
    }
  }

  onSave(): void {
    this.submitted = true;
    if (!this.isFormValid()) {
      return;
    }
    const payload: WhodasReport = {
      ...this.form,
      overallPercentDisability: this.form.overallPercentDisability != null
        ? Math.ceil(Number(this.form.overallPercentDisability))
        : undefined
    };
    if (this.form.administrationDate) {
      payload.administrationDate = this.form.administrationDate;
    }
    this.isSaving = true;
    const request = this.editingId != null
      ? this.reportService.update(this.editingId, payload)
      : this.reportService.create(payload);
    request.subscribe({
      next: () => {
        this.isSaving = false;
        this.cancelForm();
        this.loadAll();
      },
      error: () => {
        this.isSaving = false;
        this.errorModalService.showError('Impossibile salvare il report WHODAS');
      }
    });
  }

  onDelete(report: WhodasReport): void {
    if (report.id == null) {
      return;
    }
    if (!confirm(`Eliminare il report ${report.reportNumber ?? report.id}?`)) {
      return;
    }
    this.reportService.delete(report.id).subscribe({
      next: () => this.loadAll(),
      error: () => this.errorModalService.showError('Impossibile eliminare il report')
    });
  }

  trackById(_index: number, r: WhodasReport): number | string | undefined {
    return r.id ?? r.reportNumber;
  }

  getPatientLabel(): string {
    return this.authService.getCurrentUser()?.userType === 'UTENTE_PROXY' ? 'Richiedente' : 'Paziente';
  }

  getPatientLabelPlural(): string {
    return this.authService.getCurrentUser()?.userType === 'UTENTE_PROXY' ? 'Richiedenti' : 'Pazienti';
  }
}