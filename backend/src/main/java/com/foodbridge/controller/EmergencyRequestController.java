package com.foodbridge.controller;

import com.foodbridge.dto.advanced.EmergencyRequestCreateDto;
import com.foodbridge.dto.advanced.EmergencyRequestResponse;
import com.foodbridge.dto.common.ApiResponse;
import com.foodbridge.entity.User;
import com.foodbridge.service.AuthService;
import com.foodbridge.service.EmergencyRequestService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/emergency-requests")
@Tag(name = "Emergency Requests", description = "Urgent NGO food request and rapid donor/volunteer fulfillment")
public class EmergencyRequestController {

    private final EmergencyRequestService emergencyService;
    private final AuthService authService;

    public EmergencyRequestController(EmergencyRequestService emergencyService, AuthService authService) {
        this.emergencyService = emergencyService;
        this.authService = authService;
    }

    @PostMapping
    @Operation(summary = "Publish an emergency food request (NGO / Admin)")
    public ResponseEntity<ApiResponse<EmergencyRequestResponse>> createRequest(@Valid @RequestBody EmergencyRequestCreateDto dto) {
        User user = authService.getCurrentAuthenticatedUser();
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Emergency request published", emergencyService.createRequest(dto, user)));
    }

    @GetMapping
    @Operation(summary = "List all emergency food requests sorted by urgency")
    public ResponseEntity<ApiResponse<List<EmergencyRequestResponse>>> getAll() {
        return ResponseEntity.ok(ApiResponse.ok(emergencyService.getAllRequests()));
    }

    @PostMapping("/{id}/fulfill")
    @Operation(summary = "Donor commits to fulfill an emergency request")
    public ResponseEntity<ApiResponse<EmergencyRequestResponse>> fulfill(@PathVariable Long id) {
        User donor = authService.getCurrentAuthenticatedUser();
        return ResponseEntity.ok(ApiResponse.ok("Committed to emergency request", emergencyService.fulfillRequest(id, donor)));
    }

    @PostMapping("/{id}/accept-delivery")
    @Operation(summary = "Volunteer accepts emergency delivery")
    public ResponseEntity<ApiResponse<EmergencyRequestResponse>> acceptDelivery(@PathVariable Long id) {
        User volunteer = authService.getCurrentAuthenticatedUser();
        return ResponseEntity.ok(ApiResponse.ok("Emergency delivery accepted", emergencyService.acceptDelivery(id, volunteer)));
    }

    @PostMapping("/{id}/complete")
    @Operation(summary = "Complete emergency delivery and award bonus points")
    public ResponseEntity<ApiResponse<EmergencyRequestResponse>> complete(@PathVariable Long id) {
        User actor = authService.getCurrentAuthenticatedUser();
        return ResponseEntity.ok(ApiResponse.ok("Emergency delivery completed", emergencyService.completeDelivery(id, actor)));
    }
}
