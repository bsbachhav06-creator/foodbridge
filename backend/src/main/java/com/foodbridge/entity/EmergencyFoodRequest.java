package com.foodbridge.entity;

import com.foodbridge.entity.enums.EmergencyRequestStatus;
import com.foodbridge.entity.enums.FoodCategory;
import com.foodbridge.entity.enums.UrgencyLevel;
import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "emergency_food_requests", indexes = {
    @Index(name = "idx_emergency_status", columnList = "status"),
    @Index(name = "idx_emergency_urgency", columnList = "urgencyLevel"),
    @Index(name = "idx_emergency_ngo", columnList = "ngo_id")
})
public class EmergencyFoodRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "ngo_id", nullable = false)
    private User ngo;

    @Column(nullable = false, length = 160)
    private String title;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private FoodCategory foodCategory;

    @Column(nullable = false)
    private Integer servingsNeeded;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private UrgencyLevel urgencyLevel = UrgencyLevel.HIGH;

    @Column(length = 1000)
    private String description;

    @Column(nullable = false, length = 255)
    private String deliveryAddress;

    @Column(nullable = false)
    private Double latitude;

    @Column(nullable = false)
    private Double longitude;

    @Column(nullable = false)
    private Instant neededBy;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private EmergencyRequestStatus status = EmergencyRequestStatus.OPEN;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "fulfilled_by_donor_id")
    private User fulfilledByDonor;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "assigned_volunteer_id")
    private User assignedVolunteer;

    @Column(nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    @Column(nullable = false)
    private Instant updatedAt = Instant.now();

    public EmergencyFoodRequest() {
    }

    @PrePersist
    protected void onCreate() {
        this.createdAt = Instant.now();
        this.updatedAt = Instant.now();
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = Instant.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public User getNgo() { return ngo; }
    public void setNgo(User ngo) { this.ngo = ngo; }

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

    public User getFulfilledByDonor() { return fulfilledByDonor; }
    public void setFulfilledByDonor(User fulfilledByDonor) { this.fulfilledByDonor = fulfilledByDonor; }

    public User getAssignedVolunteer() { return assignedVolunteer; }
    public void setAssignedVolunteer(User assignedVolunteer) { this.assignedVolunteer = assignedVolunteer; }

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }

    public Instant getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(Instant updatedAt) { this.updatedAt = updatedAt; }
}
