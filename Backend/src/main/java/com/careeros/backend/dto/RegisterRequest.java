package com.careeros.backend.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class RegisterRequest {

    @NotBlank(message = "Full name is required.")
    @Size(min = 2, max = 100, message = "Full name must be between 2 and 100 characters.")
    private String fullName;

    @NotBlank(message = "Email address is required.")
    @Email(message = "Enter a valid email address.")
    private String email;

    @NotBlank(message = "Password is required.")
    @Size(min = 8, max = 72, message = "Password must be at least 8 characters.")
    private String password;

    @NotBlank(message = "Role is required.")
    private String role; // student | recruiter

    // Optional onboarding fields
    private String college;
    private String degree;
    private String branch;
    private String graduationYear;
    private String companyName;
    private String industry;
}
