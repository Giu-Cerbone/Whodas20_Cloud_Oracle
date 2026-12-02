import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, NavigationEnd, Router, RouterModule } from '@angular/router';
import { Subscription } from 'rxjs';
import { filter } from 'rxjs/operators';

import { ErrorModalService } from '../../services/error-modal.service';
import { Patient, PatientService } from '../../services/patient.service';
import { AssessmentService, Assessment } from '../../services/assessment.service';
import { QuestionnaireRunnerService, QuestionnaireItem, QuestionnaireDomain, QuestionnaireState, DomainScore, QuestionnaireVersion } from '../../services/questionnaire-runner.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-questionnaire-runner',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './questionnaire-runner.component.html',
  styleUrls: ['./questionnaire-runner.component.css']
})
export class QuestionnaireRunnerComponent implements OnInit, OnDestroy {
  patient: Patient | null = null;
  patientId: number | null = null;
  compileTypeId: number | null = null;
  currentVersion: QuestionnaireVersion | null = null;
  private navigationState: any = null;
  
  domains: QuestionnaireDomain[] = [];
  currentItem: QuestionnaireItem | null = null;
  currentItemIndex = 0;
  progress = { current: 0, total: 36, percent: 0 };
  
  responses = new Map<string, number>();
  worksOrStudies: boolean | null = null;
  
  isSubmitting = false;
  isComplete = false;
  showResults = false;
  assessmentResult: any = null;
  domainScores: DomainScore[] = [];
  questionnaireInitialized = false;
  
  // Metadata collection modals (separate modals)
  showBranchingModal = false;
  showMetadataModal = false;
  proxyRespondent = {
    firstName: '',
    lastName: '',
    fiscalCode: '',
    relationship: '',
    legalDecree: ''
  };
  interviewerInfo = {
    firstName: '',
    lastName: '',
    qualification: '',
    familyMembersPresent: ''
  };
  metadataSubmitted = false;
  isSavingMetadata = false;
  private branchingCompleted = false;
  private metadataCompleted = false;
  private pendingCompileTypeId: number | null = null;
  private pendingPatientId: number | null = null;
  private resumeAssessmentId: number | null = null;
  private isResumingDraft = false;
  
  private subscriptions = new Subscription();
  private scaleLabels = [
    { value: 1, label: 'Nessuna', short: 'Nessuna', class: 'btn-outline-success' },
    { value: 2, label: 'Poca', short: 'Poca', class: 'btn-outline-info' },
    { value: 3, label: 'Moderata', short: 'Moderata', class: 'btn-outline-warning' },
    { value: 4, label: 'Molta', short: 'Molta', class: 'btn-outline-orange' },
    { value: 5, label: 'Moltissima o non ho potuto farlo', short: 'Moltissima/Impossibile', class: 'btn-outline-danger' }
  ];

  constructor(
    private route:ActivatedRoute,
    private router: Router,
    private patientService: PatientService,
    private assessmentService: AssessmentService,
    public questionnaireService: QuestionnaireRunnerService,
    private errorModalService: ErrorModalService,
    public authService: AuthService
  ) {}

ngOnInit(): void {
    this.loadVersionFromCompileType();
    this.domains = this.questionnaireService.getDomains();
    this.scaleLabels = this.questionnaireService.getScaleLabels();
    
    this.pendingCompileTypeId = null;
    this.pendingPatientId = null;
    let patientLoaded = false;
    this.branchingCompleted = false;
    this.metadataCompleted = false;
    
    const initializeQuestionnaireAfterMetadata = () => {
      console.log('[DEBUG] initializeQuestionnaireAfterMetadata called:', {
        pendingCompileTypeId: this.pendingCompileTypeId,
        patientLoaded,
        pendingPatientId: this.pendingPatientId,
        metadataCompleted: this.metadataCompleted
      });
      if (this.pendingCompileTypeId !== null && patientLoaded && this.pendingPatientId !== null && this.metadataCompleted) {
        this.compileTypeId = this.pendingCompileTypeId;
        const versionId = this.getVersionIdFromCompileType(this.pendingCompileTypeId);
        console.log('[QuestionnaireRunner] Received compileTypeId:', this.pendingCompileTypeId, '-> versionId:', versionId);
        
        this.questionnaireService.initializeQuestionnaire(this.pendingPatientId, versionId);
        this.setVersionFromCompileType(this.pendingCompileTypeId);
        
        console.log('[QuestionnaireRunner] Current version:', this.questionnaireService.getCurrentVersion()?.name);
        console.log('[QuestionnaireRunner] Domains count:', this.questionnaireService.getDomains().length);
        console.log('[QuestionnaireRunner] Items count:', this.questionnaireService.getAllItems().length);
        
        this.questionnaireInitialized = true;
        this.subscribeToQuestionnaireState();
        
        this.pendingCompileTypeId = null;
        this.pendingPatientId = null;
        this.metadataCompleted = false;
        this.branchingCompleted = false;
      }
    };
    
    const showMetadataModalIfNeeded = () => {
      console.log('[DEBUG] showMetadataModalIfNeeded called:', {
        pendingCompileTypeId: this.pendingCompileTypeId,
        patientLoaded,
        pendingPatientId: this.pendingPatientId,
        branchingCompleted: this.branchingCompleted,
        metadataCompleted: this.metadataCompleted,
      });
      if (this.pendingCompileTypeId !== null && patientLoaded && this.pendingPatientId !== null && this.branchingCompleted && !this.metadataCompleted) {
        const versionId = this.getVersionIdFromCompileType(this.pendingCompileTypeId);
        this.setVersionFromCompileType(this.pendingCompileTypeId); // Set version to check mode
        
        const currentVersion = this.questionnaireService.getCurrentVersion();
        const mode = currentVersion?.mode || 'interviewer';
        console.log('[DEBUG] showMetadataModalIfNeeded - currentVersion:', currentVersion, 'mode:', mode);
        if (mode === 'proxy' || mode === 'interviewer') {
          console.log('[DEBUG] Showing metadata modal for mode:', mode);
          this.resetMetadataForms();
          this.showMetadataModal = true;
        } else {
          // Self mode - no metadata needed, initialize directly
          this.metadataCompleted = true;
          initializeQuestionnaireAfterMetadata();
        }
      }
    };
    
    const showBranchingModalIfNeeded = () => {
      console.log('[DEBUG] showBranchingModalIfNeeded called:', {
        pendingCompileTypeId: this.pendingCompileTypeId,
        patientLoaded,
        pendingPatientId: this.pendingPatientId,
        branchingCompleted: this.branchingCompleted,
      });
      if (this.pendingCompileTypeId !== null && patientLoaded && this.pendingPatientId !== null && !this.branchingCompleted) {
        const versionId = this.getVersionIdFromCompileType(this.pendingCompileTypeId);
        this.setVersionFromCompileType(this.pendingCompileTypeId);
        
        const currentVersion = this.questionnaireService.getCurrentVersion();
        const hasConditionalItems = currentVersion?.domains?.some(d => d.items.some(i => i.conditional)) || false;
        console.log('[DEBUG] showBranchingModalIfNeeded - currentVersion:', currentVersion, 'hasConditionalItems:', hasConditionalItems);
        if (hasConditionalItems) {
          console.log('[DEBUG] Showing branching modal');
          this.resetMetadataForms();
          this.showBranchingModal = true;
        } else {
          // No conditional items - skip branching, go to metadata or init
          this.branchingCompleted = true;
          this.worksOrStudies = false;
          showMetadataModalIfNeeded();
        }
      }
    };

    // 1. Read compileTypeId from sessionStorage (set by assessment component before navigation)
    const storedCompileTypeId = sessionStorage.getItem('pendingCompileTypeId');
    if (storedCompileTypeId) {
      this.pendingCompileTypeId = +storedCompileTypeId;
      sessionStorage.removeItem('pendingCompileTypeId'); // Clear after reading
      console.log('[QuestionnaireRunner] Captured compileTypeId from sessionStorage:', this.pendingCompileTypeId);
    }

    // 1b. Check for resume assessment ID
    const storedResumeAssessmentId = sessionStorage.getItem('resumeAssessmentId');
    if (storedResumeAssessmentId) {
      this.resumeAssessmentId = +storedResumeAssessmentId;
      sessionStorage.removeItem('resumeAssessmentId');
      console.log('[QuestionnaireRunner] Captured resumeAssessmentId from sessionStorage:', this.resumeAssessmentId);
      this.isResumingDraft = true;
      this.branchingCompleted = true;
      this.metadataCompleted = true;
      this.loadResumedAssessment(this.resumeAssessmentId);
    }
    
    // 2. Subscribe to route params - when patientId arrives, trigger processing
    this.subscriptions.add(
      this.route.paramMap.subscribe(params => {
        const id = params.get('patientId');
        if (id) {
          this.patientId = +id;
          // If resuming a draft, the loadResumedAssessment handles everything
          if (this.isResumingDraft) {
            console.log('[QuestionnaireRunner] Resuming draft - skipping normal flow');
            return;
          }
          this.pendingPatientId = this.patientId;
          this.loadPatient(this.patientId);
          patientLoaded = true;
          showBranchingModalIfNeeded();
        }
      })
    );
  }

  private loadVersionFromCompileType(): void {
    // Load available versions
    const versions = this.questionnaireService.getVersions();
    // Default to 36-item interviewer if no version set
    if (!this.questionnaireService.getCurrentVersion()) {
      this.questionnaireService.setVersion('36-interviewer');
    }
  }

  private setVersionFromCompileType(compileTypeId: number): void {
    // Map compileTypeId from backend to our version IDs
    // This mapping should match what the backend returns for TypeCompileQuest
    const versionMap: Record<number, string> = {
      1: '36-interviewer',       // 36 item intervistatore (old)
      2: '36-self',              // 36 item autosomministrata
      3: '36-proxy',             // 36 item proxy
      4: '12-interviewer',       // 12 item intervistatore
      5: '12-self',              // 12 item autosomministrata
      6: '12-proxy',             // 12 item proxy
      7: '12+24-interviewer',    // 12+24 item intervistatore
    };
    
    const versionId = versionMap[compileTypeId] || '36-interviewer';
    this.questionnaireService.setVersion(versionId);
    this.currentVersion = this.questionnaireService.getCurrentVersion();
    this.domains = this.questionnaireService.getDomains();
  }

  private getVersionIdFromCompileType(compileTypeId: number): string {
    const versionMap: Record<number, string> = {
      1: '36-interviewer',
      2: '36-self',
      3: '36-proxy',
      4: '12-interviewer',
      5: '12-self',
      6: '12-proxy',
      7: '12+24-interviewer',
    };
    return versionMap[compileTypeId] || '36-interviewer';
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }

  private loadPatient(id: number): void {
    this.patientService.findById(id).subscribe({
      next: patient => this.patient = patient,
      error: () => this.errorModalService.showError(`${this.getPatientLabel()} non trovato`)
    });
  }

  private subscribeToQuestionnaireState(): void {
    console.log('[DEBUG] subscribeToQuestionnaireState called');
    this.subscriptions.add(
      this.questionnaireService.getState().subscribe(state => {
        console.log('[DEBUG] questionnaireService state changed:', state);
        if (state) {
          this.currentItemIndex = state.currentItemIndex;
          this.currentItem = this.questionnaireService.getCurrentItem();
          this.responses = new Map(state.responses);
          const worksOrStudiesFromState = state.responses.has('worksOrStudies');
          this.worksOrStudies = worksOrStudiesFromState;
          
          // Sync service only if different to avoid infinite loop
          if (this.questionnaireService.getWorksOrStudiesValue() !== worksOrStudiesFromState) {
            this.questionnaireService.setWorksOrStudies(worksOrStudiesFromState);
          }
          
          this.progress = this.questionnaireService.getProgress();
          this.isComplete = this.questionnaireService.isComplete();
        }
      })
    );
  }

  onScoreSelect(score: number): void {
    if (this.currentItem) {
      this.questionnaireService.setResponse(this.currentItem.code, score);
    }
  }

  getResponse(itemCode: string): number | undefined {
    return this.responses.get(itemCode);
  }

  next(): void {
    if (!this.questionnaireService.nextItem()) {
      this.onComplete();
    }
  }

  previous(): void {
    this.questionnaireService.previousItem();
  }

  goToItem(index: number): void {
    this.questionnaireService.goToItem(index);
  }

  goToDomain(domain: QuestionnaireDomain): void {
    const applicableItems = this.questionnaireService.getFilteredItems().filter(item => item.domain === domain.code);
    if (applicableItems.length > 0) {
      const firstItem = applicableItems[0];
      const filteredIndex = this.questionnaireService.getFilteredItems().indexOf(firstItem);
      this.goToItem(filteredIndex);
    }
  }

  isCurrentDomain(domain: QuestionnaireDomain): boolean {
    if (!this.currentItem) return false;
    return this.currentItem.domain === domain.code;
  }

  isDomainComplete(domain: QuestionnaireDomain): boolean {
    const applicableItems = domain.items.filter(item => !item.conditional || this.worksOrStudies);
    return applicableItems.every(item => this.responses.has(item.code));
  }

  onWorksOrStudiesChange(value: boolean): void {
    console.log('[DEBUG] onWorksOrStudiesChange called:', value);
    this.worksOrStudies = value;
  }

  onComplete(): void {
    if (!this.questionnaireService.isComplete()) {
      this.errorModalService.showError('Completare tutte le domande prima di procedere');
      return;
    }
    this.assessmentResult = this.questionnaireService.calculateScores(this.questionnaireService.getWorksOrStudiesValue());
    this.saveAssessment(this.questionnaireService.getCurrentVersion()?.mode || 'interviewer');
  }

  resetMetadataForms(): void {
    this.proxyRespondent = { firstName: '', lastName: '', fiscalCode: '', relationship: '', legalDecree: '' };
    this.interviewerInfo = { firstName: '', lastName: '', qualification: '', familyMembersPresent: '' };
    this.metadataSubmitted = false;
    // Do NOT reset worksOrStudies - it was set by branching modal
  }
  
  getMetadataModalTitle(): string {
    const mode = this.questionnaireService.getCurrentVersion()?.mode || 'interviewer';
    if (mode === 'proxy') return 'Dati del Compilatore (Proxy)';
    if (mode === 'interviewer') return 'Dati dell\'Intervistatore';
    return 'Informazioni Aggiuntive';
  }

  getMetadataModalMessage(): string {
    const mode = this.questionnaireService.getCurrentVersion()?.mode || 'interviewer';
    if (mode === 'proxy') {
      return `Il questionario viene compilato da un familiare/caregiver per conto del ${this.getPatientLabel().toLowerCase()}. Inserire i dati del compilatore.`;
    }
    if (mode === 'interviewer') {
      return 'Il questionario viene somministrato da un intervistatore. Inserire i dati di chi ha condotto l\'intervista.';
    }
    return '';
  }

  getBranchingItemsLabel(): string {
    const version = this.questionnaireService.getCurrentVersion();
    const is12Item = version?.itemCount === 12;
    return is12Item ? 'D5.5 (S12)' : 'D5.5-D5.8';
  }

  isProxyMode(): boolean {
    return (this.questionnaireService.getCurrentVersion()?.mode || 'interviewer') === 'proxy';
  }

  isInterviewerMode(): boolean {
    return (this.questionnaireService.getCurrentVersion()?.mode || 'interviewer') === 'interviewer';
  }

  getRelationshipOptions(): string[] {
    return ['Coniuge/Partner', 'Figlio/Figlia', 'Genitore', 'Fratello/Sorella', 'Tutore', 'Amministratore di Sostegno', 'Altro parente', 'Caregiver convivente', 'Assistente professionale', 'Altro'];
  }

  getQualificationOptions(): string[] {
    return ['Medico (Commissione INPS)', 'Operatore Patronato', 'Medico di Medicina Generale', 'Medico Specialista', 'Psicologo', 'Assistente Sociale', 'Operatore Sanitario', 'Altro'];
  }

  cancelBranchingModal(): void {
    this.showBranchingModal = false;
    this.metadataSubmitted = false;
    // If user cancels branching, go back to patient selection
    this.router.navigate(['/questionnaire']);
  }
  
  onBranchingConfirm(): void {
    console.log('[DEBUG] onBranchingConfirm called, worksOrStudies:', this.worksOrStudies);
    // worksOrStudies is already set via onWorksOrStudiesChange
    this.branchingCompleted = true;
    this.showBranchingModal = false;
    
    // Now show metadata modal if needed
    const currentVersion = this.questionnaireService.getCurrentVersion();
    const mode = currentVersion?.mode || 'interviewer';
    if (mode === 'proxy' || mode === 'interviewer') {
      this.resetMetadataForms();
      this.showMetadataModal = true;
    } else {
      // Self mode - no metadata needed
      this.metadataCompleted = true;
      this.initializeQuestionnaireAfterMetadata();
    }
  }
  
  cancelMetadataModal(): void {
    this.showMetadataModal = false;
    this.metadataSubmitted = false;
    this.branchingCompleted = false;
    // If user cancels metadata, go back to patient selection
    this.router.navigate(['/questionnaire']);
  }

  onMetadataNext(): void {
    const mode = this.questionnaireService.getCurrentVersion()?.mode || 'interviewer';
    console.log('[DEBUG] onMetadataNext called:', { mode, worksOrStudies: this.worksOrStudies });
    
    if (mode === 'proxy') {
      // Proxy info step
      if (!this.proxyRespondent.firstName || !this.proxyRespondent.lastName || !this.proxyRespondent.fiscalCode || !this.proxyRespondent.relationship) {
        this.errorModalService.showError('Compilare tutti i campi obbligatori del compilatore proxy');
        return;
      }
    } else if (mode === 'interviewer') {
      // Interviewer info step
      if (!this.interviewerInfo.firstName || !this.interviewerInfo.lastName || !this.interviewerInfo.qualification) {
        this.errorModalService.showError('Compilare tutti i campi obbligatori dell\'intervistatore');
        return;
      }
    }
    
    // All steps completed - initialize questionnaire
    this.metadataSubmitted = true;
    this.showMetadataModal = false;
    this.metadataCompleted = true;
    
    this.initializeQuestionnaireAfterMetadata();
  }

  private initializeQuestionnaireAfterMetadata(): void {
    if (this.pendingCompileTypeId !== null && this.pendingPatientId !== null) {
      this.compileTypeId = this.pendingCompileTypeId;
      const versionId = this.getVersionIdFromCompileType(this.pendingCompileTypeId);
      console.log('[QuestionnaireRunner] After metadata - compileTypeId:', this.pendingCompileTypeId, '-> versionId:', versionId, 'worksOrStudies:', this.worksOrStudies);
      
      // Initialize questionnaire with worksOrStudies pre-set
      this.questionnaireService.initializeQuestionnaire(this.pendingPatientId, versionId);
      // Pre-set worksOrStudies in the service state
      this.questionnaireService.setWorksOrStudies(this.worksOrStudies === true);
      // Sync component's worksOrStudies for immediate template rendering
      this.worksOrStudies = this.worksOrStudies === true;
      this.setVersionFromCompileType(this.pendingCompileTypeId);
      
      console.log('[QuestionnaireRunner] Current version:', this.questionnaireService.getCurrentVersion()?.name);
      console.log('[QuestionnaireRunner] Domains count:', this.questionnaireService.getDomains().length);
      console.log('[QuestionnaireRunner] Items count:', this.questionnaireService.getAllItems().length);
      
      this.questionnaireInitialized = true;
      this.subscribeToQuestionnaireState();
      
      this.pendingCompileTypeId = null;
      this.pendingPatientId = null;
      this.metadataCompleted = false;
      this.branchingCompleted = false;
    }
  }

  private loadResumedAssessment(assessmentId: number): void {
    this.isResumingDraft = true;
    this.assessmentService.findById(assessmentId).subscribe({
      next: (assessment) => {
        console.log('[QuestionnaireRunner] Loaded assessment for resume:', assessment);
        
        // Set compileTypeId and patientId from the assessment
        this.compileTypeId = assessment.compileTypeId ?? null;
        this.patientId = assessment.patientId ? +assessment.patientId : null;
        
        if (!this.compileTypeId || !this.patientId) {
          console.error('[QuestionnaireRunner] Missing compileTypeId or patientId in resumed assessment');
          this.errorModalService.showError('Impossibile ripristinare la bozza: dati mancanti');
          this.isResumingDraft = false;
          return;
        }

        // Load patient data
        this.loadPatient(this.patientId);
        
        // Set version from compileTypeId
        const versionId = this.getVersionIdFromCompileType(this.compileTypeId);
        this.setVersionFromCompileType(this.compileTypeId);
        
        // Initialize questionnaire with the assessment's version
        this.questionnaireService.initializeQuestionnaire(this.patientId, versionId);
        
        // Restore responses from the assessment
        if (assessment.responses && assessment.responses.length > 0) {
          const state = this.questionnaireService.getCurrentState();
          if (state) {
            const responseMap = new Map<string, number>();
            assessment.responses.forEach(r => {
              if (r.itemCode && r.score !== undefined && r.score !== null) {
                responseMap.set(r.itemCode, r.score);
              }
            });
            // Also restore worksOrStudies if present
            const worksOrStudiesResponse = assessment.responses.find(r => r.itemCode === 'worksOrStudies');
            if (worksOrStudiesResponse && worksOrStudiesResponse.score !== undefined && worksOrStudiesResponse.score !== null) {
              responseMap.set('worksOrStudies', worksOrStudiesResponse.score);
            }
            this.questionnaireService.setState({ responses: responseMap });
          }
        }

        // Pre-set worksOrStudies from restored responses
        const state = this.questionnaireService.getCurrentState();
        if (state) {
          const worksOrStudiesValue = state.responses.has('worksOrStudies');
          this.questionnaireService.setWorksOrStudies(worksOrStudiesValue);
          this.worksOrStudies = worksOrStudiesValue;
        }

        // Restore metadata (interviewer/proxy info) from the assessment
        // Backend returns flat fields: proxyFirstName, proxyLastName, etc.
        if (assessment.mode === 'proxy') {
          this.proxyRespondent = {
            firstName: assessment.proxyFirstName || assessment.proxyRespondent?.firstName || '',
            lastName: assessment.proxyLastName || assessment.proxyRespondent?.lastName || '',
            fiscalCode: assessment.proxyFiscalCode || assessment.proxyRespondent?.fiscalCode || '',
            relationship: assessment.proxyRelationship || assessment.proxyRespondent?.relationship || '',
            legalDecree: assessment.proxyLegalDecree || assessment.proxyRespondent?.legalDecree || ''
          };
        } else if (assessment.mode === 'interviewer') {
          this.interviewerInfo = {
            firstName: assessment.interviewerFirstName || assessment.interviewerInfo?.firstName || '',
            lastName: assessment.interviewerLastName || assessment.interviewerInfo?.lastName || '',
            qualification: assessment.interviewerQualification || assessment.interviewerInfo?.qualification || '',
            familyMembersPresent: assessment.interviewerFamilyMembers || assessment.interviewerInfo?.familyMembersPresent || ''
          };
        }

        // Mark branching and metadata as completed to skip modals
        this.branchingCompleted = true;
        this.metadataCompleted = true;
        this.metadataSubmitted = true;
        
        this.questionnaireInitialized = true;
        this.subscribeToQuestionnaireState();
        
        console.log('[QuestionnaireRunner] Resumed questionnaire initialized');
        console.log('[QuestionnaireRunner] Current version:', this.questionnaireService.getCurrentVersion()?.name);
        console.log('[QuestionnaireRunner] Domains count:', this.questionnaireService.getDomains().length);
        console.log('[QuestionnaireRunner] Items count:', this.questionnaireService.getAllItems().length);
        console.log('[QuestionnaireRunner] Restored responses:', Array.from(this.responses.entries()));
        
        this.isResumingDraft = false;
      },
      error: (err) => {
        console.error('[QuestionnaireRunner] Error loading assessment for resume:', err);
        this.errorModalService.showError('Errore durante il caricamento della bozza: ' + (err?.message || 'Errore sconosciuto'));
        this.isResumingDraft = false;
      }
    });
  }

  saveAssessment(mode: string): void {
    this.isSavingMetadata = true;
    
    // Include worksOrStudies in responses for complete assessment
    const allResponses = [...this.assessmentResult.responses];
    const worksOrStudiesValue = this.questionnaireService.getWorksOrStudiesValue();
    if (worksOrStudiesValue) {
      allResponses.push({ itemCode: 'worksOrStudies', score: 1 });
    }
    
    const assessment: Partial<Assessment> = {
      patientId: this.patientId!.toString(),
      version: this.assessmentResult.version,
      status: 'completed',
      mode,
      responses: allResponses,
      compileTypeId: this.compileTypeId ?? undefined
    };

    // Add metadata based on mode - use FLAT fields for backend compatibility
    if (mode === 'proxy') {
      assessment.proxyFirstName = this.proxyRespondent.firstName;
      assessment.proxyLastName = this.proxyRespondent.lastName;
      assessment.proxyFiscalCode = this.proxyRespondent.fiscalCode;
      assessment.proxyRelationship = this.proxyRespondent.relationship;
      assessment.proxyLegalDecree = this.proxyRespondent.legalDecree;
      // Also keep nested for backward compatibility
      assessment.proxyRespondent = { ...this.proxyRespondent };
    } else if (mode === 'interviewer') {
      assessment.interviewerFirstName = this.interviewerInfo.firstName;
      assessment.interviewerLastName = this.interviewerInfo.lastName;
      assessment.interviewerQualification = this.interviewerInfo.qualification;
      assessment.interviewerFamilyMembers = this.interviewerInfo.familyMembersPresent;
      // Also keep nested for backward compatibility
      assessment.interviewerInfo = { ...this.interviewerInfo };
      // Also keep legacy interviewer field for backward compatibility
      assessment.interviewer = `${this.interviewerInfo.firstName} ${this.interviewerInfo.lastName} (${this.interviewerInfo.qualification})`;
    }

    this.assessmentService.create(assessment as Assessment).subscribe({
      next: (saved) => {
        this.isSavingMetadata = false;
        this.showMetadataModal = false;
        this.showResults = true;
        this.errorModalService.showError('Valutazione salvata con successo', 'SUCCESS', 200);
      },
      error: (err) => {
        this.isSavingMetadata = false;
        this.showMetadataModal = false;
        this.showResults = true; // Show results anyway
        this.errorModalService.showError('Valutazione completata ma errore nel salvataggio: ' + err.message);
      }
    });
  }

  onSaveDraft(): void {
    const currentVersion = this.questionnaireService.getCurrentVersion();
    const mode = currentVersion?.mode || 'interviewer';
    
    // Include worksOrStudies in responses
    const responses = Array.from(this.responses.entries())
      .map(([itemCode, score]) => ({ itemCode, score }));
    
    const draft: Partial<Assessment> = {
      patientId: this.patientId!.toString(),
      version: currentVersion?.id || 'WHODAS-2.0-36',
      status: 'draft',
      mode,
      responses,
      compileTypeId: this.compileTypeId ?? undefined
    };

    // Add metadata based on mode - use FLAT fields for backend compatibility
    if (mode === 'proxy') {
      draft.proxyFirstName = this.proxyRespondent.firstName;
      draft.proxyLastName = this.proxyRespondent.lastName;
      draft.proxyFiscalCode = this.proxyRespondent.fiscalCode;
      draft.proxyRelationship = this.proxyRespondent.relationship;
      draft.proxyLegalDecree = this.proxyRespondent.legalDecree;
      // Also keep nested for backward compatibility
      draft.proxyRespondent = { ...this.proxyRespondent };
    } else if (mode === 'interviewer') {
      draft.interviewerFirstName = this.interviewerInfo.firstName;
      draft.interviewerLastName = this.interviewerInfo.lastName;
      draft.interviewerQualification = this.interviewerInfo.qualification;
      draft.interviewerFamilyMembers = this.interviewerInfo.familyMembersPresent;
      // Also keep nested for backward compatibility
      draft.interviewerInfo = { ...this.interviewerInfo };
      draft.interviewer = `${this.interviewerInfo.firstName} ${this.interviewerInfo.lastName} (${this.interviewerInfo.qualification})`;
    }

    this.assessmentService.create(draft as Assessment).subscribe({
      next: () => this.errorModalService.showSuccess('Bozza salvata', 'SUCCESS', 200),
      error: (err) => this.errorModalService.showError('Errore salvataggio bozza: ' + err.message)
    });
  }

  onNewAssessment(): void {
    this.questionnaireService.reset();
    this.responses.clear();
    this.worksOrStudies = null;
    this.isComplete = false;
    this.showResults = false;
    this.assessmentResult = null;
    this.domainScores = [];
    this.questionnaireService.initializeQuestionnaire(this.patientId!);
    // Re-apply version
    if (this.compileTypeId) {
      this.setVersionFromCompileType(this.compileTypeId);
    }
  }

  onBackToPatients(): void {
    this.router.navigate(['/questionnaire']);
  }

  getAnsweredCount(): number {
    return this.responses.size;
  }

  getDomainProgress(domain: QuestionnaireDomain): { answered: number; total: number } {
    const applicableItems = domain.items.filter(item => !item.conditional || this.worksOrStudies);
    const answered = applicableItems.filter(item => this.responses.has(item.code)).length;
    return { answered, total: applicableItems.length };
  }

  getAllItems(): QuestionnaireItem[] {
    return this.questionnaireService.getAllItems();
  }

  isItemAnswered(itemCode: string): boolean {
    return this.responses.has(itemCode);
  }

  isItemCurrent(itemCode: string): boolean {
    return this.currentItem?.code === itemCode;
  }

  getScaleLabels() {
    return this.scaleLabels;
  }

  getDomainItemRange(domain: QuestionnaireDomain): string {
    const applicableItems = domain.items.filter(item => !item.conditional || this.worksOrStudies);
    if (applicableItems.length === 0) return '';
    const first = applicableItems[0].order;
    const last = applicableItems[applicableItems.length - 1].order;
    return `${first}-${last}`;
  }

  getDisabilityLevel(percent: number): string {
    if (percent < 5) return 'Nessuna disabilità';
    if (percent < 25) return 'Disabilità lieve';
    if (percent < 50) return 'Disabilità moderata';
    if (percent < 75) return 'Disabilità grave';
    return 'Disabilità estrema';
  }

  getQuestionnaireTitle(): string {
    const version = this.questionnaireService.getCurrentVersion();
    if (version) {
      // version.name es: "WHODAS 2.0 - 36 item (Intervistatore)"
      // Estrae solo la parte dopo "WHODAS 2.0 - "
      const nameWithoutPrefix = version.name.replace('WHODAS 2.0 - ', '');
      return `WHODAS 2.0 - Questionario - ${nameWithoutPrefix}`;
    }
    return 'WHODAS 2.0 - Questionario';
  }

  getPatientLabel(): string {
    return this.authService.getCurrentUser()?.userType === 'UTENTE_PROXY' ? 'Richiedente' : 'Paziente';
  }

  getPatientLabelPlural(): string {
    return this.authService.getCurrentUser()?.userType === 'UTENTE_PROXY' ? 'Richiedenti' : 'Pazienti';
  }
}