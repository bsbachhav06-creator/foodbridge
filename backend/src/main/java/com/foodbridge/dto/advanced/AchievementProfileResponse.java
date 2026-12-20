package com.foodbridge.dto.advanced;

import com.foodbridge.entity.enums.Role;
import java.time.Instant;
import java.util.List;

public class AchievementProfileResponse {
    private Long userId;
    private String fullName;
    private Role role;
    private int points;
    private int level;
    private int nextLevelPoints;
    private long totalMealsImpacted;
    private long totalDeliveriesOrDonations;
    private double totalWeightKg;
    private double estimatedCo2SavedKg;
    private List<BadgeDto> badges;
    private List<MilestoneDto> milestones;
    private List<ContributionHistoryItem> history;

    public static class BadgeDto {
        private String id;
        private String name;
        private String description;
        private boolean earned;

        public BadgeDto(String id, String name, String description, boolean earned) {
            this.id = id;
            this.name = name;
            this.description = description;
            this.earned = earned;
        }

        public String getId() { return id; }
        public String getName() { return name; }
        public String getDescription() { return description; }
        public boolean isEarned() { return earned; }
    }

    public static class MilestoneDto {
        private String title;
        private long current;
        private long target;
        private boolean completed;

        public MilestoneDto(String title, long current, long target) {
            this.title = title;
            this.current = current;
            this.target = target;
            this.completed = current >= target;
        }

        public String getTitle() { return title; }
        public long getCurrent() { return current; }
        public long getTarget() { return target; }
        public boolean isCompleted() { return completed; }
    }

    public static class ContributionHistoryItem {
        private String title;
        private String type;
        private int pointsAwarded;
        private long meals;
        private Instant timestamp;

        public ContributionHistoryItem(String title, String type, int pointsAwarded, long meals, Instant timestamp) {
            this.title = title;
            this.type = type;
            this.pointsAwarded = pointsAwarded;
            this.meals = meals;
            this.timestamp = timestamp;
        }

        public String getTitle() { return title; }
        public String getType() { return type; }
        public int getPointsAwarded() { return pointsAwarded; }
        public long getMeals() { return meals; }
        public Instant getTimestamp() { return timestamp; }
    }

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }

    public Role getRole() { return role; }
    public void setRole(Role role) { this.role = role; }

    public int getPoints() { return points; }
    public void setPoints(int points) { this.points = points; }

    public int getLevel() { return level; }
    public void setLevel(int level) { this.level = level; }

    public int getNextLevelPoints() { return nextLevelPoints; }
    public void setNextLevelPoints(int nextLevelPoints) { this.nextLevelPoints = nextLevelPoints; }

    public long getTotalMealsImpacted() { return totalMealsImpacted; }
    public void setTotalMealsImpacted(long totalMealsImpacted) { this.totalMealsImpacted = totalMealsImpacted; }

    public long getTotalDeliveriesOrDonations() { return totalDeliveriesOrDonations; }
    public void setTotalDeliveriesOrDonations(long totalDeliveriesOrDonations) { this.totalDeliveriesOrDonations = totalDeliveriesOrDonations; }

    public double getTotalWeightKg() { return totalWeightKg; }
    public void setTotalWeightKg(double totalWeightKg) { this.totalWeightKg = totalWeightKg; }

    public double getEstimatedCo2SavedKg() { return estimatedCo2SavedKg; }
    public void setEstimatedCo2SavedKg(double estimatedCo2SavedKg) { this.estimatedCo2SavedKg = estimatedCo2SavedKg; }

    public List<BadgeDto> getBadges() { return badges; }
    public void setBadges(List<BadgeDto> badges) { this.badges = badges; }

    public List<MilestoneDto> getMilestones() { return milestones; }
    public void setMilestones(List<MilestoneDto> milestones) { this.milestones = milestones; }

    public List<ContributionHistoryItem> getHistory() { return history; }
    public void setHistory(List<ContributionHistoryItem> history) { this.history = history; }
}
