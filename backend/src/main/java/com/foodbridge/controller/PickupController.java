package com.foodbridge.controller;

import com.foodbridge.dto.advanced.VolunteerLocationUpdateRequest;
import com.foodbridge.dto.advanced.VolunteerRecommendationResponse;
import com.foodbridge.dto.common.ApiResponse;
import com.foodbridge.dto.pickup.PickupResponse;
import com.foodbridge.entity.User;
import com.foodbridge.service.AuthService;
import com.foodbridge.service.PickupService;
import com.foodbridge.service.SmartVolunteerService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/pickups")
@Tag(name = "Volunteer Pickups", description = "Endpoints for volunteers to view and accept food transport tasks")
public class PickupController {

    private final PickupService pickupService;
    private final AuthService authService;
    private final SmartVolunteerService smartVolunteerService;

    public PickupController(PickupService pickupService,
                            AuthService authService,
                            SmartVolunteerService smartVolunteerService) {
        this.pickupService = pickupService;
        this.authService = authService;
        this.smartVolunteerService = smartVolunteerService;
    }

    @GetMapping("/available")
    @Operation(summary = "Get available pickup tasks", description = "Lists claimed donations awaiting volunteer transport within radius.")
    public ResponseEntity<ApiResponse<List<PickupResponse>>> getAvailablePickups(
            @RequestParam(required = false) Double latitude,
            @RequestParam(required = false) Double longitude,
            @RequestParam(required = false, defaultValue = "10.0") Double radiusKm) {
        List<PickupResponse> list = pickupService.getAvailablePickups(latitude, longitude, radiusKm);
        return ResponseEntity.ok(ApiResponse.ok(list));
    }

    @PostMapping("/{claimId}/accept")
    @Operation(summary = "Accept a pickup task", description = "Volunteer accepts an active claimed donation for transport.")
    public ResponseEntity<ApiResponse<PickupResponse>> acceptPickup(@PathVariable Long claimId) {
        User user = authService.getCurrentAuthenticatedUser();
        PickupResponse response = pickupService.acceptPickup(claimId, user);
        return ResponseEntity.ok(ApiResponse.ok("Pickup task accepted successfully", response));
    }

    @GetMapping("/my")
    @Operation(summary = "Get assigned pickup tasks", description = "Lists tasks assigned to the authenticated volunteer.")
    public ResponseEntity<ApiResponse<List<PickupResponse>>> getMyPickups() {
        User user = authService.getCurrentAuthenticatedUser();
        List<PickupResponse> list = pickupService.getMyPickups(user);
        return ResponseEntity.ok(ApiResponse.ok(list));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get pickup task details")
    public ResponseEntity<ApiResponse<PickupResponse>> getPickupById(@PathVariable Long id) {
        PickupResponse response = pickupService.getPickupById(id);
        return ResponseEntity.ok(ApiResponse.ok(response));
    }

    @PutMapping("/{id}/location")
    @Operation(summary = "Update volunteer live GPS location & ETA")
    public ResponseEntity<ApiResponse<PickupResponse>> updateLiveLocation(
            @PathVariable Long id,
            @Valid @RequestBody VolunteerLocationUpdateRequest request) {
        User volunteer = authService.getCurrentAuthenticatedUser();
        return ResponseEntity.ok(ApiResponse.ok("Live location updated", pickupService.updateLiveLocation(id, request, volunteer)));
    }

    @PostMapping("/{id}/reject")
    @Operation(summary = "Reject an accepted pickup assignment before collection")
    public ResponseEntity<ApiResponse<Void>> rejectAssignment(@PathVariable Long id) {
        User volunteer = authService.getCurrentAuthenticatedUser();
        pickupService.rejectAssignment(id, volunteer);
        return ResponseEntity.ok(ApiResponse.ok("Assignment released back to available pool", null));
    }

    @GetMapping("/recommended-volunteers/{claimId}")
    @Operation(summary = "Get smart volunteer recommendations for a claimed donation")
    public ResponseEntity<ApiResponse<List<VolunteerRecommendationResponse>>> getRecommendedVolunteers(@PathVariable Long claimId) {
        return ResponseEntity.ok(ApiResponse.ok(smartVolunteerService.getRecommendedVolunteers(claimId)));
    }

    @PutMapping("/availability")
    @Operation(summary = "Toggle volunteer availability for pickup")
    public ResponseEntity<ApiResponse<Map<String, Boolean>>> updateAvailability(@RequestBody Map<String, Boolean> body) {
        User volunteer = authService.getCurrentAuthenticatedUser();
        boolean available = Boolean.TRUE.equals(body.get("available"));
        smartVolunteerService.updateAvailability(volunteer, available);
        return ResponseEntity.ok(ApiResponse.ok("Availability updated", Map.of("availableForPickup", available)));
    }

    @PutMapping("/equipment")
    @Operation(summary = "Update volunteer cold-chain transport equipment readiness")
    public ResponseEntity<ApiResponse<Map<String, String>>> updateEquipment(@RequestBody Map<String, String> body) {
        User volunteer = authService.getCurrentAuthenticatedUser();
        String equipment = body.getOrDefault("equipmentType", "INSULATED_BAG");
        smartVolunteerService.updateEquipment(volunteer, equipment);
        return ResponseEntity.ok(ApiResponse.ok("Cold-chain equipment updated", Map.of("equipmentType", equipment)));
    }
}
