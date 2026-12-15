import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { DomainScore } from './assessment.service';

export interface WhodasReport {
  id?: number;
  reportNumber?: string;
  assessmentId?: number;
  patientId?: string;
  patientName?: string;
  administrationDate?: string;
  operatorId?: string;
  operatorName?: string;
  overallPercentDisability?: number;
  overallComplexScore?: number;
  notes?: string;
  domainScores?: DomainScore[];
  registeredUserUid?: string;
}

@Injectable({ providedIn: 'root' })
export class WhodasReportService {
  private baseUrl = `${environment.baseUrl}/${environment.apiVersion}/whodas-reports`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<WhodasReport[]> {
    return this.http.get<WhodasReport[]>(this.baseUrl);
  }

  findById(id: number): Observable<WhodasReport> {
    return this.http.get<WhodasReport>(`${this.baseUrl}/${id}`);
  }

  findByReportNumber(reportNumber: string): Observable<WhodasReport> {
    return this.http.get<WhodasReport>(`${this.baseUrl}/number/${reportNumber}`);
  }

  findByPatientId(patientId: string): Observable<WhodasReport[]> {
    return this.http.get<WhodasReport[]>(`${this.baseUrl}/patient/${patientId}`);
  }

  findByAssessmentId(assessmentId: number): Observable<WhodasReport[]> {
    return this.http.get<WhodasReport[]>(`${this.baseUrl}/assessment/${assessmentId}`);
  }

  create(report: WhodasReport): Observable<WhodasReport> {
    return this.http.post<WhodasReport>(this.baseUrl, report);
  }

  update(id: number, report: WhodasReport): Observable<WhodasReport> {
    return this.http.put<WhodasReport>(`${this.baseUrl}/${id}`, report);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  getNextReportNumber(): Observable<string> {
    return this.getAll().pipe(
      map(reports => {
        const currentYear = new Date().getFullYear();
        if (!reports.length) {
          return `WHODAS-${currentYear}-0001`;
        }
        const sorted = [...reports].sort((a, b) => {
          const numA = this.extractSequenceNumber(a.reportNumber);
          const numB = this.extractSequenceNumber(b.reportNumber);
          return numB - numA;
        });
        const lastNumber = sorted[0].reportNumber;
        const lastYear = this.extractYear(lastNumber);
        if (lastYear !== currentYear) {
          return `WHODAS-${currentYear}-0001`;
        }
        const nextSeq = this.extractSequenceNumber(lastNumber) + 1;
        const maxSeqLen = Math.max(4, ...reports.map(r => this.extractSequenceNumber(r.reportNumber).toString().length));
        return `WHODAS-${currentYear}-${nextSeq.toString().padStart(maxSeqLen, '0')}`;
      })
    );
  }

  private extractSequenceNumber(reportNum?: string): number {
    if (!reportNum) return 0;
    const match = reportNum.match(/-(\d+)$/);
    return match ? parseInt(match[1], 10) : 0;
  }

  private extractYear(reportNum?: string): number | null {
    if (!reportNum) return null;
    const match = reportNum.match(/WHODAS-(\d{4})/);
    return match ? parseInt(match[1], 10) : null;
  }
}