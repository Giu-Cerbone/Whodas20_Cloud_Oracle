import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface QuestionnaireItem {
  code: string;
  domain: string;
  domainLabel: string;
  text: string;
  order: number;
  conditional?: boolean;
  // 12-item mapping
  shortCode?: string; // S1-S12 for 12-item version
}

export interface QuestionnaireVersion {
  id: string;
  name: string;
  description: string;
  itemCount: number; // 12 or 36
  mode: 'interviewer' | 'self' | 'proxy';
  domains: QuestionnaireDomain[];
}

export interface QuestionnaireDomain {
  code: string;
  label: string;
  items: QuestionnaireItem[];
}

export interface ItemResponse {
  itemCode: string;
  score: number; // 1-5
}

export interface AssessmentResponse {
  patientId: number;
  version: string;
  responses: ItemResponse[];
  domainScores?: DomainScore[];
  overallSimpleScore?: number;
  overallComplexScore?: number;
  overallPercentDisability?: number;
}

export interface DomainScore {
  domain: string;
  domainLabel: string;
  itemCount: number;
  rawScore: number;
  averageScore: number;
  simpleScore: number;
  complexScore: number;
  percentDisability: number;
}

export interface QuestionnaireState {
  currentItemIndex: number;
  responses: Map<string, number>; // itemCode -> score
  patientId: number;
  startedAt: Date;
  version?: QuestionnaireVersion;
}

@Injectable({ providedIn: 'root' })
export class QuestionnaireRunnerService {
  private readonly domains: QuestionnaireDomain[] = [
    {
      code: 'D1',
      label: 'Comprendere e comunicare',
      items: [
        { code: 'D1.1', domain: 'D1', domainLabel: 'Comprendere e comunicare', text: 'Concentrarsi nel fare qualcosa per 10 minuti?', order: 1 },
        { code: 'D1.2', domain: 'D1', domainLabel: 'Comprendere e comunicare', text: 'Ricordarsi di fare cose importanti?', order: 2 },
        { code: 'D1.3', domain: 'D1', domainLabel: 'Comprendere e comunicare', text: 'Analizzare e trovare soluzioni ai problemi della vita quotidiana?', order: 3 },
        { code: 'D1.4', domain: 'D1', domainLabel: 'Comprendere e comunicare', text: 'Imparare a fare cose nuove, come, per esempio, raggiungere un posto nuovo?', order: 4 },
        { code: 'D1.5', domain: 'D1', domainLabel: 'Comprendere e comunicare', text: 'Capire quello che dice la gente?', order: 5 },
        { code: 'D1.6', domain: 'D1', domainLabel: 'Comprendere e comunicare', text: 'Iniziare e portare avanti una conversazione?', order: 6 },
      ]
    },
    {
      code: 'D2',
      label: 'Mobilità',
      items: [
        { code: 'D2.1', domain: 'D2', domainLabel: 'Mobilità', text: 'Stare in piedi a lungo, come per 30 minuti?', order: 7 },
        { code: 'D2.2', domain: 'D2', domainLabel: 'Mobilità', text: 'Alzarsi da una posizione seduta?', order: 8 },
        { code: 'D2.3', domain: 'D2', domainLabel: 'Mobilità', text: 'Muoversi dentro casa?', order: 9 },
        { code: 'D2.4', domain: 'D2', domainLabel: 'Mobilità', text: 'Uscire di casa?', order: 10 },
        { code: 'D2.5', domain: 'D2', domainLabel: 'Mobilità', text: 'Camminare per una lunga distanza, come per un chilometro?', order: 11 },
      ]
    },
    {
      code: 'D3',
      label: 'Cura di Sé',
      items: [
        { code: 'D3.1', domain: 'D3', domainLabel: 'Cura di Sé', text: 'Lavarsi tutto il corpo?', order: 12 },
        { code: 'D3.2', domain: 'D3', domainLabel: 'Cura di Sé', text: 'Vestirsi?', order: 13 },
        { code: 'D3.3', domain: 'D3', domainLabel: 'Cura di Sé', text: 'Mangiare?', order: 14 },
        { code: 'D3.4', domain: 'D3', domainLabel: 'Cura di Sé', text: 'Stare da solo per qualche giorno?', order: 15 },
      ]
    },
    {
      code: 'D4',
      label: 'Relazionarsi con le persone',
      items: [
        { code: 'D4.1', domain: 'D4', domainLabel: 'Relazionarsi con le persone', text: 'Interagire con le persone che non conosce?', order: 16 },
        { code: 'D4.2', domain: 'D4', domainLabel: 'Relazionarsi con le persone', text: "Mantenere un'amicizia?", order: 17 },
        { code: 'D4.3', domain: 'D4', domainLabel: 'Relazionarsi con le persone', text: 'Andare d\'accordo con le persone con cui è legato?', order: 18 },
        { code: 'D4.4', domain: 'D4', domainLabel: 'Relazionarsi con le persone', text: 'Fare nuove amicizie?', order: 19 },
        { code: 'D4.5', domain: 'D4', domainLabel: 'Relazionarsi con le persone', text: 'Attività sessuale?', order: 20 },
      ]
    },
    {
      code: 'D5',
      label: 'Attività della vita quotidiana',
      items: [
        { code: 'D5.1', domain: 'D5', domainLabel: 'Attività della vita quotidiana', text: 'Occuparsi della casa e della famiglia per quanto è di sua responsabilità?', order: 21 },
        { code: 'D5.2', domain: 'D5', domainLabel: 'Attività della vita quotidiana', text: 'Svolgere bene le attività domestiche più importanti, tra quelle che spettano a lei?', order: 22 },
        { code: 'D5.3', domain: 'D5', domainLabel: 'Attività della vita quotidiana', text: 'Portare a termine tutte le attività domestiche che lei doveva svolgere?', order: 23 },
        { code: 'D5.4', domain: 'D5', domainLabel: 'Attività della vita quotidiana', text: 'Portare a termine tutte le attività domestiche che le spettano nei tempi per lei usuali?', order: 24 },
        { code: 'D5.5', domain: 'D5', domainLabel: 'Attività della vita quotidiana (lavoro/scuola)', text: 'Svolgere le sue attività lavorative/scolastiche quotidiane?', order: 25, conditional: true },
        { code: 'D5.6', domain: 'D5', domainLabel: 'Attività della vita quotidiana (lavoro/scuola)', text: 'Svolgere bene i compiti lavorativi/scolastici più importanti?', order: 26, conditional: true },
        { code: 'D5.7', domain: 'D5', domainLabel: 'Attività della vita quotidiana (lavoro/scuola)', text: 'Portare a termine tutto quello che doveva fare?', order: 27, conditional: true },
        { code: 'D5.8', domain: 'D5', domainLabel: 'Attività della vita quotidiana (lavoro/scuola)', text: 'Portare a termine tutto quello che doveva fare nei tempi per lei usuali?', order: 28, conditional: true },
      ]
    },
    {
      code: 'D6',
      label: 'Partecipazione alla vita sociale',
      items: [
        { code: 'D6.1', domain: 'D6', domainLabel: 'Partecipazione alla vita sociale', text: 'Quanta difficoltà ha avuto nel prendere parte ad attività comunitarie (per esempio, feste, attività religiose, o di altro tipo) come chiunque altro?', order: 29 },
        { code: 'D6.2', domain: 'D6', domainLabel: 'Partecipazione alla vita sociale', text: 'Quanta difficoltà ha avuto vivere con dignità a causa di barriere o ostacoli nel mondo che la circonda?', order: 30 },
        { code: 'D6.3', domain: 'D6', domainLabel: 'Partecipazione alla vita sociale', text: 'Quanta difficoltà ha avuto a vivere con dignità a causa degli atteggiamenti o delle azioni di altre persone?', order: 31 },
        { code: 'D6.4', domain: 'D6', domainLabel: 'Partecipazione alla vita sociale', text: 'Quanto tempo ha dedicato alle sue condizioni di salute o alle loro conseguenze?', order: 32 },
        { code: 'D6.5', domain: 'D6', domainLabel: 'Partecipazione alla vita sociale', text: 'Quanto è stato coinvolto emotivamente dalle sue condizioni di salute?', order: 33 },
        { code: 'D6.6', domain: 'D6', domainLabel: 'Partecipazione alla vita sociale', text: "Quanto le sue condizioni di salute hanno consumato risorse finanziarie sue o della sua famiglia?", order: 34 },
        { code: 'D6.7', domain: 'D6', domainLabel: 'Partecipazione alla vita sociale', text: 'Quanta difficoltà ha avuto la sua famiglia a causa dei suoi problemi di salute?', order: 35 },
        { code: 'D6.8', domain: 'D6', domainLabel: 'Partecipazione alla vita sociale', text: 'Quanta difficoltà ha avuto nel fare da solo qualcosa per relax o per piacere?', order: 36 },
      ]
    }
  ];

  // 12-item versions (from WHODAS 2.0 official 12-item questionnaires)
  // Mapping: S1=D2.1, S2=D5.1, S3=D1.4, S4=D6.1, S5=D6.5, S6=D1.1, S7=D2.5, S8=D3.1, S9=D3.2, S10=D4.1, S11=D4.2, S12=D5.5
  private readonly twelveItemDomains: QuestionnaireDomain[] = [
    {
      code: 'D1',
      label: 'Comprendere e comunicare',
      items: [
        { code: 'D1.1', domain: 'D1', domainLabel: 'Comprendere e comunicare', text: 'Concentrarsi nel fare qualcosa per 10 minuti?', order: 6, shortCode: 'S6' },
        { code: 'D1.4', domain: 'D1', domainLabel: 'Comprendere e comunicare', text: 'Imparare a fare cose nuove, come, per esempio, raggiungere un posto nuovo?', order: 3, shortCode: 'S3' },
      ]
    },
    {
      code: 'D2',
      label: 'Mobilità',
      items: [
        { code: 'D2.1', domain: 'D2', domainLabel: 'Mobilità', text: 'Stare in piedi a lungo, come per 30 minuti?', order: 1, shortCode: 'S1' },
        { code: 'D2.5', domain: 'D2', domainLabel: 'Mobilità', text: 'Camminare per una lunga distanza, come per un chilometro?', order: 7, shortCode: 'S7' },
      ]
    },
    {
      code: 'D3',
      label: 'Cura di Sé',
      items: [
        { code: 'D3.1', domain: 'D3', domainLabel: 'Cura di Sé', text: 'Lavarsi tutto il corpo?', order: 8, shortCode: 'S8' },
        { code: 'D3.2', domain: 'D3', domainLabel: 'Cura di Sé', text: 'Vestirsi?', order: 9, shortCode: 'S9' },
      ]
    },
    {
      code: 'D4',
      label: 'Relazionarsi con le persone',
      items: [
        { code: 'D4.1', domain: 'D4', domainLabel: 'Relazionarsi con le persone', text: 'Interagire con le persone che non conosce?', order: 10, shortCode: 'S10' },
        { code: 'D4.2', domain: 'D4', domainLabel: 'Relazionarsi con le persone', text: "Mantenere un'amicizia?", order: 11, shortCode: 'S11' },
      ]
    },
    {
      code: 'D5',
      label: 'Attività della vita quotidiana',
      items: [
        { code: 'D5.1', domain: 'D5', domainLabel: 'Attività della vita quotidiana', text: 'Prendersi cura della casa e della famiglia per quanto è di sua responsabilità?', order: 2, shortCode: 'S2' },
        { code: 'D5.5', domain: 'D5', domainLabel: 'Attività della vita quotidiana (lavoro/scuola)', text: 'Svolgere le sue attività lavorative/scolastiche quotidiane?', order: 12, shortCode: 'S12', conditional: true },
      ]
    },
    {
      code: 'D6',
      label: 'Partecipazione alla vita sociale',
      items: [
        { code: 'D6.1', domain: 'D6', domainLabel: 'Partecipazione alla vita sociale', text: 'Quanta difficoltà ha avuto nel partecipare ad attività comunitarie (per esempio, feste, attività religiose, o di altro tipo) come chiunque altro?', order: 4, shortCode: 'S4' },
        { code: 'D6.5', domain: 'D6', domainLabel: 'Partecipazione alla vita sociale', text: 'Quanto è stato coinvolto emotivamente dalle sue condizioni di salute?', order: 5, shortCode: 'S5' },
      ]
    }
  ];

  // Questionnaire versions available
  private readonly versions: QuestionnaireVersion[] = [
    {
      id: '36-interviewer',
      name: 'WHODAS 2.0 - 36 item (Intervistatore)',
      description: 'Versione completa a 36 item somministrata da un intervistatore',
      itemCount: 36,
      mode: 'interviewer',
      domains: this.domains
    },
    {
      id: '36-self',
      name: 'WHODAS 2.0 - 36 item (Autosomministrata)',
      description: 'Versione completa a 36 item autosomministrata',
      itemCount: 36,
      mode: 'self',
      domains: this.domains
    },
    {
      id: '36-proxy',
      name: 'WHODAS 2.0 - 36 item (Proxy)',
      description: 'Versione completa a 36 item somministrata a un proxy (familiare/caregiver)',
      itemCount: 36,
      mode: 'proxy',
      domains: this.domains
    },
    {
      id: '12-interviewer',
      name: 'WHODAS 2.0 - 12 item (Intervistatore)',
      description: 'Versione breve a 12 item somministrata da un intervistatore (include dati anagrafici e preambolo)',
      itemCount: 12,
      mode: 'interviewer',
      domains: this.twelveItemDomains
    },
    {
      id: '12-self',
      name: 'WHODAS 2.0 - 12 item (Autosomministrata)',
      description: 'Versione breve a 12 item autosomministrata (solo domande principali)',
      itemCount: 12,
      mode: 'self',
      domains: this.twelveItemDomains
    },
    {
      id: '12-proxy',
      name: 'WHODAS 2.0 - 12 item (Proxy)',
      description: 'Versione breve a 12 item somministrata a un proxy (familiare/caregiver)',
      itemCount: 12,
      mode: 'proxy',
      domains: this.twelveItemDomains
    },
    {
      id: '12+24-interviewer',
      name: 'WHODAS 2.0 - 12+24 item (Intervistatore)',
      description: 'Versione estesa 12+24 item somministrata da un intervistatore (include domande aggiuntive su funzionamento)',
      itemCount: 36,
      mode: 'interviewer',
      domains: this.domains
    }
  ];

  private readonly scaleLabels = [
    { value: 1, label: 'Nessuna', short: 'Nessuna', class: 'bg-success' },
    { value: 2, label: 'Poca', short: 'Poca', class: 'bg-info' },
    { value: 3, label: 'Moderata', short: 'Moderata', class: 'bg-warning' },
    { value: 4, label: 'Molta', short: 'Molta', class: 'bg-orange' },
    { value: 5, label: 'Moltissima o non ho potuto farlo', short: 'Moltissima/Impossibile', class: 'bg-danger' }
  ];

  private stateSubject = new BehaviorSubject<QuestionnaireState | null>(null);
  private currentVersion: QuestionnaireVersion | null = null;
  private worksOrStudiesValue = false;

  // Getters that use current version or default to 36-item
  private get currentDomains(): QuestionnaireDomain[] {
    return this.currentVersion?.domains || this.domains;
  }

  private get currentAllItems(): QuestionnaireItem[] {
    return this.currentDomains.flatMap(d => d.items);
  }

  private get filteredItems(): QuestionnaireItem[] {
    return this.currentAllItems.filter(item => !item.conditional || this.worksOrStudiesValue);
  }

  getVersions(): QuestionnaireVersion[] {
    return this.versions;
  }

  getVersionById(id: string): QuestionnaireVersion | undefined {
    return this.versions.find(v => v.id === id);
  }

  setVersion(versionId: string): void {
    const version = this.getVersionById(versionId);
    if (version) {
      this.currentVersion = version;
    }
  }

  getCurrentVersion(): QuestionnaireVersion | null {
    return this.currentVersion;
  }

  getDomains(): QuestionnaireDomain[] {
    return this.currentDomains;
  }

  getAllItems(): QuestionnaireItem[] {
    return this.filteredItems;
  }

  getFilteredItems(): QuestionnaireItem[] {
    return this.filteredItems;
  }

  getScaleLabels() {
    return this.scaleLabels;
  }

  getItemByCode(code: string): QuestionnaireItem | undefined {
    return this.currentAllItems.find(i => i.code === code);
  }

  getItemsByDomain(domainCode: string): QuestionnaireItem[] {
    const domain = this.currentDomains.find(d => d.code === domainCode);
    return domain ? domain.items : [];
  }

  initializeQuestionnaire(patientId: number, versionId?: string): QuestionnaireState {
    if (versionId) {
      this.setVersion(versionId);
    }
    const state: QuestionnaireState = {
      currentItemIndex: 0,
      responses: new Map(),
      patientId,
      startedAt: new Date(),
      version: this.currentVersion || undefined
    };
    this.stateSubject.next(state);
    return state;
  }

  getState(): Observable<QuestionnaireState | null> {
    return this.stateSubject.asObservable();
  }

  getCurrentState(): QuestionnaireState | null {
    return this.stateSubject.value;
  }

  setResponse(itemCode: string, score: number): void {
    const state = this.stateSubject.value;
    if (state) {
      state.responses.set(itemCode, score);
      this.stateSubject.next({ ...state });
    }
  }

  getResponse(itemCode: string): number | undefined {
    return this.stateSubject.value?.responses.get(itemCode);
  }

  goToItem(index: number): void {
    const state = this.stateSubject.value;
    if (state && index >= 0 && index < this.filteredItems.length) {
      state.currentItemIndex = index;
      this.stateSubject.next({ ...state });
    }
  }

  nextItem(): boolean {
    const state = this.stateSubject.value;
    if (state && state.currentItemIndex < this.filteredItems.length - 1) {
      state.currentItemIndex++;
      this.stateSubject.next({ ...state });
      return true;
    }
    return false;
  }

  previousItem(): boolean {
    const state = this.stateSubject.value;
    if (state && state.currentItemIndex > 0) {
      state.currentItemIndex--;
      this.stateSubject.next({ ...state });
      return true;
    }
    return false;
  }

  getCurrentItem(): QuestionnaireItem | null {
    const state = this.stateSubject.value;
    if (!state) return null;
    return this.filteredItems[state.currentItemIndex] || null;
  }

  getProgress(): { current: number; total: number; percent: number } {
    const state = this.stateSubject.value;
    if (!state) return { current: 0, total: this.filteredItems.length, percent: 0 };
    return {
      current: state.currentItemIndex + 1,
      total: this.currentAllItems.length,
      percent: Math.round(((state.currentItemIndex + 1) / this.currentAllItems.length) * 100)
    };
  }

  getAnsweredCount(): number {
    const state = this.stateSubject.value;
    if (!state) return 0;
    return state.responses.size;
  }

  isComplete(): boolean {
    const state = this.stateSubject.value;
    if (!state) return false;
    const applicableItems = this.getApplicableItems();
    return applicableItems.every(item => state.responses.has(item.code));
  }

  getApplicableItems(worksOrStudies?: boolean): QuestionnaireItem[] {
    if (worksOrStudies === undefined) {
      const state = this.stateSubject.value;
      worksOrStudies = state?.responses.has('worksOrStudies') || false;
    }
    return this.currentAllItems.filter(item => 
      !item.conditional || worksOrStudies
    );
  }

  calculateScores(worksOrStudies?: boolean): AssessmentResponse {
    const state = this.stateSubject.value;
    if (!state) throw new Error('Questionnaire not initialized');

    const applicableItems = this.getApplicableItems(worksOrStudies);
    const responses: ItemResponse[] = applicableItems.map(item => ({
      itemCode: item.code,
      score: state.responses.get(item.code) || 0
    })).filter(r => r.score > 0);

    // Use version-specific domains for scoring
    const domainsToUse = this.currentVersion?.domains || this.domains;
    const domainScores: DomainScore[] = domainsToUse.map(domain => {
      const domainItems = domain.items.filter(item => 
        !item.conditional || worksOrStudies
      );
      const domainResponses = responses.filter(r => 
        domainItems.some(i => i.code === r.itemCode)
      );
      const rawScore = domainResponses.reduce((sum, r) => sum + r.score, 0);
      const itemCount = domainResponses.length;
      const averageScore = itemCount > 0 ? rawScore / itemCount : 0;
      
      // Simple score: sum of item scores (range: itemCount to itemCount*5)
      const simpleScore = rawScore;
      
      // Complex score: transform to 0-100 scale using IRT-like transformation
      // WHODAS uses: (rawScore - minPossible) / (maxPossible - minPossible) * 100
      const minPossible = itemCount * 1;
      const maxPossible = itemCount * 5;
      const complexScore = maxPossible > minPossible 
        ? ((rawScore - minPossible) / (maxPossible - minPossible)) * 100 
        : 0;
      
      // Percent disability
      const percentDisability = complexScore;

      return {
        domain: domain.code,
        domainLabel: domain.label,
        itemCount,
        rawScore,
        averageScore: Math.round(averageScore * 100) / 100,
        simpleScore,
        complexScore: Math.round(complexScore * 100) / 100,
        percentDisability: Math.ceil(Math.round(percentDisability * 1e6) / 1e6)
      };
    });

    const totalRawScore = domainScores.reduce((sum, d) => sum + d.rawScore, 0);
    const totalItems = domainScores.reduce((sum, d) => sum + d.itemCount, 0);
    const minTotal = totalItems * 1;
    const maxTotal = totalItems * 5;
    const overallComplexScore = maxTotal > minTotal 
      ? ((totalRawScore - minTotal) / (maxTotal - minTotal)) * 100 
      : 0;
    const overallSimpleScore = totalRawScore;
    const overallPercentDisability = overallComplexScore;

    // Version string for backend
    const versionString = this.currentVersion?.id || 'WHODAS-2.0-36';

    return {
      patientId: state.patientId,
      version: versionString,
      responses,
      domainScores,
      overallSimpleScore,
      overallComplexScore: Math.round(overallComplexScore * 100) / 100,
      overallPercentDisability: Math.ceil(Math.round(overallPercentDisability * 1e6) / 1e6)
    };
  }

  reset(): void {
    this.stateSubject.next(null);
    this.worksOrStudiesValue = false;
    // Don't reset currentVersion - keep it for subsequent questionnaires
  }

  setWorksOrStudies(value: boolean): void {
    this.worksOrStudiesValue = value;
    const state = this.stateSubject.value;
    if (state) {
      if (value) {
        state.responses.set('worksOrStudies', 1);
      } else {
        state.responses.delete('worksOrStudies');
      }
      this.stateSubject.next({ ...state });
    }
  }

  getWorksOrStudiesValue(): boolean {
    return this.worksOrStudiesValue;
  }

  getWorksOrStudies(): boolean {
    const state = this.stateSubject.value;
    return state?.responses.has('worksOrStudies') || false;
  }

  setState(state: Partial<QuestionnaireState>): void {
    const currentState = this.stateSubject.value;
    if (currentState) {
      const newState: QuestionnaireState = { ...currentState, ...state };
      this.stateSubject.next(newState);
    }
  }
}