package com.foodbridge.dto.advanced;

import jakarta.validation.constraints.NotBlank;

public class SafetyFlagRequest {
    @NotBlank(message = "Safety reason is required")
    private String reason;

    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }
}
