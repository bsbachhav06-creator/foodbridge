package com.foodbridge.service;

import com.foodbridge.entity.FoodDonation;
import com.foodbridge.entity.enums.DonationStatus;
import com.foodbridge.entity.enums.FoodCategory;
import com.foodbridge.entity.enums.FreshnessStatus;
import com.foodbridge.entity.enums.StorageCondition;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.Instant;

@Service
public class FreshnessService {

    public static final String SAFETY_DISCLAIMER =
            "Automated freshness estimate only — never certifies food as safe. Always verify temperature, smell, and packaging before consumption.";

    public int getRecommendedWindowHours(FoodCategory category, StorageCondition storage) {
        StorageCondition cond = storage != null ? storage : StorageCondition.ROOM_TEMPERATURE;
        return switch (category) {
            case COOKED_FOOD -> switch (cond) {
                case HOT_HELD -> 4;
                case ROOM_TEMPERATURE -> 4;
                case REFRIGERATED -> 24;
                case FROZEN -> 72;
            };
            case BAKERY -> switch (cond) {
                case REFRIGERATED -> 48;
                case FROZEN -> 120;
                default -> 24;
            };
            case FRUITS_VEGETABLES -> switch (cond) {
                case REFRIGERATED -> 72;
                case FROZEN -> 168;
                default -> 24;
            };
            case PACKAGED_FOOD -> switch (cond) {
                case REFRIGERATED, FROZEN -> 168;
                default -> 72;
            };
            case OTHER -> cond == StorageCondition.REFRIGERATED ? 36 : 12;
        };
    }

    public FreshnessStatus computeFreshnessStatus(FoodDonation donation) {
        Instant now = Instant.now();
        if (donation.getStatus() == DonationStatus.EXPIRED || donation.getExpiresAt().isBefore(now)) {
            return FreshnessStatus.EXPIRED;
        }
        long remainingMinutes = Math.max(0, Duration.between(now, donation.getExpiresAt()).toMinutes());
        if (remainingMinutes <= 120) {
            return FreshnessStatus.URGENT;
        }
        if (remainingMinutes <= 360) {
            return FreshnessStatus.CONSUME_SOON;
        }
        return FreshnessStatus.OPTIMAL;
    }

    public long getRemainingMinutes(FoodDonation donation) {
        long mins = Duration.between(Instant.now(), donation.getExpiresAt()).toMinutes();
        return Math.max(0, mins);
    }
}
