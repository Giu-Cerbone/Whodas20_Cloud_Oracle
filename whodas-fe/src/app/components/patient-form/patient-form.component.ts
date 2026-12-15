import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { Patient, PatientService } from '../../services/patient.service';
import { ErrorModalService } from '../../services/error-modal.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-patient-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './patient-form.component.html',
  styleUrls: ['./patient-form.component.css']
})
export class PatientFormComponent implements OnInit {
  patientForm: FormGroup;
  isEdit = false;
  saving = false;
  patientId: number | null = null;

  constructor(
    private fb: FormBuilder,
    private patientService: PatientService,
    private router: Router,
    private route: ActivatedRoute,
    private errorModalService: ErrorModalService,
    public authService: AuthService
  ) {
    this.patientForm = this.fb.group({
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      fiscalCode: ['', [Validators.required, Validators.pattern(/^[A-Za-z0-9]{16}$/)]],
      birthDate: [''],
      birthPlace: [''],
      gender: [''],
      address: [''],
      phone: [''],
      email: ['', Validators.email],
      healthCondition: [''],
      notes: ['']
    });
  }

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEdit = true;
      this.patientId = +id;
      this.loadPatient(this.patientId);
    }
  }

  loadPatient(id: number): void {
    this.patientService.findById(id).subscribe({
      next: patient => this.patientForm.patchValue(patient),
      error: () => this.errorModalService.showError('Impossibile caricare i dati del ' + this.getPatientLabel().toLowerCase())
    });
  }

  onFiscalCodeInput(): void {
    const control = this.patientForm.get('fiscalCode');
    if (control) {
      const value = control.value?.toUpperCase() ?? '';
      if (value !== control.value) {
        control.setValue(value, { emitEvent: false });
      }
    }
  }

  onSubmit(): void {
    if (this.patientForm.invalid) {
      this.patientForm.markAllAsTouched();
      return;
    }

    this.saving = true;
    const raw = this.patientForm.getRawValue();
    const patient: Patient = {
      ...raw,
      firstName: raw.firstName?.trim(),
      lastName: raw.lastName?.trim(),
      fiscalCode: raw.fiscalCode?.trim().toUpperCase(),
      email: raw.email?.trim() || undefined,
      phone: raw.phone?.trim() || undefined,
      address: raw.address?.trim() || undefined,
      birthPlace: raw.birthPlace?.trim() || undefined,
      healthCondition: raw.healthCondition?.trim() || undefined,
      notes: raw.notes?.trim() || undefined
    };

    if (this.isEdit && this.patientId) {
      this.patientService.update(this.patientId, patient).subscribe({
        next: () => this.router.navigate(['/patients']),
        error: () => {
          this.saving = false;
          this.errorModalService.showError('Impossibile salvare le modifiche');
        }
      });
    } else {
      this.patientService.create(patient).subscribe({
        next: () => this.router.navigate(['/patients']),
        error: () => {
          this.saving = false;
          this.errorModalService.showError('Impossibile creare il ' + this.getPatientLabel().toLowerCase());
        }
      });
    }
  }

  onCancel(): void {
    this.router.navigate(['/patients']);
  }

  getPatientLabel(): string {
    return this.authService.getCurrentUser()?.userType === 'UTENTE_PROXY' ? 'Richiedente' : 'Paziente';
  }

  getPatientLabelPlural(): string {
    return this.authService.getCurrentUser()?.userType === 'UTENTE_PROXY' ? 'Richiedenti' : 'Pazienti';
  }
}
