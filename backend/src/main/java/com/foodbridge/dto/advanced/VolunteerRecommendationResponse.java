package com.foodbridge.dto.advanced;

import java.util.List;

public class VolunteerRecommendationResponse {
    private Long volunteerId;
    private String fullName;
    private String phone;
    private boolean availableForPickup;
    private boolean hasActiveTask;
    private Double distanceToPickupKm;
    private long completedDeliveries;
    private int matchScore;
    private List<String> reasons;

    public Long getVolunteerId() { return volunteerId; }
    public void setVolunteerId(Long volunteerId) { this.volunteerId = volunteerId; }

    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public boolean isAvailableForPickup() { return availableForPickup; }
    public void setAvailableForPickup(boolean availableForPickup) { this.availableForPickup = availableForPickup; }

    public boolean isHasActiveTask() { return hasActiveTask; }
    public void setHasActiveTask(boolean hasActiveTask) { this.hasActiveTask = hasActiveTask; }

    public Double getDistanceToPickupKm() { return distanceToPickupKm; }
    public void setDistanceToPickupKm(Double distanceToPickupKm) { this.distanceToPickupKm = distanceToPickupKm; }

    public long getCompletedDeliveries() { return completedDeliveries; }
    public void setCompletedDeliveries(long completedDeliveries) { this.completedDeliveries = completedDeliveries; }

    public int getMatchScore() { return matchScore; }
    public void setMatchScore(int matchScore) { this.matchScore = matchScore; }

    public List<String> getReasons() { return reasons; }
    public void setReasons(List<String> reasons) { this.reasons = reasons; }
}
