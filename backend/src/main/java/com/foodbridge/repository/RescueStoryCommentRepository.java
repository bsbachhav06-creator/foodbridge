package com.foodbridge.repository;

import com.foodbridge.entity.RescueStoryComment;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface RescueStoryCommentRepository extends JpaRepository<RescueStoryComment, Long> {
    List<RescueStoryComment> findByStoryIdOrderByCreatedAtAsc(Long storyId);
}
