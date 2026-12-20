package com.foodbridge.service;

import com.foodbridge.dto.advanced.DemandPredictionResponse;
import com.foodbridge.entity.EmergencyFoodRequest;
import com.foodbridge.entity.FoodDonation;
import com.foodbridge.entity.enums.EmergencyRequestStatus;
import com.foodbridge.entity.enums.FoodCategory;
import com.foodbridge.repository.EmergencyFoodRequestRepository;
import com.foodbridge.repository.FoodDonationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class AiDemandService {

    private final FoodDonationRepository donationRepository;
    private final EmergencyFoodRequestRepository emergencyRepository;

    public AiDemandService(FoodDonationRepository donationRepository,
                           EmergencyFoodRequestRepository emergencyRepository) {
        this.donationRepository = donationRepository;
        this.emergencyRepository = emergencyRepository;
    }

    @Transactional(readOnly = true)
    public List<DemandPredictionResponse> getDemandPredictions() {
        List<FoodDonation> allDonations = donationRepository.findAll();
        List<EmergencyFoodRequest> allEmergencies = emergencyRepository.findAll();

        Map<String, List<FoodDonation>> donationsByArea = new HashMap<>();
        for (FoodDonation d : allDonations) {
            String area = extractArea(d.getPickupAddress());
            donationsByArea.computeIfAbsent(area, k -> new ArrayList<>()).add(d);
        }

        Map<String, List<EmergencyFoodRequest>> emergenciesByArea = new HashMap<>();
        for (EmergencyFoodRequest e : allEmergencies) {
            String area = extractArea(e.getDeliveryAddress());
            emergenciesByArea.computeIfAbsent(area, k -> new ArrayList<>()).add(e);
        }

        Set<String> allAreas = new TreeSet<>();
        allAreas.addAll(donationsByArea.keySet());
        allAreas.addAll(emergenciesByArea.keySet());

        List<DemandPredictionResponse> predictions = new ArrayList<>();
        for (String area : allAreas) {
            List<FoodDonation> areaDonations = donationsByArea.getOrDefault(area, Collections.emptyList());
            List<EmergencyFoodRequest> areaEmergencies = emergenciesByArea.getOrDefault(area, Collections.emptyList());

            long openEmergencies = areaEmergencies.stream()
                    .filter(e -> e.getStatus() == EmergencyRequestStatus.OPEN || e.getStatus() == EmergencyRequestStatus.FULFILLED)
                    .count();

            // Determine most needed category from emergencies or donations
            FoodCategory topCategory = areaEmergencies.stream()
                    .collect(Collectors.groupingBy(EmergencyFoodRequest::getFoodCategory, Collectors.counting()))
                    .entrySet().stream()
                    .max(Map.Entry.comparingByValue())
                    .map(Map.Entry::getKey)
                    .orElseGet(() -> areaDonations.stream()
                            .collect(Collectors.groupingBy(FoodDonation::getFoodCategory, Collectors.counting()))
                            .entrySet().stream()
                            .max(Map.Entry.comparingByValue())
                            .map(Map.Entry::getKey)
                            .orElse(FoodCategory.COOKED_FOOD));

            int score = 35 + (int) Math.min(40, openEmergencies * 20) + (int) Math.min(25, areaDonations.size() * 5);
            score = Math.min(98, score);

            String urgency = score >= 75 ? "HIGH" : (score >= 55 ? "MEDIUM" : "STABLE");
            String recommendation = openEmergencies > 0
                    ? "Prioritize " + topCategory.name().replace('_', ' ').toLowerCase() + " donations to " + area + " (" + openEmergencies + " active urgent request(s))."
                    : "Maintain steady supply of " + topCategory.name().replace('_', ' ').toLowerCase() + " in " + area + " based on historical volume.";

            List<String> insights = List.of(
                    areaDonations.size() + " historical donation(s) recorded",
                    openEmergencies + " active emergency request(s) in queue",
                    "Top requested category: " + topCategory.name().replace('_', ' ')
            );

            DemandPredictionResponse resp = new DemandPredictionResponse();
            resp.setArea(area);
            resp.setTopNeededCategory(topCategory);
            resp.setDemandScore(score);
            resp.setHistoricalDonations(areaDonations.size());
            resp.setOpenEmergencyRequests(openEmergencies);
            resp.setUrgencyLevel(urgency);
            resp.setRecommendation(recommendation);
            resp.setInsights(insights);
            predictions.add(resp);
        }

        return predictions.stream()
                .sorted(Comparator.comparingInt(DemandPredictionResponse::getDemandScore).reversed())
                .collect(Collectors.toList());
    }

    private String extractArea(String address) {
        if (address == null || address.isBlank()) return "Mumbai Central";
        String[] parts = address.split(",");
        if (parts.length >= 2) {
            return parts[parts.length - 2].trim();
        }
        return address.trim();
    }
}
