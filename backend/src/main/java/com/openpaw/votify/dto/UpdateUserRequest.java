package com.openpaw.votify.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Size;

public record UpdateUserRequest(
        String name,
        @Email String email,
        String currentPassword,
        @Size(min = 8) String newPassword
) {}
