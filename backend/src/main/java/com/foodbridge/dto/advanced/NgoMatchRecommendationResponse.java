package com.foodbridge.dto.advanced;

import java.util.List;

public class NgoMatchRecommendationResponse {
    private Long ngoId;
    private String ngoName;
    private String city;
    private String address;
    private Double latitude;
    private Double longitude;
    private Double distanceKm;
    private int matchPercentage;
    private boolean confirmedByDonor;
    private List<String> reasons;

    public NgoMatchRecommendationResponse() {}

    public Long getNgoId() { return ngoId; }
    public void setNgoId(Long ngoId) { this.ngoId = ngoId; }

    public String getNgoName() { return ngoName; }
    public void setNgoName(String ngoName) { this.ngoName = ngoName; }

    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }

    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }

    public Double getLatitude() { return latitude; }
    public void setLatitude(Double latitude) { this.latitude = latitude; }

    public Double getLongitude() { return longitude; }
    public void setLongitude(Double longitude) { this.longitude = longitude; }

    public Double getDistanceKm() { return distanceKm; }
    public void setDistanceKm(Double distanceKm) { this.distanceKm = distanceKm; }

    public int getMatchPercentage() { return matchPercentage; }
    public void setMatchPercentage(int matchPercentage) { this.matchPercentage = matchPercentage; }

    public boolean isConfirmedByDonor() { return confirmedByDonor; }
    public void setConfirmedByDonor(boolean confirmedByDonor) { this.confirmedByDonor = confirmedByDonor; }

    public List<String> getReasons() { return reasons; }
    public void setReasons(List<String> reasons) { this.reasons = reasons; }
}
