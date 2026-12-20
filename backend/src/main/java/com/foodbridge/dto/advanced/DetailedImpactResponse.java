package com.foodbridge.dto.advanced;

import java.util.List;
import java.util.Map;

public class DetailedImpactResponse {
    private long totalDeliveries;
    private long mealsDistributed;
    private double foodWastePreventedKg;
    private double co2EmissionsAvoidedKg;
    private double waterSavedLiters;
    private Map<String, Double> assumptions;
    private Map<String, Long> categoryBreakdown;
    private List<MapPointDto> mapPoints;

    public static class MapPointDto {
        private Long id;
        private String type; // DONATION, NGO, EMERGENCY
        private String title;
        private String subtitle;
        private String status;
        private Double latitude;
        private Double longitude;

        public MapPointDto(Long id, String type, String title, String subtitle, String status, Double latitude, Double longitude) {
            this.id = id;
            this.type = type;
            this.title = title;
            this.subtitle = subtitle;
            this.status = status;
            this.latitude = latitude;
            this.longitude = longitude;
        }

        public Long getId() { return id; }
        public String getType() { return type; }
        public String getTitle() { return title; }
        public String getSubtitle() { return subtitle; }
        public String getStatus() { return status; }
        public Double getLatitude() { return latitude; }
        public Double getLongitude() { return longitude; }
    }

    public long getTotalDeliveries() { return totalDeliveries; }
    public void setTotalDeliveries(long totalDeliveries) { this.totalDeliveries = totalDeliveries; }

    public long getMealsDistributed() { return mealsDistributed; }
    public void setMealsDistributed(long mealsDistributed) { this.mealsDistributed = mealsDistributed; }

    public double getFoodWastePreventedKg() { return foodWastePreventedKg; }
    public void setFoodWastePreventedKg(double foodWastePreventedKg) { this.foodWastePreventedKg = foodWastePreventedKg; }

    public double getCo2EmissionsAvoidedKg() { return co2EmissionsAvoidedKg; }
    public void setCo2EmissionsAvoidedKg(double co2EmissionsAvoidedKg) { this.co2EmissionsAvoidedKg = co2EmissionsAvoidedKg; }

    public double getWaterSavedLiters() { return waterSavedLiters; }
    public void setWaterSavedLiters(double waterSavedLiters) { this.waterSavedLiters = waterSavedLiters; }

    public Map<String, Double> getAssumptions() { return assumptions; }
    public void setAssumptions(Map<String, Double> assumptions) { this.assumptions = assumptions; }

    public Map<String, Long> getCategoryBreakdown() { return categoryBreakdown; }
    public void setCategoryBreakdown(Map<String, Long> categoryBreakdown) { this.categoryBreakdown = categoryBreakdown; }

    public List<MapPointDto> getMapPoints() { return mapPoints; }
    public void setMapPoints(List<MapPointDto> mapPoints) { this.mapPoints = mapPoints; }
}
