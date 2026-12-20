package com.foodbridge.dto.donation;

import com.foodbridge.entity.enums.DonationStatus;
import com.foodbridge.entity.enums.FoodCategory;
import com.foodbridge.entity.enums.FreshnessStatus;
import com.foodbridge.entity.enums.StorageCondition;
import java.time.Instant;

public class DonationResponse {

    private Long id;
    private Long donorId;
    private String donorName;
    private String donorPhone;
    private String donorOrganizationName;
    private String title;
    private FoodCategory foodCategory;
    private String description;
    private boolean vegetarian;
    private String allergenInformation;
    private Integer numberOfServings;
    private Double estimatedWeightKg;
    private Instant preparedAt;
    private Instant pickupStartTime;
    private Instant expiresAt;
    private String pickupAddress;
    private Double latitude;
    private Double longitude;
    private String imagePath;
    private String specialInstructions;
    private DonationStatus status;
    private Instant createdAt;
    private Instant updatedAt;

    // Optional claim / assignment details
    private Long claimId;
    private Long ngoId;
    private String ngoName;
    private String ngoPhone;
    private Long assignmentId;
    private Long volunteerId;
    private String volunteerName;
    private String volunteerPhone;

    // Optional distance calculation
    private Double distanceKm;

    // Smart Freshness & Safety Tracking
    private StorageCondition storageCondition;
    private FreshnessStatus freshnessStatus;
    private Long remainingMinutes;
    private Integer recommendedWindowHours;
    private String safetyDisclaimer;
    private boolean safetyFlagged;
    private String safetyFlagReason;

    // AI Matching
    private Long recommendedNgoId;
    private boolean matchConfirmedByDonor;

    public DonationResponse() {
    }

    // Getters and Setters
    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getDonorId() {
        return donorId;
    }

    public void setDonorId(Long donorId) {
        this.donorId = donorId;
    }

    public String getDonorName() {
        return donorName;
    }

    public void setDonorName(String donorName) {
        this.donorName = donorName;
    }

    public String getDonorPhone() {
        return donorPhone;
    }

    public void setDonorPhone(String donorPhone) {
        this.donorPhone = donorPhone;
    }

    public String getDonorOrganizationName() {
        return donorOrganizationName;
    }

    public void setDonorOrganizationName(String donorOrganizationName) {
        this.donorOrganizationName = donorOrganizationName;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public FoodCategory getFoodCategory() {
        return foodCategory;
    }

    public void setFoodCategory(FoodCategory foodCategory) {
        this.foodCategory = foodCategory;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public boolean isVegetarian() {
        return vegetarian;
    }

    public void setVegetarian(boolean vegetarian) {
        this.vegetarian = vegetarian;
    }

    public String getAllergenInformation() {
        return allergenInformation;
    }

    public void setAllergenInformation(String allergenInformation) {
        this.allergenInformation = allergenInformation;
    }

    public Integer getNumberOfServings() {
        return numberOfServings;
    }

    public void setNumberOfServings(Integer numberOfServings) {
        this.numberOfServings = numberOfServings;
    }

    public Double getEstimatedWeightKg() {
        return estimatedWeightKg;
    }

    public void setEstimatedWeightKg(Double estimatedWeightKg) {
        this.estimatedWeightKg = estimatedWeightKg;
    }

    public Instant getPreparedAt() {
        return preparedAt;
    }

    public void setPreparedAt(Instant preparedAt) {
        this.preparedAt = preparedAt;
    }

    public Instant getPickupStartTime() {
        return pickupStartTime;
    }

    public void setPickupStartTime(Instant pickupStartTime) {
        this.pickupStartTime = pickupStartTime;
    }

    public Instant getExpiresAt() {
        return expiresAt;
    }

    public void setExpiresAt(Instant expiresAt) {
        this.expiresAt = expiresAt;
    }

    public String getPickupAddress() {
        return pickupAddress;
    }

    public void setPickupAddress(String pickupAddress) {
        this.pickupAddress = pickupAddress;
    }

    public Double getLatitude() {
        return latitude;
    }

    public void setLatitude(Double latitude) {
        this.latitude = latitude;
    }

    public Double getLongitude() {
        return longitude;
    }

    public void setLongitude(Double longitude) {
        this.longitude = longitude;
    }

    public String getImagePath() {
        return imagePath;
    }

    public void setImagePath(String imagePath) {
        this.imagePath = imagePath;
    }

    public String getSpecialInstructions() {
        return specialInstructions;
    }

    public void setSpecialInstructions(String specialInstructions) {
        this.specialInstructions = specialInstructions;
    }

    public DonationStatus getStatus() {
        return status;
    }

    public void setStatus(DonationStatus status) {
        this.status = status;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(Instant createdAt) {
        this.createdAt = createdAt;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(Instant updatedAt) {
        this.updatedAt = updatedAt;
    }

    public Long getClaimId() {
        return claimId;
    }

    public void setClaimId(Long claimId) {
        this.claimId = claimId;
    }

    public Long getNgoId() {
        return ngoId;
    }

    public void setNgoId(Long ngoId) {
        this.ngoId = ngoId;
    }

    public String getNgoName() {
        return ngoName;
    }

    public void setNgoName(String ngoName) {
        this.ngoName = ngoName;
    }

    public String getNgoPhone() {
        return ngoPhone;
    }

    public void setNgoPhone(String ngoPhone) {
        this.ngoPhone = ngoPhone;
    }

    public Long getAssignmentId() {
        return assignmentId;
    }

    public void setAssignmentId(Long assignmentId) {
        this.assignmentId = assignmentId;
    }

    public Long getVolunteerId() {
        return volunteerId;
    }

    public void setVolunteerId(Long volunteerId) {
        this.volunteerId = volunteerId;
    }

    public String getVolunteerName() {
        return volunteerName;
    }

    public void setVolunteerName(String volunteerName) {
        this.volunteerName = volunteerName;
    }

    public String getVolunteerPhone() {
        return volunteerPhone;
    }

    public void setVolunteerPhone(String volunteerPhone) {
        this.volunteerPhone = volunteerPhone;
    }

    public Double getDistanceKm() {
        return distanceKm;
    }

    public void setDistanceKm(Double distanceKm) {
        this.distanceKm = distanceKm;
    }

    public StorageCondition getStorageCondition() { return storageCondition; }
    public void setStorageCondition(StorageCondition storageCondition) { this.storageCondition = storageCondition; }

    public FreshnessStatus getFreshnessStatus() { return freshnessStatus; }
    public void setFreshnessStatus(FreshnessStatus freshnessStatus) { this.freshnessStatus = freshnessStatus; }

    public Long getRemainingMinutes() { return remainingMinutes; }
    public void setRemainingMinutes(Long remainingMinutes) { this.remainingMinutes = remainingMinutes; }

    public Integer getRecommendedWindowHours() { return recommendedWindowHours; }
    public void setRecommendedWindowHours(Integer recommendedWindowHours) { this.recommendedWindowHours = recommendedWindowHours; }

    public String getSafetyDisclaimer() { return safetyDisclaimer; }
    public void setSafetyDisclaimer(String safetyDisclaimer) { this.safetyDisclaimer = safetyDisclaimer; }

    public boolean isSafetyFlagged() { return safetyFlagged; }
    public void setSafetyFlagged(boolean safetyFlagged) { this.safetyFlagged = safetyFlagged; }

    public String getSafetyFlagReason() { return safetyFlagReason; }
    public void setSafetyFlagReason(String safetyFlagReason) { this.safetyFlagReason = safetyFlagReason; }

    public Long getRecommendedNgoId() { return recommendedNgoId; }
    public void setRecommendedNgoId(Long recommendedNgoId) { this.recommendedNgoId = recommendedNgoId; }

    public boolean isMatchConfirmedByDonor() { return matchConfirmedByDonor; }
    public void setMatchConfirmedByDonor(boolean matchConfirmedByDonor) { this.matchConfirmedByDonor = matchConfirmedByDonor; }
}
