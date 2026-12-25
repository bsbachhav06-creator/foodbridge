package com.foodbridge.repository;

import com.foodbridge.entity.RescueStory;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface RescueStoryRepository extends JpaRepository<RescueStory, Long> {
    List<RescueStory> findAllByOrderByCreatedAtDesc();
}
