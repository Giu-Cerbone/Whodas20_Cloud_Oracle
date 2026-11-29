package it.whodas.common.dto;

import com.fasterxml.jackson.annotation.JsonInclude;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@JsonInclude(JsonInclude.Include.NON_NULL)
@Schema(description = "Item response data transfer object")
public class ItemResponseDto {

    @Schema(description = "Item code", example = "WHODAS-01")
    private String itemCode;

    /** Opzionale: se assente il dominio viene risolto dal server da questionnaire_items. */
    @Schema(description = "Domain code", example = "MOBILITY")
    private String domain;

    @Min(value = 1, message = "Score must be between 1 and 5")
    @Max(value = 5, message = "Score must be between 1 and 5")
    @Schema(description = "Score (1-5)", example = "3", minimum = "1", maximum = "5")
    private Integer score;

    @Schema(description = "Number of days", example = "5")
    private Integer days;

    @Schema(description = "Note", example = "Some additional info")
    private String note;
}