package com.foodbridge.service;

import com.foodbridge.dto.advanced.NgoMatchRecommendationResponse;
import com.foodbridge.entity.FoodDonation;
import com.foodbridge.entity.OrganizationProfile;
import com.foodbridge.entity.User;
import com.foodbridge.entity.enums.FreshnessStatus;
import com.foodbridge.entity.enums.Role;
import com.foodbridge.entity.enums.VerificationStatus;
import com.foodbridge.exception.ResourceNotFoundException;
import com.foodbridge.exception.UnauthorizedException;
import com.foodbridge.repository.FoodClaimRepository;
import com.foodbridge.repository.FoodDonationRepository;
import com.foodbridge.repository.OrganizationProfileRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class AiMatchingService {

    private final FoodDonationRepository donationRepository;
    private final OrganizationProfileRepository organizationProfileRepository;
    private final FoodClaimRepository claimRepository;
    private final FreshnessService freshnessService;
    private final NotificationService notificationService;

    public AiMatchingService(FoodDonationRepository donationRepository,
                             OrganizationProfileRepository organizationProfileRepository,
                             FoodClaimRepository claimRepository,
                             FreshnessService freshnessService,
                             NotificationService notificationService) {
        this.donationRepository = donationRepository;
        this.organizationProfileRepository = organizationProfileRepository;
        this.claimRepository = claimRepository;
        this.freshnessService = freshnessService;
        this.notificationService = notificationService;
    }

    @Transactional(readOnly = true)
    public List<NgoMatchRecommendationResponse> getRecommendationsForDonation(Long donationId) {
        FoodDonation donation = donationRepository.findById(donationId)
                .orElseThrow(() -> new ResourceNotFoundException("Donation not found with id: " + donationId));

        FreshnessStatus freshness = freshnessService.computeFreshnessStatus(donation);
        List<OrganizationProfile> verifiedNgos = organizationProfileRepository
                .findByVerificationStatus(VerificationStatus.VERIFIED)
                .stream()
                .filter(org -> org.getUser() != null && org.getUser().getRole() == Role.NGO && org.getUser().isActive())
                .collect(Collectors.toList());

        List<NgoMatchRecommendationResponse> results = new ArrayList<>();
        for (OrganizationProfile org : verifiedNgos) {
            User ngoUser = org.getUser();
            double distanceKm = DonationService.calculateHaversineDistance(
                    donation.getLatitude(), donation.getLongitude(),
                    org.getLatitude(), org.getLongitude()
            );

            int score = 15; // Base score for verified NGO
            List<String> reasons = new ArrayList<>();
            reasons.add("Verified NGO shelter");

            // Distance factor (max 40 pts)
            if (distanceKm <= 3.0) {
                score += 40;
                reasons.add(String.format("Very close proximity (%.1f km)", distanceKm));
            } else if (distanceKm <= 8.0) {
                score += 32;
                reasons.add(String.format("Nearby delivery radius (%.1f km)", distanceKm));
            } else if (distanceKm <= 15.0) {
                score += 22;
                reasons.add(String.format("Within regional radius (%.1f km)", distanceKm));
            } else {
                score += 10;
                reasons.add(String.format("Extended distance (%.1f km)", distanceKm));
            }

            // Urgency & freshness factor (max 25 pts)
            if (freshness == FreshnessStatus.URGENT && distanceKm <= 10.0) {
                score += 25;
                reasons.add("Fast dispatch match for urgent expiry window");
            } else if (freshness == FreshnessStatus.CONSUME_SOON) {
                score += 18;
                reasons.add("Well-suited for same-day distribution");
            } else {
                score += 15;
                reasons.add("Optimal freshness window available");
            }

            // Quantity & history fit (max 20 pts)
            long pastClaims = claimRepository.findByNgoIdOrderByClaimedAtDesc(ngoUser.getId()).size();
            if (donation.getNumberOfServings() >= 30) {
                score += (pastClaims > 0 ? 18 : 14);
                reasons.add("Capacity fit for " + donation.getNumberOfServings() + " servings");
            } else {
                score += 16;
                reasons.add("Matches " + donation.getFoodCategory().name().replace('_', ' ').toLowerCase() + " demand");
            }

            int boundedScore = Math.min(99, Math.max(40, score));

            NgoMatchRecommendationResponse rec = new NgoMatchRecommendationResponse();
            rec.setNgoId(ngoUser.getId());
            rec.setNgoName(org.getOrganizationName());
            rec.setCity(org.getCity());
            rec.setAddress(org.getAddress());
            rec.setLatitude(org.getLatitude());
            rec.setLongitude(org.getLongitude());
            rec.setDistanceKm(Math.round(distanceKm * 100.0) / 100.0);
            rec.setMatchPercentage(boundedScore);
            rec.setConfirmedByDonor(
                    donation.isMatchConfirmedByDonor()
                            && ngoUser.getId().equals(donation.getRecommendedNgoId())
            );
            rec.setReasons(reasons);
            results.add(rec);
        }

        return results.stream()
                .sorted(Comparator.comparingInt(NgoMatchRecommendationResponse::getMatchPercentage).reversed()
                        .thenComparingDouble(NgoMatchRecommendationResponse::getDistanceKm))
                .limit(5)
                .collect(Collectors.toList());
    }

    @Transactional
    public void confirmRecommendedNgo(Long donationId, Long ngoId, User donor) {
        FoodDonation donation = donationRepository.findById(donationId)
                .orElseThrow(() -> new ResourceNotFoundException("Donation not found with id: " + donationId));

        if (!donation.getDonor().getId().equals(donor.getId()) && donor.getRole() != Role.ADMIN) {
            throw new UnauthorizedException("Only the donor or an admin can confirm an NGO match");
        }

        OrganizationProfile ngoOrg = organizationProfileRepository.findByUserId(ngoId)
                .orElseThrow(() -> new ResourceNotFoundException("NGO organization not found for user id: " + ngoId));

        donation.setRecommendedNgoId(ngoId);
        donation.setMatchConfirmedByDonor(true);
        donationRepository.save(donation);

        notificationService.createNotification(
                ngoOrg.getUser(),
                "AI Match Recommended for Your NGO",
                "Donor '" + donor.getFullName() + "' confirmed a priority match for '" + donation.getTitle() + "' (" + donation.getNumberOfServings() + " servings).",
                "AI_MATCH_CONFIRMED"
        );
    }
}
