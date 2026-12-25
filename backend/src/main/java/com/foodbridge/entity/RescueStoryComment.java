package com.foodbridge.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "rescue_story_comments")
public class RescueStoryComment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "story_id", nullable = false)
    private RescueStory story;

    @Column(nullable = false)
    private String authorName;

    @Column(nullable = false, length = 600)
    private String content;

    @Column(nullable = false)
    private Instant createdAt = Instant.now();

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public RescueStory getStory() { return story; }
    public void setStory(RescueStory story) { this.story = story; }

    public String getAuthorName() { return authorName; }
    public void setAuthorName(String authorName) { this.authorName = authorName; }

    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
