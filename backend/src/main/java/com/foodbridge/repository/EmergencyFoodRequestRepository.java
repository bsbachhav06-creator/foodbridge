package com.foodbridge.repository;

import com.foodbridge.entity.EmergencyFoodRequest;
import com.foodbridge.entity.enums.EmergencyRequestStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface EmergencyFoodRequestRepository extends JpaRepository<EmergencyFoodRequest, Long> {
    List<EmergencyFoodRequest> findAllByOrderByCreatedAtDesc();
    List<EmergencyFoodRequest> findByStatusOrderByNeededByAsc(EmergencyRequestStatus status);
    List<EmergencyFoodRequest> findByNgoIdOrderByCreatedAtDesc(Long ngoId);
    long countByStatus(EmergencyRequestStatus status);
}
