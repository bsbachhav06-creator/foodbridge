package com.foodbridge.controller;

import com.foodbridge.dto.advanced.DemandPredictionResponse;
import com.foodbridge.dto.advanced.NgoMatchRecommendationResponse;
import com.foodbridge.dto.common.ApiResponse;
import com.foodbridge.entity.User;
import com.foodbridge.service.AiDemandService;
import com.foodbridge.service.AiMatchingService;
import com.foodbridge.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/ai")
@Tag(name = "AI Insights & Matching", description = "AI-powered NGO donation matching and regional food demand predictions")
public class AiController {

    private final AiMatchingService aiMatchingService;
    private final AiDemandService aiDemandService;
    private final AuthService authService;

    public AiController(AiMatchingService aiMatchingService,
                        AiDemandService aiDemandService,
                        AuthService authService) {
        this.aiMatchingService = aiMatchingService;
        this.aiDemandService = aiDemandService;
        this.authService = authService;
    }

    @GetMapping("/donations/{id}/recommendations")
    @Operation(summary = "Get AI-recommended NGOs for a donation")
    public ResponseEntity<ApiResponse<List<NgoMatchRecommendationResponse>>> getNgoRecommendations(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(aiMatchingService.getRecommendationsForDonation(id)));
    }

    @PostMapping("/donations/{id}/confirm-match/{ngoId}")
    @Operation(summary = "Donor confirms recommended NGO match")
    public ResponseEntity<ApiResponse<Void>> confirmMatch(@PathVariable Long id, @PathVariable Long ngoId) {
        User donor = authService.getCurrentAuthenticatedUser();
        aiMatchingService.confirmRecommendedNgo(id, ngoId, donor);
        return ResponseEntity.ok(ApiResponse.ok("Recommended NGO match confirmed and notified", null));
    }

    @GetMapping("/demand-predictions")
    @Operation(summary = "Get AI food demand predictions by area")
    public ResponseEntity<ApiResponse<List<DemandPredictionResponse>>> getDemandPredictions() {
        return ResponseEntity.ok(ApiResponse.ok(aiDemandService.getDemandPredictions()));
    }
}
