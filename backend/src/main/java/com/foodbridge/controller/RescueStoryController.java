package com.foodbridge.controller;

import com.foodbridge.dto.common.ApiResponse;
import com.foodbridge.entity.RescueStory;
import com.foodbridge.entity.RescueStoryComment;
import com.foodbridge.entity.User;
import com.foodbridge.exception.ResourceNotFoundException;
import com.foodbridge.repository.RescueStoryCommentRepository;
import com.foodbridge.repository.RescueStoryRepository;
import com.foodbridge.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/stories")
@Tag(name = "Food Rescue Stories", description = "Community feed for Donors, NGOs, and Volunteers to share rescue stories")
public class RescueStoryController {

    private final RescueStoryRepository storyRepository;
    private final RescueStoryCommentRepository commentRepository;
    private final AuthService authService;

    public RescueStoryController(RescueStoryRepository storyRepository,
                                 RescueStoryCommentRepository commentRepository,
                                 AuthService authService) {
        this.storyRepository = storyRepository;
        this.commentRepository = commentRepository;
        this.authService = authService;
    }

    @GetMapping
    @Operation(summary = "List all food rescue community stories")
    public ResponseEntity<ApiResponse<List<Map<String, Object>>>> getAllStories() {
        List<Map<String, Object>> result = storyRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(this::toMap)
                .collect(Collectors.toList());
        return ResponseEntity.ok(ApiResponse.ok(result));
    }

    @PostMapping
    @Operation(summary = "Publish a new food rescue story")
    public ResponseEntity<ApiResponse<Map<String, Object>>> createStory(@RequestBody Map<String, Object> body) {
        User user = authService.getCurrentAuthenticatedUser();
        String title = String.valueOf(body.getOrDefault("title", "")).trim();
        String description = String.valueOf(body.getOrDefault("description", "")).trim();
        if (title.isEmpty() || description.isEmpty()) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Title and description are required"));
        }

        RescueStory story = new RescueStory();
        story.setAuthorName(user.getFullName());
        story.setAuthorRole(user.getRole().name());
        story.setTitle(title);
        story.setDescription(description);
        story.setImageUrl(String.valueOf(body.getOrDefault("imageUrl", "")).trim());
        story.setLocation(String.valueOf(body.getOrDefault("location", "Mumbai, India")).trim());
        int meals = 0;
        try {
            meals = Integer.parseInt(String.valueOf(body.getOrDefault("mealsRescued", 25)));
        } catch (NumberFormatException ignored) {}
        story.setMealsRescued(Math.max(0, meals));
        story.setCreatedAt(Instant.now());

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Story published", toMap(storyRepository.save(story))));
    }

    @PostMapping("/{id}/like")
    @Operation(summary = "Like a food rescue story")
    public ResponseEntity<ApiResponse<Map<String, Object>>> likeStory(@PathVariable Long id) {
        RescueStory story = storyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Story not found with id: " + id));
        story.setLikesCount(story.getLikesCount() + 1);
        return ResponseEntity.ok(ApiResponse.ok("Story liked", toMap(storyRepository.save(story))));
    }

    @PostMapping("/{id}/comments")
    @Operation(summary = "Add a comment to a food rescue story")
    public ResponseEntity<ApiResponse<Map<String, Object>>> addComment(
            @PathVariable Long id,
            @RequestBody Map<String, String> body) {
        User user = authService.getCurrentAuthenticatedUser();
        RescueStory story = storyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Story not found with id: " + id));

        String content = body.getOrDefault("content", "").trim();
        if (content.isEmpty()) {
            return ResponseEntity.badRequest().body(ApiResponse.error("Comment cannot be empty"));
        }

        RescueStoryComment comment = new RescueStoryComment();
        comment.setStory(story);
        comment.setAuthorName(user.getFullName());
        comment.setContent(content);
        comment.setCreatedAt(Instant.now());
        commentRepository.save(comment);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok("Comment added", toMap(story)));
    }

    private Map<String, Object> toMap(RescueStory s) {
        List<Map<String, Object>> comments = commentRepository.findByStoryIdOrderByCreatedAtAsc(s.getId())
                .stream()
                .map(c -> {
                    Map<String, Object> cm = new LinkedHashMap<>();
                    cm.put("id", c.getId());
                    cm.put("authorName", c.getAuthorName());
                    cm.put("content", c.getContent());
                    cm.put("createdAt", c.getCreatedAt());
                    return cm;
                })
                .collect(Collectors.toList());

        Map<String, Object> map = new LinkedHashMap<>();
        map.put("id", s.getId());
        map.put("authorName", s.getAuthorName());
        map.put("authorRole", s.getAuthorRole());
        map.put("title", s.getTitle());
        map.put("description", s.getDescription());
        map.put("imageUrl", s.getImageUrl());
        map.put("mealsRescued", s.getMealsRescued());
        map.put("location", s.getLocation());
        map.put("likesCount", s.getLikesCount());
        map.put("comments", comments);
        map.put("createdAt", s.getCreatedAt());
        return map;
    }
}
