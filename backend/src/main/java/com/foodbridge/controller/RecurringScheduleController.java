package com.foodbridge.controller;

import com.foodbridge.dto.common.ApiResponse;
import com.foodbridge.dto.donation.CreateDonationRequest;
import com.foodbridge.dto.donation.DonationResponse;
import com.foodbridge.entity.RecurringSchedule;
import com.foodbridge.entity.User;
import com.foodbridge.entity.enums.FoodCategory;
import com.foodbridge.entity.enums.StorageCondition;
import com.foodbridge.exception.ResourceNotFoundException;
import com.foodbridge.repository.RecurringScheduleRepository;
import com.foodbridge.service.AuthService;
import com.foodbridge.service.DonationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/schedules")
@Tag(name = "Recurring Surplus Schedules", description = "Predictive recurring donation schedules for kitchens & hotels")
public class RecurringScheduleController {

    private final RecurringScheduleRepository scheduleRepository;
    private final AuthService authService;
    private final DonationService donationService;

    public RecurringScheduleController(RecurringScheduleRepository scheduleRepository,
                                       AuthService authService,
                                       DonationService donationService) {
        this.scheduleRepository = scheduleRepository;
        this.authService = authService;
        this.donationService = donationService;
    }

    @GetMapping("/my")
    @Operation(summary = "Get recurring surplus schedules for current donor")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getMySchedules() {
        User donor = authService.getCurrentAuthenticatedUser();
        List<Map<String, Object>> list = scheduleRepository.findByDonorIdOrderByCreatedAtDesc(donor.getId())
                .stream()
                .map(this::toMap)
                .collect(Collectors.toList());
        return ResponseEntity.ok(ApiResponse.ok(list));
    }

    @PostMapping
    @Operation(summary = "Create a recurring surplus pickup schedule")
    public ResponseEntity<ApiResponse<Map<String, Object>>> createSchedule(@RequestBody Map<String, Object> body) {
        User donor = authService.getCurrentAuthenticatedUser();
        RecurringSchedule rs = new RecurringSchedule();
        rs.setDonor(donor);
        rs.setTitle(String.valueOf(body.getOrDefault("title", "Evening Kitchen Surplus")));
        rs.setFoodCategory(FoodCategory.valueOf(String.valueOf(body.getOrDefault("foodCategory", "COOKED_FOOD"))));
        rs.setStorageCondition(StorageCondition.valueOf(String.valueOf(body.getOrDefault("storageCondition", "HOT_HELD"))));
        rs.setNumberOfServings(Integer.parseInt(String.valueOf(body.getOrDefault("numberOfServings", 40))));
        rs.setEstimatedWeightKg(Double.parseDouble(String.valueOf(body.getOrDefault("estimatedWeightKg", 15.0))));
        rs.setDaysOfWeek(String.valueOf(body.getOrDefault("daysOfWeek", "MON, WED, FRI")));
        rs.setPickupTime(String.valueOf(body.getOrDefault("pickupTime", "21:30")));
        rs.setPickupAddress(String.valueOf(body.getOrDefault("pickupAddress",
                donor.getOrganizationProfile() != null ? donor.getOrganizationProfile().getAddress() : "Mumbai")));
        rs.setLatitude(donor.getOrganizationProfile() != null && donor.getOrganizationProfile().getLatitude() != null
                ? donor.getOrganizationProfile().getLatitude() : 19.0596);
        rs.setLongitude(donor.getOrganizationProfile() != null && donor.getOrganizationProfile().getLongitude() != null
                ? donor.getOrganizationProfile().getLongitude() : 72.8295);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Recurring schedule created", toMap(scheduleRepository.save(rs))));
    }

    @PostMapping("/{id}/trigger-now")
    @Operation(summary = "Immediately publish a live surplus donation from a recurring schedule")
    public ResponseEntity<ApiResponse<DonationResponse>> triggerNow(@PathVariable Long id) {
        User donor = authService.getCurrentAuthenticatedUser();
        RecurringSchedule rs = scheduleRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Schedule not found with id: " + id));

        CreateDonationRequest req = new CreateDonationRequest();
        req.setTitle(rs.getTitle() + " (Scheduled)");
        req.setFoodCategory(rs.getFoodCategory());
        req.setDescription("Published automatically from recurring kitchen schedule (" + rs.getDaysOfWeek() + " at " + rs.getPickupTime() + ")");
        req.setVegetarian(true);
        req.setAllergenInformation("Standard kitchen allergens — verify label on pickup");
        req.setNumberOfServings(rs.getNumberOfServings());
        req.setEstimatedWeightKg(rs.getEstimatedWeightKg());
        Instant now = Instant.now();
        req.setPreparedAt(now.minus(30, ChronoUnit.MINUTES));
        req.setPickupStartTime(now);
        req.setExpiresAt(now.plus(5, ChronoUnit.HOURS));
        req.setPickupAddress(rs.getPickupAddress());
        req.setLatitude(rs.getLatitude());
        req.setLongitude(rs.getLongitude());
        req.setStorageCondition(rs.getStorageCondition());

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Scheduled donation published live", donationService.createDonation(req, donor)));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a recurring schedule")
    public ResponseEntity<ApiResponse<Void>> deleteSchedule(@PathVariable Long id) {
        scheduleRepository.deleteById(id);
        return ResponseEntity.ok(ApiResponse.ok("Schedule removed", null));
    }

    private Map<String, Object> toMap(RecurringSchedule r) {
        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", r.getId());
        map.put("title", r.getTitle());
        map.put("foodCategory", r.getFoodCategory().name());
        map.put("storageCondition", r.getStorageCondition().name());
        map.put("numberOfServings", r.getNumberOfServings());
        map.put("estimatedWeightKg", r.getEstimatedWeightKg());
        map.put("daysOfWeek", r.getDaysOfWeek());
        map.put("pickupTime", r.getPickupTime());
        map.put("pickupAddress", r.getPickupAddress());
        map.put("active", r.isActive());
        return map;
    }
}
