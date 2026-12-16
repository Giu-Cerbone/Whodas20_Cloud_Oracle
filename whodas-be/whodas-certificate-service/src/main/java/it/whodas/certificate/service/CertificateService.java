package it.whodas.certificate.service;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.ThreadLocalRandom;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import it.whodas.certificate.domain.Certificate;
import it.whodas.certificate.domain.CertificateDomainScore;
import it.whodas.certificate.repository.CertificateRepository;
import it.whodas.common.dto.CertificateDto;
import it.whodas.common.dto.DomainScoreDto;
import it.whodas.common.exception.WhodasException;

@Service
@Transactional
public class CertificateService {

    private static final DateTimeFormatter ISO = DateTimeFormatter.ISO_LOCAL_DATE_TIME;

    private final CertificateRepository repository;

    public CertificateService(CertificateRepository repository) {
        this.repository = repository;
    }

    public CertificateDto create(CertificateDto dto, String registeredUserUid) {
        requireMandatoryFields(dto);

        Certificate entity = new Certificate();
        entity.setCertificateNumber(generateCertificateNumber());
        entity.setAssessmentId(dto.getAssessmentId());
        entity.setPatientId(dto.getPatientId());
        entity.setPatientName(dto.getPatientName());
        entity.setIssueDate(LocalDateTime.now());
        entity.setValidUntil(parseDate(dto.getValidUntil(), "validUntil"));
        entity.setStatus(dto.getStatus() != null ? dto.getStatus() : "ISSUED");
        entity.setOverallPercentDisability(dto.getOverallPercentDisability());
        entity.setOverallComplexScore(dto.getOverallComplexScore());
        entity.setCertifyingBody(dto.getCertifyingBody());
        entity.setDoctorName(dto.getDoctorName());
        entity.setDoctorLicense(dto.getDoctorLicense());
        entity.setNotes(dto.getNotes());
        entity.setRegisteredUserUid(registeredUserUid);
        LocalDateTime now = LocalDateTime.now();
        entity.setCreatedAt(now);
        entity.setUpdatedAt(now);
        entity.setDomainScores(toEntities(dto.getDomainScores(), entity));

        return toDto(repository.save(entity));
    }

    public CertificateDto findById(Long id, String registeredUserUid) {
        return toDto(findEntity(id, registeredUserUid));
    }

    public CertificateDto findByCertificateNumber(String certificateNumber, String registeredUserUid) {
        Certificate cert = repository.findByCertificateNumber(certificateNumber);
        if (cert == null) {
            throw new WhodasException("Certificate not found: " + certificateNumber, "CERTIFICATE_NOT_FOUND");
        }
        if (StringUtils.hasText(registeredUserUid)
                && !registeredUserUid.equals(cert.getRegisteredUserUid())) {
            throw new WhodasException("Certificate not found: " + certificateNumber, "CERTIFICATE_NOT_FOUND");
        }
        return toDto(cert);
    }

    public List<CertificateDto> findByPatientId(String patientId, String registeredUserUid) {
        List<Certificate> list = StringUtils.hasText(registeredUserUid)
                ? repository.findByPatientIdAndRegisteredUserUid(patientId, registeredUserUid)
                : repository.findByPatientId(patientId);
        return list.stream().map(this::toDto).collect(Collectors.toList());
    }

    public List<CertificateDto> findByAssessmentId(Long assessmentId, String registeredUserUid) {
        List<Certificate> list = StringUtils.hasText(registeredUserUid)
                ? repository.findByAssessmentIdAndRegisteredUserUid(assessmentId, registeredUserUid)
                : repository.findByAssessmentId(assessmentId);
        return list.stream().map(this::toDto).collect(Collectors.toList());
    }

    public List<CertificateDto> findAll(String registeredUserUid) {
        List<Certificate> list = StringUtils.hasText(registeredUserUid)
                ? repository.findAllByRegisteredUserUid(registeredUserUid)
                : repository.findAll();
        return list.stream().map(this::toDto).collect(Collectors.toList());
    }

    public void delete(Long id, String registeredUserUid) {
        boolean exists = StringUtils.hasText(registeredUserUid)
                ? repository.existsByIdAndRegisteredUserUid(id, registeredUserUid)
                : repository.existsById(id);
        if (!exists) {
            throw new WhodasException("Certificate not found: " + id, "CERTIFICATE_NOT_FOUND");
        }
        repository.findById(id).ifPresent(repository::delete);
    }

    public CertificateDto update(Long id, CertificateDto dto, String registeredUserUid) {
        Certificate entity = findEntity(id, registeredUserUid);
        
        if (dto.getCertificateNumber() != null) entity.setCertificateNumber(dto.getCertificateNumber());
        if (dto.getAssessmentId() != null) entity.setAssessmentId(dto.getAssessmentId());
        if (dto.getPatientId() != null) entity.setPatientId(dto.getPatientId());
        if (dto.getPatientName() != null) entity.setPatientName(dto.getPatientName());
        if (dto.getIssueDate() != null) entity.setIssueDate(LocalDateTime.parse(dto.getIssueDate(), ISO));
        if (dto.getValidUntil() != null) entity.setValidUntil(LocalDateTime.parse(dto.getValidUntil(), ISO));
        if (dto.getStatus() != null) entity.setStatus(dto.getStatus());
        if (dto.getOverallPercentDisability() != null) entity.setOverallPercentDisability(dto.getOverallPercentDisability());
        if (dto.getOverallComplexScore() != null) entity.setOverallComplexScore(dto.getOverallComplexScore());
        if (dto.getCertifyingBody() != null) entity.setCertifyingBody(dto.getCertifyingBody());
        if (dto.getDoctorName() != null) entity.setDoctorName(dto.getDoctorName());
        if (dto.getDoctorLicense() != null) entity.setDoctorLicense(dto.getDoctorLicense());
        if (dto.getNotes() != null) entity.setNotes(dto.getNotes());
        
        entity.setUpdatedAt(LocalDateTime.now());
        
        if (dto.getDomainScores() != null) {
            entity.getDomainScores().clear();
            entity.getDomainScores().addAll(toEntities(dto.getDomainScores(), entity));
        }
        
        return toDto(repository.save(entity));
    }

    private void requireMandatoryFields(CertificateDto dto) {
        if (dto.getAssessmentId() == null) {
            throw new WhodasException("Assessment ID is required", "VALIDATION_ERROR");
        }
        if (dto.getPatientId() == null || dto.getPatientId().isBlank()) {
            throw new WhodasException("Patient ID is required", "VALIDATION_ERROR");
        }
        if (dto.getPatientName() == null || dto.getPatientName().isBlank()) {
            throw new WhodasException("Patient name is required", "VALIDATION_ERROR");
        }
    }

    private List<CertificateDomainScore> toEntities(List<DomainScoreDto> dtos, Certificate certificate) {
        List<CertificateDomainScore> entities = new ArrayList<>();
        if (dtos == null) {
            return entities;
        }
        for (DomainScoreDto d : dtos) {
            CertificateDomainScore ds = new CertificateDomainScore();
            ds.setDomain(d.getDomain());
            ds.setDomainLabel(d.getDomainLabel());
            ds.setDomainLabelIt(d.getDomainLabelIt());
            ds.setItemCount(d.getItemCount());
            ds.setRawScore(d.getRawScore());
            ds.setAverageScore(d.getAverageScore());
            ds.setSimpleScore(d.getSimpleScore());
            ds.setComplexScore(d.getComplexScore());
            ds.setPercentDisability(d.getPercentDisability());
            ds.setCertificate(certificate);
            entities.add(ds);
        }
        return entities;
    }

    private Certificate findEntity(Long id, String registeredUserUid) {
        if (StringUtils.hasText(registeredUserUid)) {
            return repository.findByIdAndRegisteredUserUid(id, registeredUserUid)
                    .orElseThrow(() -> new WhodasException("Certificate not found: " + id, "CERTIFICATE_NOT_FOUND"));
        }
        return repository.findById(id)
                .orElseThrow(() -> new WhodasException("Certificate not found: " + id, "CERTIFICATE_NOT_FOUND"));
    }

    private LocalDateTime parseDate(String value, String field) {
        if (value == null || value.isBlank()) {
            return null;
        }
        try {
            return LocalDateTime.parse(value, ISO);
        } catch (DateTimeParseException ex) {
            throw new WhodasException(
                    field + " must be an ISO-8601 local date-time (e.g. 2026-09-26T10:15:00): " + value,
                    "VALIDATION_ERROR");
        }
    }

    private String generateCertificateNumber() {
        int year = LocalDateTime.now().getYear();
        for (int attempt = 0; attempt < 10; attempt++) {
            String candidate = String.format("WHODAS-%d-%04d", year, ThreadLocalRandom.current().nextInt(10000));
            if (repository.findByCertificateNumber(candidate) == null) {
                return candidate;
            }
        }
        return String.format("WHODAS-%d-%d", year, System.currentTimeMillis());
    }

    private CertificateDto toDto(Certificate entity) {
        CertificateDto dto = new CertificateDto();
        dto.setId(entity.getId());
        dto.setCertificateNumber(entity.getCertificateNumber());
        dto.setAssessmentId(entity.getAssessmentId());
        dto.setPatientId(entity.getPatientId());
        dto.setPatientName(entity.getPatientName());
        dto.setIssueDate(entity.getIssueDate() != null ? entity.getIssueDate().format(ISO) : null);
        dto.setValidUntil(entity.getValidUntil() != null ? entity.getValidUntil().format(ISO) : null);
        dto.setStatus(entity.getStatus());
        dto.setOverallPercentDisability(entity.getOverallPercentDisability());
        dto.setOverallComplexScore(entity.getOverallComplexScore());
        dto.setCertifyingBody(entity.getCertifyingBody());
        dto.setDoctorName(entity.getDoctorName());
        dto.setDoctorLicense(entity.getDoctorLicense());
        dto.setNotes(entity.getNotes());
        dto.setRegisteredUserUid(entity.getRegisteredUserUid());
        if (entity.getDomainScores() != null) {
            dto.setDomainScores(entity.getDomainScores().stream().map(ds -> {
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
            }).collect(Collectors.toList()));
        }
        return dto;
    }
}
