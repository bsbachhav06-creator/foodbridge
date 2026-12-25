package com.foodbridge.repository;

import com.foodbridge.entity.DonationMessage;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface DonationMessageRepository extends JpaRepository<DonationMessage, Long> {
    List<DonationMessage> findByDonationIdOrderByCreatedAtAsc(Long donationId);
}
