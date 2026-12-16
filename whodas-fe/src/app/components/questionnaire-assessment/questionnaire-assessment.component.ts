import { CommonModule } from '@angular/common';
import { CeilValuePipe } from '../../pipes/ceil-value.pipe';
import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';

import { ErrorModalService } from '../../services/error-modal.service';
import { Patient, PatientService } from '../../services/patient.service';
import { AssessmentService, Assessment, TypeCompileQuest } from '../../services/assessment.service';
import { AssessmentPdfService } from '../../services/assessment-pdf.service';
import { DocumentService, DocumentTemplateParams } from '../../services/document.service';
import { QuestionnaireRunnerService, QuestionnaireVersion } from '../../services/questionnaire-runner.service';
import { AuthService } from '../../services/auth.service';

type SortDirection = 'asc' | 'desc' | '';

interface SortState {
  column: string;
  direction: SortDirection;
}

@Component({
  selector: 'app-questionnaire-assessment',
  standalone: true,
  imports: [CeilValuePipe, CommonModule, FormsModule, RouterModule],
  templateUrl: './questionnaire-assessment.component.html',
  styleUrls: ['./questionnaire-assessment.component.css']
})
export class QuestionnaireAssessmentComponent implements OnInit {
  patients: Patient[] = [];
  selectedPatient: Patient | null = null;
  showPatientSelector = true;
  isLoading = false;
  
  // Assessments for selected patient
  patientAssessments: Assessment[] = [];
  isLoadingAssessments = false;

  // Search
  searchLastName = '';
  searchFirstName = '';

  // Sorting
  sortState: SortState = { column: '', direction: '' };
  sortableColumns = ['firstName', 'lastName', 'fiscalCode', 'birthDate'];

  // Assessment sorting
  assessmentSortState: SortState = { column: '', direction: '' };
  assessmentSortableColumns = ['status', 'date', 'compileType', 'disability', 'totalScore', 'version'];

  // Pagination
  currentPage = 1;
  pageSize = 10;
  pageSizeOptions = [5, 10, 25, 50];
  totalPages = 1;

  // Tipo compilazione
  typeCompileQuests: TypeCompileQuest[] = [];
  showTypeSelector = false;
  selectedType: TypeCompileQuest | null = null;

  // Two-step type selector
  typeSelectorStep = 1; // 1 = mode selection, 2 = item count selection
  selectedMode: 'interviewer' | 'self' | 'proxy' | null = null;
  selectedItemCount: 12 | 36 | null = null;

  // Template download modal
  showTemplateDownloadModal = false;
  questionnaireVersions: QuestionnaireVersion[] = [];
  selectedVersionForDownload: QuestionnaireVersion | null = null;
  isDownloadingTemplate = false;

  // Delete confirmation modal
  showDeleteConfirmModal = false;
  assessmentToDelete: Assessment | null = null;
  isDeleting = false;

  constructor(
    private patientService: PatientService,
    private assessmentService: AssessmentService,
    private pdfService: AssessmentPdfService,
    private documentService: DocumentService,
    private questionnaireRunnerService: QuestionnaireRunnerService,
    private router: Router,
    private route: ActivatedRoute,
    private errorModalService: ErrorModalService,
    public authService: AuthService
  ) {}

  ngOnInit(): void {
    this.loadTypeCompileQuests();
    this.loadQuestionnaireVersions();

    const patientId = this.route.snapshot.paramMap.get('patientId');
    if (patientId) {
      this.patientService.findById(+patientId).subscribe({
        next: patient => {
          this.selectedPatient = patient;
          this.showPatientSelector = false;
          this.loadPatientAssessments(patient.id!);
        },
        error: () => this.errorModalService.showError(`${this.getPatientLabel()} non trovato`)
      });
    } else {
      this.initializePatientFlow();
    }
  }

  private initializePatientFlow(): void {
    const userType = this.authService.getCurrentUser()?.userType;
    
    if (userType === 'UTENTE_AUTONOMO') {
      // UTENTE_AUTONOMO: auto-create/find patient (1:1), skip patient selector, go to item count
      this.autoCreateOrFindPatientForAutonomo();
    } else if (userType === 'UTENTE_INTERVISTATORE') {
      // UTENTE_INTERVISTATORE: auto-select interviewer mode, go to item count
      this.selectedMode = 'interviewer';
      this.showPatientSelector = false;
      this.showTypeSelector = true;
      this.typeSelectorStep = 2;
      this.selectedItemCount = null;
      this.loadPatients();
    } else if (userType === 'UTENTE_PROXY') {
      // UTENTE_PROXY: auto-select proxy mode (only 36 items)
      this.selectedMode = 'proxy';
      this.selectedItemCount = 36;
      this.showPatientSelector = false;
      this.showTypeSelector = true;
      this.typeSelectorStep = 2;
      this.loadPatients();
    } else {
      // Fallback: show patient selector
      this.loadPatients();
    }
  }

  private autoCreateOrFindPatientForAutonomo(): void {
    const currentUser = this.authService.getCurrentUser();
    if (!currentUser?.username) {
      this.errorModalService.showError('Utente non autenticato');
      return;
    }

    this.isLoading = true;
    this.patientService.findByRegisteredUserUid(currentUser.username).subscribe({
      next: (patients) => {
        if (patients.length > 0) {
          // Patient exists, use it
          this.selectedPatient = patients[0];
          this.showPatientSelector = false;
          this.loadPatientAssessments(this.selectedPatient.id!);
        } else {
          // Create new patient from user info
          this.createPatientFromUser(currentUser);
        }
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
        this.errorModalService.showError('Impossibile caricare i dati del richiedente');
      }
    });
  }

  private createPatientFromUser(user: any): void {
    const patient: Patient = {
      firstName: user.firstName || '',
      lastName: user.lastName || '',
      fiscalCode: user.fiscalCode || null,
      birthDate: user.birthDate || null,
      address: user.address || null,
      phone: user.phone || null,
      email: user.email || null,
      registeredUserUid: user.username
    };

    this.patientService.create(patient).subscribe({
      next: (createdPatient) => {
        this.selectedPatient = createdPatient;
        this.showPatientSelector = false;
        this.loadPatientAssessments(createdPatient.id!);
      },
      error: () => {
        this.errorModalService.showError('Impossibile creare il profilo del richiedente');
      }
    });
  }

  loadQuestionnaireVersions(): void {
    this.questionnaireVersions = this.questionnaireRunnerService.getVersions();
  }

  loadTypeCompileQuests(): void {
    this.assessmentService.getTypeCompileQuests().subscribe({
      next: types => this.typeCompileQuests = types,
      error: () => this.errorModalService.showError('Impossibile caricare i tipi di compilazione')
    });
  }

  loadPatients(): void {
    this.isLoading = true;
    this.patientService.getAll().subscribe({
      next: patients => {
        this.patients = patients;
        this.updatePagination();
        this.isLoading = false;
      },
      error: () => {
        this.errorModalService.showError('Impossibile caricare la lista pazienti');
        this.isLoading = false;
      }
    });
  }

  loadPatientAssessments(patientId: number): void {
    this.isLoadingAssessments = true;
    this.assessmentService.findByPatientId(patientId.toString()).subscribe({
      next: assessments => {
        this.patientAssessments = assessments.sort((a, b) => {
          const dateA = a.updatedAt ? new Date(a.updatedAt).getTime() : 0;
          const dateB = b.updatedAt ? new Date(b.updatedAt).getTime() : 0;
          return dateB - dateA; // Most recent first
        });
        this.isLoadingAssessments = false;
      },
        error: () => {
          this.errorModalService.showError(`Impossibile caricare le valutazioni del ${this.getPatientLabel().toLowerCase()}`);
          this.isLoadingAssessments = false;
        }
    });
  }

  get filteredPatients(): Patient[] {
    let result = this.patients.filter(patient => {
      const matchesLastName = !this.searchLastName ||
        patient.lastName?.toLowerCase().includes(this.searchLastName.toLowerCase());
      const matchesFirstName = !this.searchFirstName ||
        patient.firstName?.toLowerCase().includes(this.searchFirstName.toLowerCase());
      return matchesLastName && matchesFirstName;
    });

    // Apply sorting
    if (this.sortState.column && this.sortState.direction) {
      result = [...result].sort((a, b) => {
        const aVal = this.getSortValue(a, this.sortState.column);
        const bVal = this.getSortValue(b, this.sortState.column);
        
        if (aVal === null && bVal === null) return 0;
        if (aVal === null) return this.sortState.direction === 'asc' ? 1 : -1;
        if (bVal === null) return this.sortState.direction === 'asc' ? -1 : 1;
        
        const comparison = aVal > bVal ? 1 : aVal < bVal ? -1 : 0;
        return this.sortState.direction === 'asc' ? comparison : -comparison;
      });
    }

    return result;
  }

  get paginatedPatients(): Patient[] {
    const filtered = this.filteredPatients;
    this.totalPages = Math.ceil(filtered.length / this.pageSize) || 1;
    if (this.currentPage > this.totalPages) {
      this.currentPage = this.totalPages;
    }
    const start = (this.currentPage - 1) * this.pageSize;
    return filtered.slice(start, start + this.pageSize);
  }

  get totalItems(): number {
    return this.filteredPatients.length;
  }

  updatePagination(): void {
    this.totalPages = Math.ceil(this.filteredPatients.length / this.pageSize) || 1;
    if (this.currentPage > this.totalPages) {
      this.currentPage = this.totalPages;
    }
  }

  private getSortValue(patient: Patient, column: string): any {
    switch (column) {
      case 'firstName': return patient.firstName || '';
      case 'lastName': return patient.lastName || '';
      case 'fiscalCode': return patient.fiscalCode || '';
      case 'birthDate': return patient.birthDate ? new Date(patient.birthDate).getTime() : 0;
      default: return '';
    }
  }

  onSort(column: string): void {
    if (!this.sortableColumns.includes(column)) return;
    
    if (this.sortState.column === column) {
      if (this.sortState.direction === 'asc') {
        this.sortState.direction = 'desc';
      } else if (this.sortState.direction === 'desc') {
        this.sortState.direction = '';
        this.sortState.column = '';
      } else {
        this.sortState.direction = 'asc';
      }
    } else {
      this.sortState.column = column;
      this.sortState.direction = 'asc';
    }
    this.currentPage = 1;
  }

  getSortIcon(column: string): string {
    if (this.sortState.column !== column) return 'fa-sort';
    if (this.sortState.direction === 'asc') return 'fa-sort-up';
    if (this.sortState.direction === 'desc') return 'fa-sort-down';
    return 'fa-sort';
  }

  getSortClass(column: string): string {
    if (this.sortState.column === column && this.sortState.direction) {
      return 'sorted';
    }
    return '';
  }

  // Assessment sorting methods
  get sortedPatientAssessments(): Assessment[] {
    let result = [...this.patientAssessments];
    
    if (this.assessmentSortState.column && this.assessmentSortState.direction) {
      result = result.sort((a, b) => {
        const aVal = this.getAssessmentSortValue(a, this.assessmentSortState.column);
        const bVal = this.getAssessmentSortValue(b, this.assessmentSortState.column);
        
        if (aVal === null && bVal === null) return 0;
        if (aVal === null) return this.assessmentSortState.direction === 'asc' ? 1 : -1;
        if (bVal === null) return this.assessmentSortState.direction === 'asc' ? -1 : 1;
        
        const comparison = aVal > bVal ? 1 : aVal < bVal ? -1 : 0;
        return this.assessmentSortState.direction === 'asc' ? comparison : -comparison;
      });
    }
    
    return result;
  }

  private getAssessmentSortValue(assessment: Assessment, column: string): any {
    switch (column) {
      case 'status': return assessment.status || '';
      case 'date': return assessment.updatedAt ? new Date(assessment.updatedAt).getTime() : (assessment.createdAt ? new Date(assessment.createdAt).getTime() : 0);
      case 'compileType': return this.getAssessmentCompileType(assessment) || '';
      case 'disability': return assessment.overallPercentDisability ?? -1;
      case 'totalScore': return assessment.totalScore ?? -1;
      case 'version': return assessment.version || '';
      default: return '';
    }
  }

  onAssessmentSort(column: string): void {
    if (!this.assessmentSortableColumns.includes(column)) return;
    
    if (this.assessmentSortState.column === column) {
      if (this.assessmentSortState.direction === 'asc') {
        this.assessmentSortState.direction = 'desc';
      } else if (this.assessmentSortState.direction === 'desc') {
        this.assessmentSortState.direction = '';
        this.assessmentSortState.column = '';
      } else {
        this.assessmentSortState.direction = 'asc';
      }
    } else {
      this.assessmentSortState.column = column;
      this.assessmentSortState.direction = 'asc';
    }
  }

  getAssessmentSortIcon(column: string): string {
    if (this.assessmentSortState.column !== column) return 'fa-sort';
    if (this.assessmentSortState.direction === 'asc') return 'fa-sort-up';
    if (this.assessmentSortState.direction === 'desc') return 'fa-sort-down';
    return 'fa-sort';
  }

  getAssessmentSortClass(column: string): string {
    if (this.assessmentSortState.column === column && this.assessmentSortState.direction) {
      return 'sorted';
    }
    return '';
  }

  onPageChange(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
    }
  }

  onPageSizeChange(): void {
    this.currentPage = 1;
    this.updatePagination();
  }

  onSearch(): void {
    this.currentPage = 1;
  }

  clearFilters(): void {
    this.searchLastName = '';
    this.searchFirstName = '';
    this.currentPage = 1;
  }

  get pages(): number[] {
    const pages: number[] = [];
    const maxVisible = 5;
    let start = Math.max(1, this.currentPage - Math.floor(maxVisible / 2));
    let end = start + maxVisible - 1;
    
    if (end > this.totalPages) {
      end = this.totalPages;
      start = Math.max(1, end - maxVisible + 1);
    }
    
    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    return pages;
  }

  Math = Math;

  onPatientSelect(patient: Patient): void {
    this.selectedPatient = patient;
    this.showPatientSelector = false;
    this.loadPatientAssessments(patient.id!);
  }

  onBackToSelection(): void {
    this.showPatientSelector = true;
    this.selectedPatient = null;
    this.patientAssessments = [];
  }

  onStartAssessment(): void {
    if (this.selectedPatient?.id) {
      const userType = this.authService.getCurrentUser()?.userType;
      
      if (userType === 'UTENTE_AUTONOMO') {
        // Utente Autonomo: auto-select self mode, go directly to item count selection
        this.selectedMode = 'self';
        this.showPatientSelector = false;
        this.showTypeSelector = true;
        this.selectedType = null;
        this.typeSelectorStep = 2; // Skip mode selection, go to item count
        this.selectedItemCount = null;
      } else if (userType === 'UTENTE_INTERVISTATORE') {
        // Utente Intervistatore: auto-select interviewer mode, go to item count selection
        this.selectedMode = 'interviewer';
        this.showPatientSelector = false;
        this.showTypeSelector = true;
        this.selectedType = null;
        this.typeSelectorStep = 2; // Skip mode selection, go to item count
        this.selectedItemCount = null;
      } else if (userType === 'UTENTE_PROXY') {
        // Utente Proxy: auto-select proxy mode (only 36 items)
        this.selectedMode = 'proxy';
        this.selectedItemCount = 36;
        this.confirmStartAssessment();
        return;
      } else {
        // Fallback: show full type selector
        this.showPatientSelector = false;
        this.showTypeSelector = true;
        this.selectedType = null;
        this.typeSelectorStep = 1;
        this.selectedMode = null;
        this.selectedItemCount = null;
      }
    }
  }

  selectMode(mode: 'interviewer' | 'self' | 'proxy'): void {
    this.selectedMode = mode;
    if (mode === 'proxy') {
      // Proxy is always 36 items
      this.selectedItemCount = 36;
      this.confirmStartAssessment();
    } else {
      this.typeSelectorStep = 2;
    }
  }

  selectItemCount(count: 12 | 36): void {
    this.selectedItemCount = count;
  }

  goBackToModeSelection(): void {
    this.typeSelectorStep = 1;
    this.selectedItemCount = null;
  }

  confirmStartAssessment(): void {
    if (!this.selectedMode || !this.selectedItemCount) {
      this.errorModalService.showError('Seleziona un tipo di compilazione');
      return;
    }

    // Map mode + itemCount to compileTypeId
    const compileTypeMap: Record<string, Record<number, number>> = {
      self: { 12: 5, 36: 2 },           // 5=12-self, 2=36-self
      interviewer: { 12: 4, 36: 7 },    // 4=12-interviewer, 7=12+24-interviewer
      proxy: { 36: 3 }                  // 3=36-proxy
    };

    const compileTypeId = compileTypeMap[this.selectedMode]?.[this.selectedItemCount];
    if (!compileTypeId) {
      this.errorModalService.showError('Combinazione non valida');
      return;
    }

    if (this.selectedPatient?.id) {
      // Save compileTypeId in sessionStorage for lazy-loaded component
      sessionStorage.setItem('pendingCompileTypeId', compileTypeId.toString());
      this.router.navigate(['/assessment/run', this.selectedPatient.id]);
    }
  }

  cancelTypeSelector(): void {
    this.showTypeSelector = false;
    this.selectedType = null;
    this.typeSelectorStep = 1;
    this.selectedMode = null;
    this.selectedItemCount = null;
    this.showPatientSelector = true;
  }

  onDownloadPdf(assessment: Assessment): void {
    if (!assessment.id) return;
    this.pdfService.downloadPdfBlob(assessment.id).subscribe({
      next: (blob) => {
        const filename = this.generateFilename(assessment);
        this.pdfService.triggerDownload(blob, filename);
      },
      error: (err) => {
        const msg = err?.message || err?.error?.message || 'Errore sconosciuto';
        this.errorModalService.showError('Errore durante il download del PDF: ' + msg);
      }
    });
  }

  onViewPdf(assessment: Assessment): void {
    if (!assessment.id) return;
    this.pdfService.viewPdfBlob(assessment.id).subscribe({
      next: (blob) => {
        this.pdfService.triggerPrint(blob);
      },
      error: (err) => {
        const msg = err?.message || err?.error?.message || 'Errore sconosciuto';
        this.errorModalService.showError('Errore durante l\'apertura del PDF: ' + msg);
      }
    });
  }

  private generateFilename(assessment: Assessment): string {
    const fiscalCode = this.selectedPatient?.fiscalCode || 'NOCF';
    const dateStr = assessment.updatedAt 
      ? new Date(assessment.updatedAt).toISOString().slice(0, 19).replace(/[-:]/g, '').replace('T', '_')
      : new Date().toISOString().slice(0, 19).replace(/[-:]/g, '').replace('T', '_');
    const status = assessment.status?.toLowerCase() || 'unknown';
    return `${fiscalCode}_questionario_${dateStr}_${status}.pdf`;
  }

  getStatusBadgeClass(status: string | undefined): string {
    switch (status?.toLowerCase()) {
      case 'completed': return 'bg-success';
      case 'draft': return 'bg-warning text-dark';
      case 'submitted': return 'bg-info';
      default: return 'bg-secondary';
    }
  }

  getStatusLabel(status: string | undefined): string {
    switch (status?.toLowerCase()) {
      case 'completed': return 'COMPLETATO';
      case 'draft': return 'BOZZA';
      case 'submitted': return 'INVIATO';
      default: return status?.toUpperCase() || 'SCONOSCIUTO';
    }
  }

  isDraft(assessment: Assessment): boolean {
    return assessment.status?.toLowerCase() === 'draft';
  }

  onResumeDraft(assessment: Assessment): void {
    if (!assessment.id || !this.selectedPatient?.id) return;
    
    // Save the assessment ID to resume in sessionStorage
    sessionStorage.setItem('resumeAssessmentId', assessment.id.toString());
    sessionStorage.setItem('pendingCompileTypeId', assessment.compileTypeId?.toString() || '');
    
    this.router.navigate(['/assessment/run', this.selectedPatient.id]);
  }

  onDeleteDraft(assessment: Assessment): void {
    if (!assessment.id) return;
    
    this.assessmentToDelete = assessment;
    this.showDeleteConfirmModal = true;
  }

  confirmDeleteDraft(): void {
    if (!this.assessmentToDelete?.id) return;
    
    this.isDeleting = true;
    this.assessmentService.delete(this.assessmentToDelete.id).subscribe({
      next: () => {
        this.showDeleteConfirmModal = false;
        this.assessmentToDelete = null;
        this.isDeleting = false;
        this.errorModalService.showSuccess('Bozza eliminata con successo');
        if (this.selectedPatient?.id) {
          this.loadPatientAssessments(this.selectedPatient.id);
        }
      },
      error: (err) => {
        this.showDeleteConfirmModal = false;
        this.assessmentToDelete = null;
        this.isDeleting = false;
        const msg = err?.message || err?.error?.message || 'Errore sconosciuto';
        this.errorModalService.showError('Errore durante l\'eliminazione: ' + msg);
      }
    });
  }

  cancelDeleteDraft(): void {
    this.showDeleteConfirmModal = false;
    this.assessmentToDelete = null;
  }

  formatDate(dateStr: string | undefined): string {
    if (!dateStr) return '-';
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return dateStr;
      const pad = (n: number) => String(n).padStart(2, '0');
      return `${pad(d.getDate())}-${pad(d.getMonth() + 1)}-${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
    } catch {
      return dateStr;
    }
  }

  trackByPatientId(index: number, patient: Patient): number {
    return patient.id || index;
  }

  trackByAssessmentId(index: number, assessment: Assessment): number {
    return assessment.id || index;
  }

  // Helper methods for two-step type selector
  getModeLabel(mode: 'interviewer' | 'self' | 'proxy'): string {
    switch (mode) {
      case 'self': return 'Autosomministrato';
      case 'interviewer': return 'Somministrato da un intervistatore';
      case 'proxy': return 'Proxy (Familiare/Caregiver)';
    }
  }

  get12ItemPdfLabel(mode: 'interviewer' | 'self'): string {
    switch (mode) {
      case 'self': return '05 - 12 item autosomministrata.pdf';
      case 'interviewer': return '04 - 12 item intervistatore.pdf';
    }
  }

  get36ItemPdfLabel(mode: 'interviewer' | 'self'): string {
    switch (mode) {
      case 'self': return '02 - 36 item autosomministrata.pdf';
      case 'interviewer': return '07 - 12+24 item intervistatore.pdf';
    }
  }

  // Helper methods for assessment table
  getAssessmentItemCount(assessment: Assessment): string {
    if (!assessment.compileTypeId) return '-';
    // Map compileTypeId to item count
    const itemCountMap: Record<number, number> = {
      1: 36,  // 36-interviewer (old mapping)
      2: 36,  // 36-self
      3: 36,  // 36-proxy
      4: 12,  // 12-interviewer
      5: 12,  // 12-self
      6: 12,  // 12-proxy
      7: 36   // 12+24-interviewer
    };
    const count = itemCountMap[assessment.compileTypeId];
    return count ? `${count} Domande` : '-';
  }

  getAssessmentCompileType(assessment: Assessment): string {
    if (!assessment.compileTypeId) return '-';
    const typeMap: Record<number, string> = {
      1: 'Intervistatore',
      2: 'Autosomministrato',
      3: 'Proxy',
      4: 'Intervistatore',
      5: 'Autosomministrato',
      6: 'Proxy',
      7: 'Intervistatore (12+24)'
    };
    return typeMap[assessment.compileTypeId] || '-';
  }

  getBranchingLabel(assessment: Assessment): string {
    if (assessment.worksOrStudies === true) return 'Sì';
    if (assessment.worksOrStudies === false) return 'No';
    return '-';
  }

  getInterviewerLabel(assessment: Assessment): string {
    if (assessment.mode === 'interviewer') {
      const parts = [];
      if (assessment.interviewerFirstName) parts.push(assessment.interviewerFirstName);
      if (assessment.interviewerLastName) parts.push(assessment.interviewerLastName);
      if (assessment.interviewerQualification) parts.push(assessment.interviewerQualification);
      return parts.length > 0 ? parts.join(' ') : '-';
    }
    if (assessment.mode === 'proxy') {
      const parts = [];
      if (assessment.proxyFirstName) parts.push(assessment.proxyFirstName);
      if (assessment.proxyLastName) parts.push(assessment.proxyLastName);
      if (assessment.proxyRelationship) parts.push(assessment.proxyRelationship);
      return parts.length > 0 ? parts.join(' ') : '-';
    }
    return '-';
  }

  // Template download modal methods
  openTemplateDownloadModal(): void {
    this.selectedVersionForDownload = null;
    this.showTemplateDownloadModal = true;
  }

  closeTemplateDownloadModal(): void {
    this.showTemplateDownloadModal = false;
    this.selectedVersionForDownload = null;
  }

  selectVersionForDownload(version: QuestionnaireVersion): void {
    this.selectedVersionForDownload = version;
  }

  downloadEmptyTemplate(): void {
    if (!this.selectedVersionForDownload || !this.selectedPatient?.id) {
      this.errorModalService.showError('Seleziona un tipo di questionario e un paziente');
      return;
    }

    this.isDownloadingTemplate = true;

    // Map version ID to compileTypeId, compileTypeLabel and templateCode for backend
    const versionToCompileTypeId: Record<string, number> = {
      '36-interviewer': 1,
      '36-self': 2,
      '36-proxy': 3,
      '12-interviewer': 4,
      '12-self': 5,
      '12-proxy': 6,
      '12+24-interviewer': 7,
    };

    const versionToCompileTypeLabel: Record<string, string> = {
      '36-interviewer': 'Somministrato da un intervistatore',
      '36-self': 'Autosomministrato',
      '36-proxy': 'Proxy',
      '12-interviewer': 'Somministrato da un intervistatore',
      '12-self': 'Autosomministrato',
      '12-proxy': 'Proxy',
      '12+24-interviewer': 'Somministrato da un intervistatore',
    };

    const versionToTemplateCode: Record<string, string> = {
      '36-interviewer': 'WHODAS2-36',
      '36-self': 'WHODAS2-36',
      '36-proxy': 'WHODAS2-36',
      '12-interviewer': 'WHODAS2-12',
      '12-self': 'WHODAS2-12',
      '12-proxy': 'WHODAS2-12',
      '12+24-interviewer': 'WHODAS2-12+24',
    };

    const compileTypeId = versionToCompileTypeId[this.selectedVersionForDownload.id];
    const compileTypeLabel = versionToCompileTypeLabel[this.selectedVersionForDownload.id];
    const templateCode = versionToTemplateCode[this.selectedVersionForDownload.id];
    
    const params: DocumentTemplateParams = {
      patientId: this.selectedPatient.id,
      compileTypeId,
      compileTypeLabel,
      templateCode,
      fillAnswers: false,
      disposition: 'attachment'
    };

    this.documentService.downloadTemplate(params).subscribe({
      next: (blob) => {
        const filename = `WHODAS2.0_${this.selectedVersionForDownload!.name.replace(/[^a-zA-Z0-9]/g, '_')}_${this.selectedPatient!.fiscalCode || 'NOCF'}_${new Date().toISOString().slice(0, 10)}.pdf`;
        this.documentService.triggerDownload(blob, filename);
        this.isDownloadingTemplate = false;
        this.closeTemplateDownloadModal();
      },
      error: (err) => {
        this.isDownloadingTemplate = false;
        const msg = err?.message || err?.error?.message || 'Errore sconosciuto';
        this.errorModalService.showError('Errore durante il download del modello: ' + msg);
      }
    });
  }

  get typeSelectorAlertMessage(): string {
    const userType = this.authService.getCurrentUser()?.userType;
    if (userType === 'UTENTE_AUTONOMO') {
      return `L'utenza è di tipo <strong>Utente Autonomo</strong>. Seleziona il numero di domande per la compilazione autosomministrata.`;
    } else if (userType === 'UTENTE_INTERVISTATORE') {
      return `L'utenza è di tipo <strong>Utente Intervistatore</strong>. Seleziona il numero di domande per la somministrazione.`;
    } else if (userType === 'UTENTE_PROXY') {
      return `L'utenza è di tipo <strong>Utente Proxy</strong>. La modalità Proxy prevede solo la versione a 36 domande.`;
    }
    if (this.typeSelectorStep === 1) {
      return `Seleziona la modalità con cui verrà compilato il questionario per <strong>${this.selectedPatient?.firstName} ${this.selectedPatient?.lastName}</strong>.`;
    } else {
      return `Hai scelto <strong>${this.getModeLabel(this.selectedMode!)}</strong>. Seleziona il numero di domande.`;
    }
  }

  getVersionModeLabel(mode: string): string {
    switch (mode) {
      case 'interviewer': return 'Intervistatore';
      case 'self': return 'Autosomministrata';
      case 'proxy': return 'Proxy';
      default: return mode;
    }
  }

  getPatientLabel(): string {
    const userType = this.authService.getCurrentUser()?.userType;
    return (userType === 'UTENTE_PROXY' || userType === 'UTENTE_AUTONOMO') ? 'Richiedente' : 'Paziente';
  }

  getPatientLabelPlural(): string {
    const userType = this.authService.getCurrentUser()?.userType;
    return (userType === 'UTENTE_PROXY' || userType === 'UTENTE_AUTONOMO') ? 'Richiedenti' : 'Pazienti';
  }

  isAutonomo(): boolean {
    return this.authService.getCurrentUser()?.userType === 'UTENTE_AUTONOMO';
  }

  isIntervistatore(): boolean {
    return this.authService.getCurrentUser()?.userType === 'UTENTE_INTERVISTATORE';
  }

  isProxy(): boolean {
    return this.authService.getCurrentUser()?.userType === 'UTENTE_PROXY';
  }
}