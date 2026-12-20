package com.foodbridge.dto.advanced;

import com.foodbridge.entity.enums.FoodCategory;
import java.util.List;

public class DemandPredictionResponse {
    private String area;
    private FoodCategory topNeededCategory;
    private int demandScore; // 0-100
    private long historicalDonations;
    private long openEmergencyRequests;
    private String urgencyLevel;
    private String recommendation;
    private List<String> insights;

    public DemandPredictionResponse() {}

    public String getArea() { return area; }
    public void setArea(String area) { this.area = area; }

    public FoodCategory getTopNeededCategory() { return topNeededCategory; }
    public void setTopNeededCategory(FoodCategory topNeededCategory) { this.topNeededCategory = topNeededCategory; }

    public int getDemandScore() { return demandScore; }
    public void setDemandScore(int demandScore) { this.demandScore = demandScore; }

    public long getHistoricalDonations() { return historicalDonations; }
    public void setHistoricalDonations(long historicalDonations) { this.historicalDonations = historicalDonations; }

    public long getOpenEmergencyRequests() { return openEmergencyRequests; }
    public void setOpenEmergencyRequests(long openEmergencyRequests) { this.openEmergencyRequests = openEmergencyRequests; }

    public String getUrgencyLevel() { return urgencyLevel; }
    public void setUrgencyLevel(String urgencyLevel) { this.urgencyLevel = urgencyLevel; }

    public String getRecommendation() { return recommendation; }
    public void setRecommendation(String recommendation) { this.recommendation = recommendation; }

    public List<String> getInsights() { return insights; }
    public void setInsights(List<String> insights) { this.insights = insights; }
}
