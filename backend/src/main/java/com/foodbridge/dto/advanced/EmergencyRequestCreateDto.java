package com.foodbridge.dto.advanced;

import com.foodbridge.entity.enums.FoodCategory;
import com.foodbridge.entity.enums.UrgencyLevel;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.time.Instant;

public class EmergencyRequestCreateDto {
    @NotBlank(message = "Title is required")
    private String title;

    @NotNull(message = "Food category is required")
    private FoodCategory foodCategory;

    @NotNull(message = "Servings needed is required")
    @Min(value = 1, message = "At least 1 serving is required")
    private Integer servingsNeeded;

    @NotNull(message = "Urgency level is required")
    private UrgencyLevel urgencyLevel;

    private String description;

    @NotBlank(message = "Delivery address is required")
    private String deliveryAddress;

    @NotNull(message = "Latitude is required")
    private Double latitude;

    @NotNull(message = "Longitude is required")
    private Double longitude;

    @NotNull(message = "Needed by time is required")
    private Instant neededBy;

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
}
