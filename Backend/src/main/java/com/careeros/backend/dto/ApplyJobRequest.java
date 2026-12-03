package com.careeros.backend.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class ApplyJobRequest {

    @NotBlank(message = "Job ID is required.")
    private String jobId;

    private String coverNote;
}
