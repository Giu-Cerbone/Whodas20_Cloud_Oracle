package it.whodas.certificate.rest;

import java.util.List;

import jakarta.validation.Valid;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import it.whodas.certificate.client.NotificationClient;
import it.whodas.certificate.service.CertificateService;
import it.whodas.common.dto.CertificateDto;
import it.whodas.common.dto.DomainScoreDto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@RestController
@RequestMapping("/api/v1/whodas-reports")
public class WhodasReportController {

    private static final String USERNAME_HEADER = "X-Username";

    private final CertificateService service;
    private final NotificationClient notificationClient;

    public WhodasReportController(CertificateService service, NotificationClient notificationClient) {
        this.service = service;
        this.notificationClient = notificationClient;
    }

    private String resolveUserUid(@RequestHeader(value = USERNAME_HEADER, required = false) String xUsername) {
        if (xUsername == null || xUsername.isBlank()) {
            return null;
        }
        return xUsername;
    }

    @GetMapping
    public ResponseEntity<List<WhodasReportDto>> getAllReports(
            @RequestHeader(value = USERNAME_HEADER, required = false) String xUsername) {
        String uid = resolveUserUid(xUsername);
        List<CertificateDto> certificates = service.findAll(uid);
        notificationClient.sendDataLoadedNotification(xUsername, "GET /api/v1/whodas-reports");
        return ResponseEntity.ok(certificates.stream().map(this::toWhodasReportDto).toList());
    }

    @GetMapping("/{id}")
    public ResponseEntity<WhodasReportDto> getReport(@PathVariable Long id,
            @RequestHeader(value = USERNAME_HEADER, required = false) String xUsername) {
        String uid = resolveUserUid(xUsername);
        CertificateDto certificate = service.findById(id, uid);
        notificationClient.sendDataLoadedNotification(xUsername, "GET /api/v1/whodas-reports/{id}");
        return ResponseEntity.ok(toWhodasReportDto(certificate));
    }

    @GetMapping("/number/{reportNumber}")
    public ResponseEntity<WhodasReportDto> getReportByNumber(@PathVariable String reportNumber,
            @RequestHeader(value = USERNAME_HEADER, required = false) String xUsername) {
        String uid = resolveUserUid(xUsername);
        CertificateDto certificate = service.findByCertificateNumber(reportNumber, uid);
        notificationClient.sendDataLoadedNotification(xUsername, "GET /api/v1/whodas-reports/number/{reportNumber}");
        return ResponseEntity.ok(toWhodasReportDto(certificate));
    }

    @GetMapping("/patient/{patientId}")
    public ResponseEntity<List<WhodasReportDto>> getReportsByPatient(@PathVariable String patientId,
            @RequestHeader(value = USERNAME_HEADER, required = false) String xUsername) {
        String uid = resolveUserUid(xUsername);
        List<CertificateDto> certificates = service.findByPatientId(patientId, uid);
        notificationClient.sendDataLoadedNotification(xUsername, "GET /api/v1/whodas-reports/patient/{patientId}");
        return ResponseEntity.ok(certificates.stream().map(this::toWhodasReportDto).toList());
    }

    @GetMapping("/assessment/{assessmentId}")
    public ResponseEntity<List<WhodasReportDto>> getReportsByAssessment(@PathVariable Long assessmentId,
            @RequestHeader(value = USERNAME_HEADER, required = false) String xUsername) {
        String uid = resolveUserUid(xUsername);
        List<CertificateDto> certificates = service.findByAssessmentId(assessmentId, uid);
        notificationClient.sendDataLoadedNotification(xUsername, "GET /api/v1/whodas-reports/assessment/{assessmentId}");
        return ResponseEntity.ok(certificates.stream().map(this::toWhodasReportDto).toList());
    }

    @PostMapping
    public ResponseEntity<WhodasReportDto> createReport(@Valid @RequestBody WhodasReportDto dto,
            @RequestHeader(value = USERNAME_HEADER, required = false) String xUsername) {
        String uid = resolveUserUid(xUsername);
        CertificateDto certDto = toCertificateDto(dto);
        CertificateDto created = service.create(certDto, uid);
        notificationClient.sendDataLoadedNotification(xUsername, "POST /api/v1/whodas-reports");
        return ResponseEntity.status(201).body(toWhodasReportDto(created));
    }

    @PutMapping("/{id}")
    public ResponseEntity<WhodasReportDto> updateReport(@PathVariable Long id, @Valid @RequestBody WhodasReportDto dto,
            @RequestHeader(value = USERNAME_HEADER, required = false) String xUsername) {
        String uid = resolveUserUid(xUsername);
        CertificateDto certDto = toCertificateDto(dto);
        certDto.setId(id);
        CertificateDto updated = service.update(id, certDto, uid);
        notificationClient.sendDataLoadedNotification(xUsername, "PUT /api/v1/whodas-reports/{id}");
        return ResponseEntity.ok(toWhodasReportDto(updated));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteReport(@PathVariable Long id,
            @RequestHeader(value = USERNAME_HEADER, required = false) String xUsername) {
        String uid = resolveUserUid(xUsername);
        service.delete(id, uid);
        notificationClient.sendDataLoadedNotification(xUsername, "DELETE /api/v1/whodas-reports/{id}");
        return ResponseEntity.noContent().build();
    }

    // ========== Mapping methods ==========

    private WhodasReportDto toWhodasReportDto(CertificateDto cert) {
        WhodasReportDto dto = new WhodasReportDto();
        dto.setId(cert.getId());
        dto.setReportNumber(cert.getCertificateNumber());
        dto.setAssessmentId(cert.getAssessmentId());
        dto.setPatientId(cert.getPatientId());
        dto.setPatientName(cert.getPatientName());
        dto.setAdministrationDate(cert.getIssueDate());
        dto.setOperatorName(cert.getDoctorName());
        dto.setOverallPercentDisability(cert.getOverallPercentDisability());
        dto.setOverallComplexScore(cert.getOverallComplexScore());
        dto.setNotes(cert.getNotes());
        if (cert.getDomainScores() != null) {
            dto.setDomainScores(cert.getDomainScores().stream().map(ds -> {
                DomainScoreDto d = new DomainScoreDto();
                d.setDomain(ds.getDomain());
                d.setDomainLabel(ds.getDomainLabel());
                d.setDomainLabelIt(ds.getDomainLabelIt());
                d.setItemCount(ds.getItemCount());
                d.setRawScore(ds.getRawScore());
                d.setAverageScore(ds.getAverageScore());
                d.setSimpleScore(ds.getSimpleScore());
                d.setComplexScore(ds.getComplexScore());
                d.setPercentDisability(ds.getPercentDisability());
                return d;
            }).toList());
        }
        return dto;
    }

    private CertificateDto toCertificateDto(WhodasReportDto dto) {
        CertificateDto cert = new CertificateDto();
        cert.setId(dto.getId());
        cert.setCertificateNumber(dto.getReportNumber());
        cert.setAssessmentId(dto.getAssessmentId());
        cert.setPatientId(dto.getPatientId());
        cert.setPatientName(dto.getPatientName());
        cert.setIssueDate(dto.getAdministrationDate());
        cert.setDoctorName(dto.getOperatorName());
        cert.setOverallPercentDisability(dto.getOverallPercentDisability());
        cert.setOverallComplexScore(dto.getOverallComplexScore());
        cert.setNotes(dto.getNotes());
        cert.setStatus("ISSUED");
        cert.setValidUntil(null);
        cert.setCertifyingBody(null);
        cert.setDoctorLicense(null);
        if (dto.getDomainScores() != null) {
            cert.setDomainScores(dto.getDomainScores());
        }
        return cert;
    }

    // ========== DTO for WHODAS Report ==========

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class WhodasReportDto {
        private Long id;
        private String reportNumber;
        private Long assessmentId;
        private String patientId;
        private String patientName;
        private String administrationDate;
        private String operatorId;
        private String operatorName;
        private Double overallPercentDisability;
        private Double overallComplexScore;
        private String notes;
        private List<DomainScoreDto> domainScores;
    }
}