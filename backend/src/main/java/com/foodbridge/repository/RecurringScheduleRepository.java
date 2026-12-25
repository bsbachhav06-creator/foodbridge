package com.foodbridge.repository;

import com.foodbridge.entity.RecurringSchedule;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface RecurringScheduleRepository extends JpaRepository<RecurringSchedule, Long> {
    List<RecurringSchedule> findByDonorIdOrderByCreatedAtDesc(Long donorId);
}
