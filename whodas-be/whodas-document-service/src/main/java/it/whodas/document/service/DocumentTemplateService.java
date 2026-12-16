package it.whodas.document.service;

import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;

import it.whodas.common.dto.AssessmentDto;
import it.whodas.common.dto.DocumentTemplateDto;
import it.whodas.common.dto.ItemResponseDto;
import it.whodas.common.dto.PatientDto;
import it.whodas.common.dto.TypeCompileQuestDto;
import it.whodas.document.service.client.AssessmentServiceClient;
import it.whodas.document.service.client.PatientServiceClient;
import it.whodas.document.service.client.QuestionnaireServiceClient;
import it.whodas.document.service.client.UserServiceClient;
import it.whodas.document.service.pdf.TemplateRequest;
import it.whodas.document.service.pdf.WhodasTemplatePdfService;

/**
 * Punto di ingresso della generazione dei modelli: arricchisce la richiesta con
 * i dati del paziente e del tipo di compilazione, poi delega la stampa del
 * PDF al servizio di generazione.
 */
@Service
public class DocumentTemplateService {

    private static final Logger log = LoggerFactory.getLogger(DocumentTemplateService.class);

    /** Unico modello supportato: la versione a 36 item del questionario WHODAS 2.0. */
    public static final String TEMPLATE_36 = "WHODAS2-36";

    /** Modello breve a 12 item (domini COGNITION e MOBILITY). */
    public static final String TEMPLATE_12 = "WHODAS2-12";

    /** Modello esteso a 12+24 item (tutti e 36 gli item). */
    public static final String TEMPLATE_12PLUS24 = "WHODAS2-12+24";

    private final WhodasTemplatePdfService pdfService;
    private final PatientServiceClient patientClient;
    private final UserServiceClient userServiceClient;
    private final AssessmentServiceClient assessmentClient;
    private final QuestionnaireServiceClient questionnaireClient;

    public DocumentTemplateService(WhodasTemplatePdfService pdfService,
                                   PatientServiceClient patientClient,
                                   UserServiceClient userServiceClient,
                                   AssessmentServiceClient assessmentClient,
                                   QuestionnaireServiceClient questionnaireClient) {
        this.pdfService = pdfService;
        this.patientClient = patientClient;
        this.userServiceClient = userServiceClient;
        this.assessmentClient = assessmentClient;
        this.questionnaireClient = questionnaireClient;
    }

    public List<DocumentTemplateDto> templates() {
        return List.of(
                new DocumentTemplateDto(TEMPLATE_36,
                        "WHODAS 2.0 - 36 item",
                        "Versione completa a 36 item, 6 domini: 36 caselle di risposta (scala 0-4), campi per i dati del paziente, l'intervistatore e le note.",
                        36, "it"),
                new DocumentTemplateDto(TEMPLATE_12,
                        "WHODAS 2.0 - 12 item",
                        "Versione breve a 12 item (domini COGNITION e MOBILITY): 12 caselle di risposta, campi per i dati del paziente e l'intervistatore.",
                        12, "it"),
                new DocumentTemplateDto(TEMPLATE_12PLUS24,
                        "WHODAS 2.0 - 12+24 item",
                        "Versione estesa a 36 item (12 principali + 24 aggiuntive su funzionamento), 6 domini, campi per i dati del paziente, l'intervistatore e le note.",
                        36, "it")
        );
    }

    public Resource generate(Long patientId, Long compileTypeId, String templateCode, String compileTypeLabel, String interviewer, LocalDate assessmentDate,
                             boolean fillAnswers, Long assessmentId, String xUsername) {
        PatientDto patient = patientId == null ? null
                : patientClient.findById(patientId).orElse(null);
        if (patientId != null && patient == null) {
            log.info("Paziente {} non trovato: il modello viene generato vuoto", patientId);
        }
        if (compileTypeLabel == null || compileTypeLabel.isBlank()) {
            compileTypeLabel = questionnaireClient.compileTypeLabel(compileTypeId);
        }
        Map<String, Integer> answers = fillAnswers
                ? answersOf(patient, assessmentId)
                : Map.of();

        String version = switch (templateCode) {
            case TEMPLATE_12 -> "12-ITEM";
            case TEMPLATE_12PLUS24 -> "12+24-ITEM";
            default -> "36-ITEM";
        };
        if (templateCode == null) {
            templateCode = TEMPLATE_36;
        }

        // Il codice fiscale del paziente, se presente. Quando non c'è paziente
        // (modello vuoto) o il paziente non ha CF, si usa il CF dell'utente
        // autenticato (header X-Username) come valore precompilato.
        String fiscalCode = patient == null ? null : patient.getFiscalCode();
        if (fiscalCode == null && xUsername != null) {
            fiscalCode = userServiceClient.getFiscalCodeByUid(xUsername).orElse(null);
        }

        String birthDate = patient == null ? null : patient.getBirthDate();
        String gender = patient == null ? null : patient.getGender();

        TemplateRequest request = new TemplateRequest(
                templateCode, version, "it", compileTypeId, compileTypeLabel,
                patient == null ? null : patient.getId(),
                patient == null ? null : patient.getFirstName(),
                patient == null ? null : patient.getLastName(),
                fiscalCode,
                birthDate,
                gender,
                interviewer,
                assessmentDate == null ? LocalDate.now() : assessmentDate,
                null,
                answers);
        return pdfService.generate(request);
    }

    /** Risposte gia' registrate, da riportare sul modello. */
    private Map<String, Integer> answersOf(PatientDto patient, Long assessmentId) {
        Map<String, Integer> answers = new LinkedHashMap<>();
        if (patient == null || patient.getId() == null) {
            return answers;
        }
        var assessments = assessmentClient.findByPatientId(String.valueOf(patient.getId()));
        // Senza assessmentId si usa l'ultimo in elenco, con id si cerca quello indicato.
        AssessmentDto assessment = assessments.stream()
                .filter(candidate -> assessmentId == null || assessmentId.equals(candidate.getId()))
                .reduce((first, second) -> second)
                .orElse(null);
        if (assessment == null) {
            return answers;
        }
        List<ItemResponseDto> responses = assessment.getResponses();
        if (responses == null) {
            return answers;
        }
        for (ItemResponseDto response : responses) {
            if (response.getItemCode() != null && response.getScore() != null) {
                answers.put(response.getItemCode(), response.getScore());
            }
        }
        return answers;
    }

    /** Tipo di compilazione del modello, per il valore predefinito della tendina. */
    public Optional<TypeCompileQuestDto> compileType(Long id) {
        return questionnaireClient.findAllCompileTypes().stream()
                .filter(type -> id.equals(type.getId()))
                .findFirst();
    }
}