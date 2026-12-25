package com.foodbridge.entity;

import com.foodbridge.entity.enums.FoodCategory;
import com.foodbridge.entity.enums.StorageCondition;
import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "recurring_schedules")
public class RecurringSchedule {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "donor_id", nullable = false)
    private User donor;

    @Column(nullable = false)
    private String title;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private FoodCategory foodCategory = FoodCategory.COOKED_FOOD;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private StorageCondition storageCondition = StorageCondition.HOT_HELD;

    private int numberOfServings = 40;
    private double estimatedWeightKg = 16.0;
    private String daysOfWeek = "MON, WED, FRI";
    private String pickupTime = "21:30";
    private String pickupAddress = "12 Marine Drive, Mumbai";
    private double latitude = 18.9256;
    private double longitude = 72.8242;
    private boolean active = true;
    private Instant createdAt = Instant.now();

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public User getDonor() { return donor; }
    public void setDonor(User donor) { this.donor = donor; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public FoodCategory getFoodCategory() { return foodCategory; }
    public void setFoodCategory(FoodCategory foodCategory) { this.foodCategory = foodCategory; }

    public StorageCondition getStorageCondition() { return storageCondition; }
    public void setStorageCondition(StorageCondition storageCondition) { this.storageCondition = storageCondition; }

    public int getNumberOfServings() { return numberOfServings; }
    public void setNumberOfServings(int numberOfServings) { this.numberOfServings = numberOfServings; }

    public double getEstimatedWeightKg() { return estimatedWeightKg; }
    public void setEstimatedWeightKg(double estimatedWeightKg) { this.estimatedWeightKg = estimatedWeightKg; }

    public String getDaysOfWeek() { return daysOfWeek; }
    public void setDaysOfWeek(String daysOfWeek) { this.daysOfWeek = daysOfWeek; }

    public String getPickupTime() { return pickupTime; }
    public void setPickupTime(String pickupTime) { this.pickupTime = pickupTime; }

    public String getPickupAddress() { return pickupAddress; }
    public void setPickupAddress(String pickupAddress) { this.pickupAddress = pickupAddress; }

    public double getLatitude() { return latitude; }
    public void setLatitude(double latitude) { this.latitude = latitude; }

    public double getLongitude() { return longitude; }
    public void setLongitude(double longitude) { this.longitude = longitude; }

    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
