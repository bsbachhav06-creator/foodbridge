package com.foodbridge.controller;

import com.foodbridge.dto.advanced.AchievementProfileResponse;
import com.foodbridge.dto.advanced.LeaderboardEntryResponse;
import com.foodbridge.dto.common.ApiResponse;
import com.foodbridge.entity.User;
import com.foodbridge.service.AuthService;
import com.foodbridge.service.GamificationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/gamification")
@Tag(name = "Gamification", description = "Leaderboards, points, badges, and contributor milestones")
public class GamificationController {

    private final GamificationService gamificationService;
    private final AuthService authService;

    public GamificationController(GamificationService gamificationService, AuthService authService) {
        this.gamificationService = gamificationService;
        this.authService = authService;
    }

    @GetMapping("/leaderboard")
    @Operation(summary = "Get top contributors leaderboard")
    public ResponseEntity<ApiResponse<List<LeaderboardEntryResponse>>> getLeaderboard() {
        return ResponseEntity.ok(ApiResponse.ok(gamificationService.getLeaderboard()));
    }

    @GetMapping("/profile")
    @Operation(summary = "Get current user's achievement profile, badges, and history")
    public ResponseEntity<ApiResponse<AchievementProfileResponse>> getMyProfile() {
        User user = authService.getCurrentAuthenticatedUser();
        return ResponseEntity.ok(ApiResponse.ok(gamificationService.getAchievementProfile(user)));
    }
}
