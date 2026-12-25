package com.foodbridge.config;

import com.foodbridge.entity.*;
import com.foodbridge.entity.enums.*;
import com.foodbridge.repository.*;
import com.foodbridge.service.QrService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;

@Component
public class DataInitializer implements CommandLineRunner {

    private static final Logger logger = LoggerFactory.getLogger(DataInitializer.class);

    private final UserRepository userRepository;
    private final OrganizationProfileRepository organizationProfileRepository;
    private final FoodDonationRepository donationRepository;
    private final FoodClaimRepository claimRepository;
    private final PickupAssignmentRepository assignmentRepository;
    private final QrVerificationRepository qrRepository;
    private final EmergencyFoodRequestRepository emergencyRepository;
    private final RescueStoryRepository rescueStoryRepository;
    private final RecurringScheduleRepository scheduleRepository;
    private final PasswordEncoder passwordEncoder;
    private final QrService qrService;

    public DataInitializer(UserRepository userRepository,
                           OrganizationProfileRepository organizationProfileRepository,
                           FoodDonationRepository donationRepository,
                           FoodClaimRepository claimRepository,
                           PickupAssignmentRepository assignmentRepository,
                           QrVerificationRepository qrRepository,
                           EmergencyFoodRequestRepository emergencyRepository,
                           RescueStoryRepository rescueStoryRepository,
                           RecurringScheduleRepository scheduleRepository,
                           PasswordEncoder passwordEncoder,
                           QrService qrService) {
        this.userRepository = userRepository;
        this.organizationProfileRepository = organizationProfileRepository;
        this.donationRepository = donationRepository;
        this.claimRepository = claimRepository;
        this.assignmentRepository = assignmentRepository;
        this.qrRepository = qrRepository;
        this.emergencyRepository = emergencyRepository;
        this.rescueStoryRepository = rescueStoryRepository;
        this.scheduleRepository = scheduleRepository;
        this.passwordEncoder = passwordEncoder;
        this.qrService = qrService;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (userRepository.count() > 0) {
            logger.info("Database already seeded. Skipping initial data load.");
            return;
        }

        logger.info("Seeding FoodBridge sample data (Development & Demo only)...");

        // 1. Admin Account
        User admin = new User();
        admin.setFullName("Platform Administrator");
        admin.setEmail("admin@foodbridge.local");
        admin.setPasswordHash(passwordEncoder.encode("Admin@123"));
        admin.setPhone("+91 98200 11223");
        admin.setRole(Role.ADMIN);
        admin.setActive(true);
        userRepository.save(admin);

        // 2. Donor Account (GreenPlate Bistro)
        User donor = new User();
        donor.setFullName("Rahul Sharma (GreenPlate)");
        donor.setEmail("donor@foodbridge.local");
        donor.setPasswordHash(passwordEncoder.encode("Donor@123"));
        donor.setPhone("+91 98200 22334");
        donor.setRole(Role.DONOR);
        donor.setActive(true);
        User savedDonor = userRepository.save(donor);

        OrganizationProfile donorProfile = new OrganizationProfile(
                savedDonor,
                "GreenPlate Bistro",
                OrganizationType.RESTAURANT,
                "12 Marine Drive, Nariman Point",
                "Mumbai",
                18.9256,
                72.8242,
                "10:00 AM - 11:30 PM",
                VerificationStatus.VERIFIED
        );
        organizationProfileRepository.save(donorProfile);
        savedDonor.setOrganizationProfile(donorProfile);

        // 3. Verified NGO (Hope Food Bank)
        User ngo = new User();
        ngo.setFullName("Priya Patel (Hope Food Bank)");
        ngo.setEmail("ngo@foodbridge.local");
        ngo.setPasswordHash(passwordEncoder.encode("Ngo@123"));
        ngo.setPhone("+91 98200 33445");
        ngo.setRole(Role.NGO);
        ngo.setActive(true);
        User savedNgo = userRepository.save(ngo);

        OrganizationProfile ngoProfile = new OrganizationProfile(
                savedNgo,
                "Hope Food Relief Trust",
                OrganizationType.NGO,
                "45 Dadar West, Near Railway Station",
                "Mumbai",
                19.0178,
                72.8478,
                "08:00 AM - 08:00 PM",
                VerificationStatus.VERIFIED
        );
        organizationProfileRepository.save(ngoProfile);
        savedNgo.setOrganizationProfile(ngoProfile);

        // 4. Unverified NGO (Youth Relief Trust - for testing admin verification)
        User unverifiedNgo = new User();
        unverifiedNgo.setFullName("Vikram Mehta (Youth Relief)");
        unverifiedNgo.setEmail("unverified-ngo@foodbridge.local");
        unverifiedNgo.setPasswordHash(passwordEncoder.encode("Ngo@123"));
        unverifiedNgo.setPhone("+91 98200 44556");
        unverifiedNgo.setRole(Role.NGO);
        unverifiedNgo.setActive(true);
        User savedUnverifiedNgo = userRepository.save(unverifiedNgo);

        OrganizationProfile unverifiedProfile = new OrganizationProfile(
                savedUnverifiedNgo,
                "Youth Relief Network",
                OrganizationType.NGO,
                "78 Andheri East, MIDC Area",
                "Mumbai",
                19.1136,
                72.8697,
                "09:00 AM - 06:00 PM",
                VerificationStatus.PENDING
        );
        organizationProfileRepository.save(unverifiedProfile);
        savedUnverifiedNgo.setOrganizationProfile(unverifiedProfile);

        // 5. Volunteer Account (Alex Johnson)
        User volunteer = new User();
        volunteer.setFullName("Alex Johnson");
        volunteer.setEmail("volunteer@foodbridge.local");
        volunteer.setPasswordHash(passwordEncoder.encode("Volunteer@123"));
        volunteer.setPhone("+91 98200 55667");
        volunteer.setRole(Role.VOLUNTEER);
        volunteer.setActive(true);
        User savedVolunteer = userRepository.save(volunteer);

        Instant now = Instant.now();

        // 6. Sample Donations
        // Donation A: AVAILABLE (Fresh Vegetable Biryani)
        FoodDonation d1 = new FoodDonation();
        d1.setDonor(savedDonor);
        d1.setTitle("Vegetable Biryani & Mirchi Ka Salan");
        d1.setFoodCategory(FoodCategory.COOKED_FOOD);
        d1.setDescription("Freshly cooked aromatic vegetable dum biryani packed in hygienic commercial food-grade containers. Cooked for a banquet with surplus remaining.");
        d1.setVegetarian(true);
        d1.setAllergenInformation("Contains dairy (ghee), nuts (cashews)");
        d1.setNumberOfServings(45);
        d1.setEstimatedWeightKg(16.5);
        d1.setPreparedAt(now.minus(2, ChronoUnit.HOURS));
        d1.setPickupStartTime(now.minus(1, ChronoUnit.HOURS));
        d1.setExpiresAt(now.plus(6, ChronoUnit.HOURS));
        d1.setPickupAddress("12 Marine Drive, Nariman Point, Mumbai");
        d1.setLatitude(18.9256);
        d1.setLongitude(72.8242);
        d1.setSpecialInstructions("Collect from the service kitchen bay behind the restaurant.");
        d1.setStatus(DonationStatus.AVAILABLE);
        donationRepository.save(d1);

        // Donation B: AVAILABLE (Artisan Sourdough and Multigrain Breads)
        FoodDonation d2 = new FoodDonation();
        d2.setDonor(savedDonor);
        d2.setTitle("Assorted Artisan Bakery Breads & Buns");
        d2.setFoodCategory(FoodCategory.BAKERY);
        d2.setDescription("Freshly baked artisanal whole-wheat loaves, burger buns, and baguettes. Baked this morning.");
        d2.setVegetarian(true);
        d2.setAllergenInformation("Contains gluten, sesame");
        d2.setNumberOfServings(70);
        d2.setEstimatedWeightKg(14.0);
        d2.setPreparedAt(now.minus(4, ChronoUnit.HOURS));
        d2.setPickupStartTime(now.minus(2, ChronoUnit.HOURS));
        d2.setExpiresAt(now.plus(18, ChronoUnit.HOURS));
        d2.setPickupAddress("12 Marine Drive, Nariman Point, Mumbai");
        d2.setLatitude(18.9280);
        d2.setLongitude(72.8260);
        d2.setSpecialInstructions("Keep in dry storage containers during transit.");
        d2.setStatus(DonationStatus.AVAILABLE);
        donationRepository.save(d2);

        // Donation C: CLAIMED by Hope Food Bank (Packaged Grains & Pulses)
        FoodDonation d3 = new FoodDonation();
        d3.setDonor(savedDonor);
        d3.setTitle("Packaged Basmati Rice & Toor Dal");
        d3.setFoodCategory(FoodCategory.PACKAGED_FOOD);
        d3.setDescription("Sealed institutional bags of long-grain basmati rice and unpolished toor dal.");
        d3.setVegetarian(true);
        d3.setAllergenInformation("None");
        d3.setNumberOfServings(120);
        d3.setEstimatedWeightKg(40.0);
        d3.setPreparedAt(now.minus(10, ChronoUnit.HOURS));
        d3.setPickupStartTime(now.minus(1, ChronoUnit.HOURS));
        d3.setExpiresAt(now.plus(72, ChronoUnit.HOURS));
        d3.setPickupAddress("Central Depot, Lower Parel, Mumbai");
        d3.setLatitude(18.9980);
        d3.setLongitude(72.8310);
        d3.setSpecialInstructions("Loading ramp available. Forklift assistance on site.");
        d3.setStatus(DonationStatus.CLAIMED);
        donationRepository.save(d3);

        FoodClaim claim1 = new FoodClaim(d3, savedNgo);
        claimRepository.save(claim1);

        // Donation D: VOLUNTEER_ASSIGNED (Fresh Cut Fruit Melons & Pineapples)
        FoodDonation d4 = new FoodDonation();
        d4.setDonor(savedDonor);
        d4.setTitle("Chilled Mixed Fruit Platters");
        d4.setFoodCategory(FoodCategory.FRUITS_VEGETABLES);
        d4.setDescription("Hygienically sliced seasonal fruits including watermelon, papaya, and pineapple in sealed trays.");
        d4.setVegetarian(true);
        d4.setAllergenInformation("None");
        d4.setNumberOfServings(50);
        d4.setEstimatedWeightKg(18.0);
        d4.setPreparedAt(now.minus(3, ChronoUnit.HOURS));
        d4.setPickupStartTime(now.minus(1, ChronoUnit.HOURS));
        d4.setExpiresAt(now.plus(5, ChronoUnit.HOURS));
        d4.setPickupAddress("Banquet Hall 3, Worli Seaface, Mumbai");
        d4.setLatitude(19.0120);
        d4.setLongitude(72.8180);
        d4.setSpecialInstructions("Chilled transport required. Temperature < 8 degrees C.");
        d4.setStatus(DonationStatus.VOLUNTEER_ASSIGNED);
        donationRepository.save(d4);

        FoodClaim claim2 = new FoodClaim(d4, savedNgo);
        claimRepository.save(claim2);

        PickupAssignment assignment1 = new PickupAssignment(claim2, savedVolunteer);
        assignmentRepository.save(assignment1);
        qrService.createPickupVerification(d4, assignment1);

        // Donation E: DELIVERED (Catered Lunch Boxes)
        FoodDonation d5 = new FoodDonation();
        d5.setDonor(savedDonor);
        d5.setTitle("Corporate Seminar Executive Thali Boxes");
        d5.setFoodCategory(FoodCategory.COOKED_FOOD);
        d5.setDescription("Deluxe Indian vegetarian lunch boxes (Paneer Makhani, Dal Tadka, Jeera Rice, Rotis, Gulab Jamun).");
        d5.setVegetarian(true);
        d5.setAllergenInformation("Dairy, gluten");
        d5.setNumberOfServings(85);
        d5.setEstimatedWeightKg(32.0);
        d5.setPreparedAt(now.minus(28, ChronoUnit.HOURS));
        d5.setPickupStartTime(now.minus(26, ChronoUnit.HOURS));
        d5.setExpiresAt(now.minus(18, ChronoUnit.HOURS));
        d5.setPickupAddress("Convention Center, BKC, Mumbai");
        d5.setLatitude(19.0660);
        d5.setLongitude(72.8680);
        d5.setStatus(DonationStatus.DELIVERED);
        donationRepository.save(d5);

        FoodClaim claim3 = new FoodClaim(d5, savedNgo);
        claim3.setStatus(ClaimStatus.COMPLETED);
        claimRepository.save(claim3);

        PickupAssignment assignment2 = new PickupAssignment(claim3, savedVolunteer);
        assignment2.setStatus(PickupStatus.DELIVERED);
        assignment2.setPickedUpAt(now.minus(24, ChronoUnit.HOURS));
        assignment2.setDeliveredAt(now.minus(22, ChronoUnit.HOURS));
        assignmentRepository.save(assignment2);

        // Donation F: EXPIRED (Lunch Buffet Leftovers)
        FoodDonation d6 = new FoodDonation();
        d6.setDonor(savedDonor);
        d6.setTitle("Breakfast & Brunch Buffet Surplus");
        d6.setFoodCategory(FoodCategory.COOKED_FOOD);
        d6.setDescription("Buffet surplus items that exceeded safe room temperature holding time.");
        d6.setVegetarian(true);
        d6.setAllergenInformation("Dairy, gluten");
        d6.setNumberOfServings(30);
        d6.setEstimatedWeightKg(11.0);
        d6.setPreparedAt(now.minus(12, ChronoUnit.HOURS));
        d6.setPickupStartTime(now.minus(10, ChronoUnit.HOURS));
        d6.setExpiresAt(now.minus(2, ChronoUnit.HOURS));
        d6.setPickupAddress("Boutique Hotel Cafe, Juhu, Mumbai");
        d6.setLatitude(19.0988);
        d6.setLongitude(72.8264);
        d6.setStatus(DonationStatus.EXPIRED);
        donationRepository.save(d6);

        // Donation G: Fresh Organic Garden Salad Bowls
        FoodDonation d7 = new FoodDonation();
        d7.setDonor(savedDonor);
        d7.setTitle("Fresh Organic Garden Salad Bowls");
        d7.setFoodCategory(FoodCategory.FRUITS_VEGETABLES);
        d7.setDescription("Crisp mixed greens, cherry tomatoes, cucumbers, and roasted herb vegetables in eco-friendly bowls.");
        d7.setVegetarian(true);
        d7.setAllergenInformation("None");
        d7.setNumberOfServings(40);
        d7.setEstimatedWeightKg(12.5);
        d7.setPreparedAt(now.minus(1, ChronoUnit.HOURS));
        d7.setPickupStartTime(now);
        d7.setExpiresAt(now.plus(5, ChronoUnit.HOURS));
        d7.setPickupAddress("Powai Lakefront, Mumbai");
        d7.setLatitude(19.1197);
        d7.setLongitude(72.9051);
        d7.setStorageCondition(StorageCondition.REFRIGERATED);
        d7.setStatus(DonationStatus.AVAILABLE);
        donationRepository.save(d7);

        // Donation H: Gourmet Veg Sandwiches & Wraps Platter
        FoodDonation d8 = new FoodDonation();
        d8.setDonor(savedDonor);
        d8.setTitle("Gourmet Veg Sandwiches & Wraps Platter");
        d8.setFoodCategory(FoodCategory.BAKERY);
        d8.setDescription("Freshly prepared multigrain grilled vegetable sandwiches and paneer wraps in sealed platters.");
        d8.setVegetarian(true);
        d8.setAllergenInformation("Gluten, dairy");
        d8.setNumberOfServings(65);
        d8.setEstimatedWeightKg(16.0);
        d8.setPreparedAt(now.minus(1, ChronoUnit.HOURS));
        d8.setPickupStartTime(now);
        d8.setExpiresAt(now.plus(6, ChronoUnit.HOURS));
        d8.setPickupAddress("Linking Road, Bandra West, Mumbai");
        d8.setLatitude(19.0644);
        d8.setLongitude(72.8362);
        d8.setStorageCondition(StorageCondition.ROOM_TEMPERATURE);
        d8.setStatus(DonationStatus.AVAILABLE);
        donationRepository.save(d8);

        // Donation I: Assorted Festival Sweets & Mithai Boxes
        FoodDonation d9 = new FoodDonation();
        d9.setDonor(savedDonor);
        d9.setTitle("Assorted Festival Sweets & Mithai Boxes");
        d9.setFoodCategory(FoodCategory.PACKAGED_FOOD);
        d9.setDescription("Hygienically packed ladoo, kaju katli, and milk barfi boxes from corporate event surplus.");
        d9.setVegetarian(true);
        d9.setAllergenInformation("Dairy, tree nuts");
        d9.setNumberOfServings(90);
        d9.setEstimatedWeightKg(15.0);
        d9.setPreparedAt(now.minus(2, ChronoUnit.HOURS));
        d9.setPickupStartTime(now);
        d9.setExpiresAt(now.plus(24, ChronoUnit.HOURS));
        d9.setPickupAddress("Dadar TT Circle, Mumbai");
        d9.setLatitude(19.0185);
        d9.setLongitude(72.8442);
        d9.setStorageCondition(StorageCondition.ROOM_TEMPERATURE);
        d9.setStatus(DonationStatus.AVAILABLE);
        donationRepository.save(d9);

        // Award seed points & volunteer coordinates
        savedDonor.setPoints(150);
        userRepository.save(savedDonor);

        savedVolunteer.setPoints(180);
        savedVolunteer.setCurrentLatitude(19.0450);
        savedVolunteer.setCurrentLongitude(72.8410);
        userRepository.save(savedVolunteer);

        // Seed Emergency Food Requests
        EmergencyFoodRequest er1 = new EmergencyFoodRequest();
        er1.setNgo(savedNgo);
        er1.setTitle("Urgent Evening Shelter Meals Needed");
        er1.setFoodCategory(FoodCategory.COOKED_FOOD);
        er1.setServingsNeeded(75);
        er1.setUrgencyLevel(UrgencyLevel.CRITICAL);
        er1.setDescription("Unexpected influx at Dadar night shelter; immediate cooked vegetarian meals requested.");
        er1.setDeliveryAddress("Hope Food Bank Shelter, Dadar West, Mumbai");
        er1.setLatitude(19.0178);
        er1.setLongitude(72.8478);
        er1.setNeededBy(now.plus(3, ChronoUnit.HOURS));
        er1.setStatus(EmergencyRequestStatus.OPEN);
        emergencyRepository.save(er1);

        EmergencyFoodRequest er2 = new EmergencyFoodRequest();
        er2.setNgo(savedNgo);
        er2.setTitle("Morning Breakfast Bakery & Fruit Pack");
        er2.setFoodCategory(FoodCategory.BAKERY);
        er2.setServingsNeeded(40);
        er2.setUrgencyLevel(UrgencyLevel.HIGH);
        er2.setDescription("Community school breakfast program needs bread loaves or packaged snacks.");
        er2.setDeliveryAddress("Hope Community Center, Sion, Mumbai");
        er2.setLatitude(19.0434);
        er2.setLongitude(72.8633);
        er2.setNeededBy(now.plus(10, ChronoUnit.HOURS));
        er2.setStatus(EmergencyRequestStatus.OPEN);
        emergencyRepository.save(er2);

        // Seed Predictive Recurring Surplus Schedule for Demo Donor
        RecurringSchedule sch1 = new RecurringSchedule();
        sch1.setDonor(savedDonor);
        sch1.setTitle("Evening Catering Veg Buffet Surplus");
        sch1.setFoodCategory(FoodCategory.COOKED_FOOD);
        sch1.setStorageCondition(StorageCondition.HOT_HELD);
        sch1.setNumberOfServings(45);
        sch1.setEstimatedWeightKg(17.5);
        sch1.setDaysOfWeek("TUE, FRI, SUN");
        sch1.setPickupTime("21:30");
        sch1.setPickupAddress("12 Marine Drive, Nariman Point, Mumbai");
        sch1.setLatitude(18.9256);
        sch1.setLongitude(72.8242);
        scheduleRepository.save(sch1);

        // Seed Food Rescue Stories
        RescueStory s1 = new RescueStory();
        s1.setAuthorName("Hope Food Bank Foundation");
        s1.setAuthorRole("NGO");
        s1.setTitle("120 Wedding Banquet Meals Rescued in Under 35 Minutes");
        s1.setDescription("Thanks to GreenPlate Bistro and volunteer Alex, 120 hot vegetarian thalis reached our Dadar night shelter before 9:30 PM with zero waste and full QR chain-of-custody.");
        s1.setImageUrl("/images/food/thali-boxes.jpg");
        s1.setMealsRescued(120);
        s1.setLocation("Dadar West, Mumbai");
        s1.setLikesCount(24);
        s1.setCreatedAt(now.minus(2, ChronoUnit.DAYS));
        rescueStoryRepository.save(s1);

        RescueStory s2 = new RescueStory();
        s2.setAuthorName("GreenPlate Bistro");
        s2.setAuthorRole("DONOR");
        s2.setTitle("Weekly Bakery Surplus Powers Community School Breakfast");
        s2.setDescription("Using FoodBridge's Predictive Surplus Scheduler, our bakery donates 45 fresh multigrain loaves and sandwich platters every Tuesday and Friday morning.");
        s2.setImageUrl("/images/food/bakery.jpg");
        s2.setMealsRescued(90);
        s2.setLocation("Bandra West, Mumbai");
        s2.setLikesCount(19);
        s2.setCreatedAt(now.minus(4, ChronoUnit.DAYS));
        rescueStoryRepository.save(s2);

        RescueStory s3 = new RescueStory();
        s3.setAuthorName("Alex Fernandes");
        s3.setAuthorRole("VOLUNTEER");
        s3.setTitle("Cold-Chain Insulated Delivery Completed for Sion Shelter");
        s3.setDescription("Picked up 60 fresh fruit cups in chilled boxes and verified both Pickup and Delivery QR codes seamlessly. Proud to cross 180 impact points this month!");
        s3.setImageUrl("/images/food/fruit-platters.jpg");
        s3.setMealsRescued(60);
        s3.setLocation("Sion Circle, Mumbai");
        s3.setLikesCount(31);
        s3.setCreatedAt(now.minus(6, ChronoUnit.DAYS));
        rescueStoryRepository.save(s3);

        logger.info("FoodBridge sample data successfully seeded!");
    }
}
