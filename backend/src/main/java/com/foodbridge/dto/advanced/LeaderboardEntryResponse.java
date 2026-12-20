package com.foodbridge.dto.advanced;

import com.foodbridge.entity.enums.Role;

public class LeaderboardEntryResponse {
    private int rank;
    private Long userId;
    private String fullName;
    private String organizationName;
    private Role role;
    private int points;
    private long completedCount;
    private long mealsImpacted;
    private String topBadge;

    public int getRank() { return rank; }
    public void setRank(int rank) { this.rank = rank; }

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }

    public String getOrganizationName() { return organizationName; }
    public void setOrganizationName(String organizationName) { this.organizationName = organizationName; }

    public Role getRole() { return role; }
    public void setRole(Role role) { this.role = role; }

    public int getPoints() { return points; }
    public void setPoints(int points) { this.points = points; }

    public long getCompletedCount() { return completedCount; }
    public void setCompletedCount(long completedCount) { this.completedCount = completedCount; }

    public long getMealsImpacted() { return mealsImpacted; }
    public void setMealsImpacted(long mealsImpacted) { this.mealsImpacted = mealsImpacted; }

    public String getTopBadge() { return topBadge; }
    public void setTopBadge(String topBadge) { this.topBadge = topBadge; }
}
