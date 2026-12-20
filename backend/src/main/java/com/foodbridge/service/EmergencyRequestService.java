package com.foodbridge.service;

import com.foodbridge.dto.advanced.EmergencyRequestCreateDto;
import com.foodbridge.dto.advanced.EmergencyRequestResponse;
import com.foodbridge.entity.EmergencyFoodRequest;
import com.foodbridge.entity.User;
import com.foodbridge.entity.enums.EmergencyRequestStatus;
import com.foodbridge.entity.enums.Role;
import com.foodbridge.exception.InvalidStatusException;
import com.foodbridge.exception.ResourceNotFoundException;
import com.foodbridge.exception.UnauthorizedException;
import com.foodbridge.repository.EmergencyFoodRequestRepository;
import com.foodbridge.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class EmergencyRequestService {

    private final EmergencyFoodRequestRepository emergencyRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    public EmergencyRequestService(EmergencyFoodRequestRepository emergencyRepository,
                                   UserRepository userRepository,
                                   NotificationService notificationService) {
        this.emergencyRepository = emergencyRepository;
        this.userRepository = userRepository;
        this.notificationService = notificationService;
    }

    @Transactional
    public EmergencyRequestResponse createRequest(EmergencyRequestCreateDto dto, User ngo) {
        if (ngo.getRole() != Role.NGO && ngo.getRole() != Role.ADMIN) {
            throw new UnauthorizedException("Only NGOs or Admins can publish emergency food requests");
        }

        EmergencyFoodRequest req = new EmergencyFoodRequest();
        req.setNgo(ngo);
        req.setTitle(dto.getTitle().trim());
        req.setFoodCategory(dto.getFoodCategory());
        req.setServingsNeeded(dto.getServingsNeeded());
        req.setUrgencyLevel(dto.getUrgencyLevel());
        req.setDescription(dto.getDescription());
        req.setDeliveryAddress(dto.getDeliveryAddress().trim());
        req.setLatitude(dto.getLatitude());
        req.setLongitude(dto.getLongitude());
        req.setNeededBy(dto.getNeededBy());
        req.setStatus(EmergencyRequestStatus.OPEN);

        EmergencyFoodRequest saved = emergencyRepository.save(req);

        // Notify nearby active donors
        List<User> donors = userRepository.findByRoleAndActiveTrue(Role.DONOR);
        for (User donor : donors) {
            notificationService.createNotification(
                    donor,
                    "URGENT Food Request (" + saved.getUrgencyLevel() + ")",
                    saved.getTitle() + " (" + saved.getServingsNeeded() + " servings) needed at " + saved.getDeliveryAddress(),
                    "EMERGENCY_REQUEST"
            );
        }

        return mapToResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<EmergencyRequestResponse> getAllRequests() {
        return emergencyRepository.findAllByOrderByCreatedAtDesc().stream()
                .sorted(Comparator.comparing((EmergencyFoodRequest r) -> r.getUrgencyLevel().ordinal())
                        .thenComparing(EmergencyFoodRequest::getNeededBy))
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public EmergencyRequestResponse fulfillRequest(Long id, User donor) {
        if (donor.getRole() != Role.DONOR && donor.getRole() != Role.ADMIN) {
            throw new UnauthorizedException("Only donors can commit to fulfilling an emergency request");
        }

        EmergencyFoodRequest req = emergencyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Emergency request not found with id: " + id));

        if (req.getStatus() != EmergencyRequestStatus.OPEN) {
            throw new InvalidStatusException("Emergency request is already " + req.getStatus());
        }

        req.setFulfilledByDonor(donor);
        req.setStatus(EmergencyRequestStatus.FULFILLED);
        EmergencyFoodRequest saved = emergencyRepository.save(req);

        notificationService.createNotification(
                req.getNgo(),
                "Emergency Request Fulfilled by Donor",
                donor.getFullName() + " committed to supply '" + req.getTitle() + "'. Waiting for volunteer pickup.",
                "EMERGENCY_FULFILLED"
        );

        return mapToResponse(saved);
    }

    @Transactional
    public EmergencyRequestResponse acceptDelivery(Long id, User volunteer) {
        if (volunteer.getRole() != Role.VOLUNTEER && volunteer.getRole() != Role.ADMIN) {
            throw new UnauthorizedException("Only volunteers can accept emergency deliveries");
        }

        EmergencyFoodRequest req = emergencyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Emergency request not found with id: " + id));

        if (req.getStatus() != EmergencyRequestStatus.FULFILLED && req.getStatus() != EmergencyRequestStatus.OPEN) {
            throw new InvalidStatusException("Emergency request cannot be accepted in status: " + req.getStatus());
        }

        req.setAssignedVolunteer(volunteer);
        req.setStatus(EmergencyRequestStatus.VOLUNTEER_ASSIGNED);
        EmergencyFoodRequest saved = emergencyRepository.save(req);

        notificationService.createNotification(
                req.getNgo(),
                "Emergency Volunteer Assigned",
                volunteer.getFullName() + " accepted emergency delivery for '" + req.getTitle() + "'.",
                "EMERGENCY_VOLUNTEER_ASSIGNED"
        );

        return mapToResponse(saved);
    }

    @Transactional
    public EmergencyRequestResponse completeDelivery(Long id, User actor) {
        EmergencyFoodRequest req = emergencyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Emergency request not found with id: " + id));

        if (req.getStatus() == EmergencyRequestStatus.DELIVERED) {
            throw new InvalidStatusException("Emergency request already marked delivered");
        }

        req.setStatus(EmergencyRequestStatus.DELIVERED);
        EmergencyFoodRequest saved = emergencyRepository.save(req);

        // Award gamification points (+80 pts) to donor and volunteer
        if (req.getFulfilledByDonor() != null) {
            User donor = req.getFulfilledByDonor();
            donor.setPoints(donor.getPoints() + 80);
            userRepository.save(donor);
        }
        if (req.getAssignedVolunteer() != null) {
            User volunteer = req.getAssignedVolunteer();
            volunteer.setPoints(volunteer.getPoints() + 80);
            userRepository.save(volunteer);
        }

        return mapToResponse(saved);
    }

    public EmergencyRequestResponse mapToResponse(EmergencyFoodRequest r) {
        EmergencyRequestResponse resp = new EmergencyRequestResponse();
        resp.setId(r.getId());
        resp.setNgoId(r.getNgo().getId());
        resp.setNgoName(r.getNgo().getOrganizationProfile() != null
                ? r.getNgo().getOrganizationProfile().getOrganizationName()
                : r.getNgo().getFullName());
        resp.setNgoPhone(r.getNgo().getPhone());
        resp.setTitle(r.getTitle());
        resp.setFoodCategory(r.getFoodCategory());
        resp.setServingsNeeded(r.getServingsNeeded());
        resp.setUrgencyLevel(r.getUrgencyLevel());
        resp.setDescription(r.getDescription());
        resp.setDeliveryAddress(r.getDeliveryAddress());
        resp.setLatitude(r.getLatitude());
        resp.setLongitude(r.getLongitude());
        resp.setNeededBy(r.getNeededBy());
        resp.setStatus(r.getStatus());
        if (r.getFulfilledByDonor() != null) {
            resp.setFulfilledByDonorId(r.getFulfilledByDonor().getId());
            resp.setFulfilledByDonorName(r.getFulfilledByDonor().getFullName());
        }
        if (r.getAssignedVolunteer() != null) {
            resp.setAssignedVolunteerId(r.getAssignedVolunteer().getId());
            resp.setAssignedVolunteerName(r.getAssignedVolunteer().getFullName());
        }
        resp.setCreatedAt(r.getCreatedAt());
        return resp;
    }
}
