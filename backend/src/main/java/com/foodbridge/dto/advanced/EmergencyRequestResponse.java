package com.foodbridge.dto.advanced;

import com.foodbridge.entity.enums.EmergencyRequestStatus;
import com.foodbridge.entity.enums.FoodCategory;
import com.foodbridge.entity.enums.UrgencyLevel;
import java.time.Instant;

public class EmergencyRequestResponse {
    private Long id;
    private Long ngoId;
    private String ngoName;
    private String ngoPhone;
    private String title;
    private FoodCategory foodCategory;
    private Integer servingsNeeded;
    private UrgencyLevel urgencyLevel;
    private String description;
    private String deliveryAddress;
    private Double latitude;
    private Double longitude;
    private Instant neededBy;
    private EmergencyRequestStatus status;
    private Long fulfilledByDonorId;
    private String fulfilledByDonorName;
    private Long assignedVolunteerId;
    private String assignedVolunteerName;
    private Instant createdAt;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getNgoId() { return ngoId; }
    public void setNgoId(Long ngoId) { this.ngoId = ngoId; }

    public String getNgoName() { return ngoName; }
    public void setNgoName(String ngoName) { this.ngoName = ngoName; }

    public String getNgoPhone() { return ngoPhone; }
    public void setNgoPhone(String ngoPhone) { this.ngoPhone = ngoPhone; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public FoodCategory getFoodCategory() { return foodCategory; }
    public void setFoodCategory(FoodCategory foodCategory) { this.foodCategory = foodCategory; }

    public Integer getServingsNeeded() { return servingsNeeded; }
    public void setServingsNeeded(Integer servingsNeeded) { this.servingsNeeded = servingsNeeded; }

    public UrgencyLevel getUrgencyLevel() { return urgencyLevel; }
    public void setUrgencyLevel(UrgencyLevel urgencyLevel) { this.urgencyLevel = urgencyLevel; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getDeliveryAddress() { return deliveryAddress; }
    public void setDeliveryAddress(String deliveryAddress) { this.deliveryAddress = deliveryAddress; }

    public Double getLatitude() { return latitude; }
    public void setLatitude(Double latitude) { this.latitude = latitude; }

    public Double getLongitude() { return longitude; }
    public void setLongitude(Double longitude) { this.longitude = longitude; }

    public Instant getNeededBy() { return neededBy; }
    public void setNeededBy(Instant neededBy) { this.neededBy = neededBy; }

    public EmergencyRequestStatus getStatus() { return status; }
    public void setStatus(EmergencyRequestStatus status) { this.status = status; }

    public Long getFulfilledByDonorId() { return fulfilledByDonorId; }
    public void setFulfilledByDonorId(Long fulfilledByDonorId) { this.fulfilledByDonorId = fulfilledByDonorId; }

    public String getFulfilledByDonorName() { return fulfilledByDonorName; }
    public void setFulfilledByDonorName(String fulfilledByDonorName) { this.fulfilledByDonorName = fulfilledByDonorName; }

    public Long getAssignedVolunteerId() { return assignedVolunteerId; }
    public void setAssignedVolunteerId(Long assignedVolunteerId) { this.assignedVolunteerId = assignedVolunteerId; }

    public String getAssignedVolunteerName() { return assignedVolunteerName; }
    public void setAssignedVolunteerName(String assignedVolunteerName) { this.assignedVolunteerName = assignedVolunteerName; }

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
