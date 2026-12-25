package com.foodbridge.service;

import com.foodbridge.dto.advanced.VolunteerRecommendationResponse;
import com.foodbridge.entity.FoodClaim;
import com.foodbridge.entity.PickupAssignment;
import com.foodbridge.entity.User;
import com.foodbridge.entity.enums.PickupStatus;
import com.foodbridge.entity.enums.Role;
import com.foodbridge.exception.ResourceNotFoundException;
import com.foodbridge.repository.FoodClaimRepository;
import com.foodbridge.repository.PickupAssignmentRepository;
import com.foodbridge.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class SmartVolunteerService {

    private final UserRepository userRepository;
    private final FoodClaimRepository claimRepository;
    private final PickupAssignmentRepository assignmentRepository;

    public SmartVolunteerService(UserRepository userRepository,
                                 FoodClaimRepository claimRepository,
                                 PickupAssignmentRepository assignmentRepository) {
        this.userRepository = userRepository;
        this.claimRepository = claimRepository;
        this.assignmentRepository = assignmentRepository;
    }

    @Transactional(readOnly = true)
    public List<VolunteerRecommendationResponse> getRecommendedVolunteers(Long claimId) {
        FoodClaim claim = claimRepository.findById(claimId)
                .orElseThrow(() -> new ResourceNotFoundException("Claim not found with id: " + claimId));

        double pickupLat = claim.getDonation().getLatitude();
        double pickupLng = claim.getDonation().getLongitude();

        List<User> volunteers = userRepository.findByRoleAndActiveTrue(Role.VOLUNTEER);
        List<VolunteerRecommendationResponse> results = new ArrayList<>();

        for (User v : volunteers) {
            boolean hasActiveTask = assignmentRepository.existsByVolunteerIdAndStatusIn(
                    v.getId(), Arrays.asList(PickupStatus.ACCEPTED, PickupStatus.PICKED_UP)
            );
            long completedDeliveries = assignmentRepository.findByVolunteerIdOrderByAcceptedAtDesc(v.getId())
                    .stream().filter(a -> a.getStatus() == PickupStatus.DELIVERED).count();

            Double distanceKm = null;
            if (v.getCurrentLatitude() != null && v.getCurrentLongitude() != null) {
                distanceKm = Math.round(DonationService.calculateHaversineDistance(
                        pickupLat, pickupLng, v.getCurrentLatitude(), v.getCurrentLongitude()
                ) * 100.0) / 100.0;
            }

            int score = 30;
            List<String> reasons = new ArrayList<>();
            if (v.isAvailableForPickup() && !hasActiveTask) {
                score += 35;
                reasons.add("Available immediately with no active task");
            } else if (hasActiveTask) {
                score -= 20;
                reasons.add("Currently on an active delivery");
            }

            if (distanceKm != null) {
                if (distanceKm <= 5.0) {
                    score += 25;
                    reasons.add(String.format("Only %.1f km from pickup", distanceKm));
                } else if (distanceKm <= 12.0) {
                    score += 15;
                    reasons.add(String.format("%.1f km from pickup", distanceKm));
                } else {
                    score += 5;
                    reasons.add(String.format("%.1f km away", distanceKm));
                }
            } else {
                score += 10;
                reasons.add("Ready for city-wide dispatch");
            }

            if (completedDeliveries > 0) {
                score += Math.min(10, (int) completedDeliveries * 3);
                reasons.add(completedDeliveries + " verified delivery(s) completed");
            }

            if (v.getEquipmentType() != null && !"NONE".equalsIgnoreCase(v.getEquipmentType())) {
                score += 12;
                reasons.add("Cold-chain equipped (" + v.getEquipmentType().replace("_", " ").toLowerCase() + ")");
            }

            VolunteerRecommendationResponse rec = new VolunteerRecommendationResponse();
            rec.setVolunteerId(v.getId());
            rec.setFullName(v.getFullName());
            rec.setPhone(v.getPhone());
            rec.setAvailableForPickup(v.isAvailableForPickup());
            rec.setHasActiveTask(hasActiveTask);
            rec.setDistanceToPickupKm(distanceKm);
            rec.setCompletedDeliveries(completedDeliveries);
            rec.setMatchScore(Math.min(99, Math.max(15, score)));
            rec.setReasons(reasons);
            results.add(rec);
        }

        return results.stream()
                .sorted(Comparator.comparingInt(VolunteerRecommendationResponse::getMatchScore).reversed())
                .collect(Collectors.toList());
    }

    @Transactional
    public User updateAvailability(User volunteer, boolean available) {
        volunteer.setAvailableForPickup(available);
        return userRepository.save(volunteer);
    }

    @Transactional
    public User updateEquipment(User volunteer, String equipmentType) {
        volunteer.setEquipmentType(equipmentType);
        return userRepository.save(volunteer);
    }
}
