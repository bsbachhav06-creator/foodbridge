package com.foodbridge.service;

import com.foodbridge.dto.advanced.AchievementProfileResponse;
import com.foodbridge.dto.advanced.LeaderboardEntryResponse;
import com.foodbridge.entity.FoodDonation;
import com.foodbridge.entity.PickupAssignment;
import com.foodbridge.entity.User;
import com.foodbridge.entity.enums.DonationStatus;
import com.foodbridge.entity.enums.PickupStatus;
import com.foodbridge.entity.enums.Role;
import com.foodbridge.repository.FoodDonationRepository;
import com.foodbridge.repository.PickupAssignmentRepository;
import com.foodbridge.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Service
public class GamificationService {

    private final UserRepository userRepository;
    private final FoodDonationRepository donationRepository;
    private final PickupAssignmentRepository assignmentRepository;

    public GamificationService(UserRepository userRepository,
                               FoodDonationRepository donationRepository,
                               PickupAssignmentRepository assignmentRepository) {
        this.userRepository = userRepository;
        this.donationRepository = donationRepository;
        this.assignmentRepository = assignmentRepository;
    }

    @Transactional
    public void awardPoints(User user, int delta) {
        if (user == null) return;
        user.setPoints(user.getPoints() + delta);
        userRepository.save(user);
    }

    @Transactional(readOnly = true)
    public List<LeaderboardEntryResponse> getLeaderboard() {
        List<User> topUsers = userRepository.findTop20ByActiveTrueOrderByPointsDesc();
        List<LeaderboardEntryResponse> board = new ArrayList<>();
        int rank = 1;
        for (User u : topUsers) {
            if (u.getRole() == Role.ADMIN) continue;

            long completedCount = 0;
            long mealsImpacted = 0;
            if (u.getRole() == Role.DONOR) {
                List<FoodDonation> donations = donationRepository.findByDonorIdOrderByCreatedAtDesc(u.getId());
                completedCount = donations.stream().filter(d -> d.getStatus() == DonationStatus.DELIVERED).count();
                mealsImpacted = donations.stream()
                        .filter(d -> d.getStatus() == DonationStatus.DELIVERED)
                        .mapToLong(FoodDonation::getNumberOfServings).sum();
            } else if (u.getRole() == Role.VOLUNTEER) {
                List<PickupAssignment> assignments = assignmentRepository.findByVolunteerIdOrderByAcceptedAtDesc(u.getId());
                completedCount = assignments.stream().filter(a -> a.getStatus() == PickupStatus.DELIVERED).count();
                mealsImpacted = assignments.stream()
                        .filter(a -> a.getStatus() == PickupStatus.DELIVERED)
                        .mapToLong(a -> a.getClaim().getDonation().getNumberOfServings()).sum();
            }

            LeaderboardEntryResponse entry = new LeaderboardEntryResponse();
            entry.setRank(rank++);
            entry.setUserId(u.getId());
            entry.setFullName(u.getFullName());
            entry.setOrganizationName(u.getOrganizationProfile() != null ? u.getOrganizationProfile().getOrganizationName() : null);
            entry.setRole(u.getRole());
            entry.setPoints(u.getPoints());
            entry.setCompletedCount(completedCount);
            entry.setMealsImpacted(mealsImpacted);
            entry.setTopBadge(resolveTopBadge(u.getPoints(), mealsImpacted));
            board.add(entry);
        }
        return board;
    }

    @Transactional(readOnly = true)
    public AchievementProfileResponse getAchievementProfile(User user) {
        long meals = 0;
        long count = 0;
        double weightKg = 0;
        List<AchievementProfileResponse.ContributionHistoryItem> history = new ArrayList<>();

        if (user.getRole() == Role.DONOR) {
            List<FoodDonation> donations = donationRepository.findByDonorIdOrderByCreatedAtDesc(user.getId());
            for (FoodDonation d : donations) {
                if (d.getStatus() == DonationStatus.DELIVERED) {
                    count++;
                    meals += d.getNumberOfServings();
                    weightKg += d.getEstimatedWeightKg();
                    history.add(new AchievementProfileResponse.ContributionHistoryItem(
                            d.getTitle(), "DONATION_DELIVERED", 50, d.getNumberOfServings(), d.getUpdatedAt()
                    ));
                }
            }
        } else if (user.getRole() == Role.VOLUNTEER) {
            List<PickupAssignment> assignments = assignmentRepository.findByVolunteerIdOrderByAcceptedAtDesc(user.getId());
            for (PickupAssignment a : assignments) {
                if (a.getStatus() == PickupStatus.DELIVERED) {
                    count++;
                    FoodDonation d = a.getClaim().getDonation();
                    meals += d.getNumberOfServings();
                    weightKg += d.getEstimatedWeightKg();
                    history.add(new AchievementProfileResponse.ContributionHistoryItem(
                            d.getTitle(), "PICKUP_DELIVERED", 60, d.getNumberOfServings(),
                            a.getDeliveredAt() != null ? a.getDeliveredAt() : a.getAcceptedAt()
                    ));
                }
            }
        }

        int points = user.getPoints();
        int level = Math.max(1, (points / 150) + 1);
        int nextLevelPoints = level * 150;

        List<AchievementProfileResponse.BadgeDto> badges = List.of(
                new AchievementProfileResponse.BadgeDto("first_rescue", "First Rescue", "Complete your first verified food rescue", count >= 1 || points >= 50),
                new AchievementProfileResponse.BadgeDto("meals_100", "100 Meals Milestone", "Impact 100+ meals distributed to communities", meals >= 100),
                new AchievementProfileResponse.BadgeDto("eco_guardian", "Eco Guardian", "Prevent 50+ kg of CO₂ emissions", (weightKg * 2.5) >= 50),
                new AchievementProfileResponse.BadgeDto("rapid_responder", "Rapid Responder", "Accumulate 250+ FoodBridge impact points", points >= 250),
                new AchievementProfileResponse.BadgeDto("zero_waste_hero", "Zero-Waste Hero", "Reach Level 5 contributor status", level >= 5)
        );

        List<AchievementProfileResponse.MilestoneDto> milestones = List.of(
                new AchievementProfileResponse.MilestoneDto("100 Meals Redistributed", meals, 100),
                new AchievementProfileResponse.MilestoneDto("500 Meals Redistributed", meals, 500),
                new AchievementProfileResponse.MilestoneDto("10 Completed Rescues", count, 10),
                new AchievementProfileResponse.MilestoneDto("100 kg CO₂ Avoided", Math.round(weightKg * 2.5), 100)
        );

        AchievementProfileResponse resp = new AchievementProfileResponse();
        resp.setUserId(user.getId());
        resp.setFullName(user.getFullName());
        resp.setRole(user.getRole());
        resp.setPoints(points);
        resp.setLevel(level);
        resp.setNextLevelPoints(nextLevelPoints);
        resp.setTotalMealsImpacted(meals);
        resp.setTotalDeliveriesOrDonations(count);
        resp.setTotalWeightKg(Math.round(weightKg * 100.0) / 100.0);
        resp.setEstimatedCo2SavedKg(Math.round(weightKg * 2.5 * 100.0) / 100.0);
        resp.setBadges(badges);
        resp.setMilestones(milestones);
        resp.setHistory(history);
        return resp;
    }

    private String resolveTopBadge(int points, long meals) {
        if (meals >= 100) return "100 Meals Milestone";
        if (points >= 250) return "Rapid Responder";
        if (points >= 50) return "First Rescue";
        return "Community Member";
    }
}
