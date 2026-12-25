package com.foodbridge.controller;

import com.foodbridge.dto.advanced.DemandPredictionResponse;
import com.foodbridge.dto.advanced.NgoMatchRecommendationResponse;
import com.foodbridge.dto.common.ApiResponse;
import com.foodbridge.entity.User;
import com.foodbridge.entity.enums.DonationStatus;
import com.foodbridge.entity.enums.EmergencyRequestStatus;
import com.foodbridge.entity.enums.FoodCategory;
import com.foodbridge.entity.enums.StorageCondition;
import com.foodbridge.entity.enums.VerificationStatus;
import com.foodbridge.repository.EmergencyFoodRequestRepository;
import com.foodbridge.repository.FoodDonationRepository;
import com.foodbridge.repository.OrganizationProfileRepository;
import com.foodbridge.service.AiDemandService;
import com.foodbridge.service.AiMatchingService;
import com.foodbridge.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@RestController
@RequestMapping("/api/ai")
@Tag(name = "AI Insights & Matching", description = "AI-powered NGO donation matching and regional food demand predictions")
public class AiController {

    private final AiMatchingService aiMatchingService;
    private final AiDemandService aiDemandService;
    private final AuthService authService;
    private final FoodDonationRepository donationRepository;
    private final OrganizationProfileRepository organizationRepository;
    private final EmergencyFoodRequestRepository emergencyRepository;

    public AiController(AiMatchingService aiMatchingService,
                        AiDemandService aiDemandService,
                        AuthService authService,
                        FoodDonationRepository donationRepository,
                        OrganizationProfileRepository organizationRepository,
                        EmergencyFoodRequestRepository emergencyRepository) {
        this.aiMatchingService = aiMatchingService;
        this.aiDemandService = aiDemandService;
        this.authService = authService;
        this.donationRepository = donationRepository;
        this.organizationRepository = organizationRepository;
        this.emergencyRepository = emergencyRepository;
    }

    @GetMapping("/donations/{id}/recommendations")
    @Operation(summary = "Get AI-recommended NGOs for a donation")
    public ResponseEntity<ApiResponse<List<NgoMatchRecommendationResponse>>> getNgoRecommendations(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok(aiMatchingService.getRecommendationsForDonation(id)));
    }

    @PostMapping("/donations/{id}/confirm-match/{ngoId}")
    @Operation(summary = "Donor confirms recommended NGO match")
    public ResponseEntity<ApiResponse<Void>> confirmMatch(@PathVariable Long id, @PathVariable Long ngoId) {
        User donor = authService.getCurrentAuthenticatedUser();
        aiMatchingService.confirmRecommendedNgo(id, ngoId, donor);
        return ResponseEntity.ok(ApiResponse.ok("Recommended NGO match confirmed and notified", null));
    }

    @GetMapping("/demand-predictions")
    @Operation(summary = "Get AI food demand predictions by area")
    public ResponseEntity<ApiResponse<List<DemandPredictionResponse>>> getDemandPredictions() {
        return ResponseEntity.ok(ApiResponse.ok(aiDemandService.getDemandPredictions()));
    }

    @PostMapping("/parse-donation")
    @Operation(summary = "Parse natural-language food surplus description into structured donation fields")
    public ResponseEntity<ApiResponse<Map<String, Object>>> parseDonation(@RequestBody Map<String, String> body) {
        String raw = body.getOrDefault("text", "").trim();
        String lower = raw.toLowerCase();

        int servings = 35;
        Matcher mServ = Pattern.compile("(\\d+)\\s*(plates|servings|meals|boxes|packets|pcs|people)?").matcher(lower);
        if (mServ.find()) {
            servings = Math.max(1, Math.min(2000, Integer.parseInt(mServ.group(1))));
        }

        int expiryHours = 5;
        Matcher mHr = Pattern.compile("(\\d+)\\s*(hr|hrs|hour|hours)").matcher(lower);
        if (mHr.find()) {
            expiryHours = Math.max(1, Math.min(72, Integer.parseInt(mHr.group(1))));
        }

        FoodCategory category = FoodCategory.COOKED_FOOD;
        if (lower.contains("bread") || lower.contains("bakery") || lower.contains("bun") || lower.contains("croissant") || lower.contains("sandwich")) {
            category = FoodCategory.BAKERY;
        } else if (lower.contains("rice") || lower.contains("dal") || lower.contains("packaged") || lower.contains("sweet") || lower.contains("biscuit")) {
            category = FoodCategory.PACKAGED_FOOD;
        } else if (lower.contains("fruit") || lower.contains("salad") || (lower.contains("veg") && !lower.contains("biryani") && !lower.contains("curry"))) {
            category = FoodCategory.FRUITS_VEGETABLES;
        }

        boolean vegetarian = !(lower.contains("chicken") || lower.contains("mutton") || lower.contains("fish") || lower.contains("egg") || lower.contains("non-veg"));

        StorageCondition storage = StorageCondition.ROOM_TEMPERATURE;
        if (lower.contains("chilled") || lower.contains("cold") || lower.contains("fridge") || lower.contains("refrigerated")) {
            storage = StorageCondition.REFRIGERATED;
        } else if (lower.contains("hot") || lower.contains("warm") || lower.contains("biryani") || lower.contains("curry")) {
            storage = StorageCondition.HOT_HELD;
        } else if (lower.contains("frozen")) {
            storage = StorageCondition.FROZEN;
        }

        String address = "Nariman Point, Mumbai";
        double lat = 18.9256;
        double lng = 72.8242;
        if (lower.contains("bandra")) { address = "Bandra West, Mumbai"; lat = 19.0596; lng = 72.8295; }
        else if (lower.contains("andheri")) { address = "Andheri East, Mumbai"; lat = 19.1136; lng = 72.8697; }
        else if (lower.contains("dadar")) { address = "Dadar West, Mumbai"; lat = 19.0178; lng = 72.8478; }
        else if (lower.contains("powai")) { address = "Powai Lakefront, Mumbai"; lat = 19.1197; lng = 72.9051; }
        else if (lower.contains("bkc")) { address = "BKC Corporate Park, Mumbai"; lat = 19.0660; lng = 72.8680; }
        else if (lower.contains("juhu")) { address = "Juhu Tara Road, Mumbai"; lat = 19.0988; lng = 72.8264; }

        String title = raw.isEmpty() ? "Fresh Surplus Meals" : (raw.length() > 70 ? raw.substring(0, 70) : raw);
        title = Character.toUpperCase(title.charAt(0)) + title.substring(1);

        Map<String, Object> parsed = new LinkedHashMap<>();
        parsed.put("title", title);
        parsed.put("foodCategory", category.name());
        parsed.put("vegetarian", vegetarian);
        parsed.put("numberOfServings", servings);
        parsed.put("estimatedWeightKg", Math.round(servings * 0.4 * 10.0) / 10.0);
        parsed.put("storageCondition", storage.name());
        parsed.put("expiryHours", expiryHours);
        parsed.put("pickupAddress", address);
        parsed.put("latitude", lat);
        parsed.put("longitude", lng);
        parsed.put("description", "Auto-structured from quick-post: " + raw);

        return ResponseEntity.ok(ApiResponse.ok("Parsed donation details", parsed));
    }

    @PostMapping("/meal-plan")
    @Operation(summary = "Generate a bulk shelter meal plan and nutrition breakdown from surplus food")
    public ResponseEntity<ApiResponse<Map<String, Object>>> generateShelterMealPlan(@RequestBody Map<String, Object> body) {
        String title = String.valueOf(body.getOrDefault("title", "Surplus Meal")).trim();
        String category = String.valueOf(body.getOrDefault("foodCategory", "COOKED_FOOD"));
        int servings = 40;
        try {
            servings = Integer.parseInt(String.valueOf(body.getOrDefault("numberOfServings", 40)));
        } catch (NumberFormatException ignored) {}
        boolean veg = Boolean.parseBoolean(String.valueOf(body.getOrDefault("vegetarian", true)));
        String allergens = String.valueOf(body.getOrDefault("allergens", "None reported"));

        String recommendedDish;
        int proteinPerServing;
        int caloriesPerServing;
        int prepMinutes;
        List<String> steps;
        List<String> pairings;

        switch (category) {
            case "BAKERY" -> {
                recommendedDish = "Warm Bread & Savoury Vegetable Bake / Sandwich Platter";
                proteinPerServing = 14;
                caloriesPerServing = 420;
                prepMinutes = 20;
                steps = List.of(
                        "Inspect all bakery items for dryness or packaging tears before plating.",
                        "Slice loaves uniformly and pair with warm spiced vegetable or lentil soup.",
                        "Toast or steam slightly stale rolls with herb oil for instant softness.",
                        "Portion into individual paper wraps for rapid shelter distribution."
                );
                pairings = List.of("Hot Tomato-Lentil Soup", "Spiced Mint Chutney", "Seasonal Cut Fruit");
            }
            case "FRUITS_VEGETABLES" -> {
                recommendedDish = "High-Fiber Harvest Stew & Fresh Salad Bowls";
                proteinPerServing = 11;
                caloriesPerServing = 340;
                prepMinutes = 35;
                steps = List.of(
                        "Wash produce thoroughly in food-grade potable water and sort by ripeness.",
                        "Use firmer vegetables for a slow-simmered protein-rich lentil stew.",
                        "Serve crisp greens and ripe fruits raw as a vitamin-rich side bowl.",
                        "Compost any trimmed peels via local municipal organic bins."
                );
                pairings = List.of("Steamed Jeera Rice", "Boiled Chickpeas", "Lemon-Cumin Dressing");
            }
            case "PACKAGED_FOOD" -> {
                recommendedDish = "Balanced Pantry Ration Kit & Fortified Khichdi";
                proteinPerServing = 18;
                caloriesPerServing = 510;
                prepMinutes = 30;
                steps = List.of(
                        "Verify unbroken factory seals and best-before dates across all packs.",
                        "Combine dry grains/pulses in 3:1 ratio for high-protein bulk khichdi.",
                        "Temper with cumin, turmeric, and available vegetables for micronutrients.",
                        "Distribute remaining sealed snacks as take-home nutrition packs for families."
                );
                pairings = List.of("Plain Curd / Buttermilk", "Roasted Papad", "Pickle & Lemon Wedges");
            }
            default -> {
                recommendedDish = veg ? "Fortified Veg Community Meal & Raita Bowl" : "Protein-Rich Community Meal & Herb Salad";
                proteinPerServing = veg ? 16 : 24;
                caloriesPerServing = 480;
                prepMinutes = 15;
                steps = List.of(
                        "Verify internal food temperature (>60°C for hot-held or <5°C for chilled) on arrival.",
                        "Reheat evenly in covered bulk vessels until steaming hot (>74°C core).",
                        "Portion consistently using standardized ladles to serve all " + servings + " guests.",
                        "Serve immediately within the FSSAI 2-hour distribution window."
                );
                pairings = List.of("Cooling Cucumber Raita", "Whole-Wheat Chapati", "Vitamin-C Lemon Water");
            }
        }

        Map<String, Object> plan = new LinkedHashMap<>();
        plan.put("sourceTitle", title);
        plan.put("recommendedDish", recommendedDish);
        plan.put("scaledServings", servings);
        plan.put("caloriesPerServing", caloriesPerServing);
        plan.put("proteinGramsPerServing", proteinPerServing);
        plan.put("prepMinutes", prepMinutes);
        plan.put("dietaryLabel", veg ? "100% Vegetarian" : "Mixed / Non-Veg");
        plan.put("allergenNotes", allergens.isBlank() || "null".equalsIgnoreCase(allergens) ? "No major allergens declared — confirm on pickup." : allergens);
        plan.put("zeroWasteSteps", steps);
        plan.put("pairingSuggestions", pairings);

        return ResponseEntity.ok(ApiResponse.ok("Shelter meal plan generated", plan));
    }

    @PostMapping("/assistant")
    @Operation(summary = "Interactive FoodBridge AI Assistant backed by live platform telemetry")
    public ResponseEntity<ApiResponse<Map<String, Object>>> chatWithAssistant(@RequestBody Map<String, String> body) {
        String message = body.getOrDefault("message", "").trim();
        String lower = message.toLowerCase();

        long availableCount = donationRepository.findAll().stream()
                .filter(d -> d.getStatus() == DonationStatus.AVAILABLE)
                .count();
        long verifiedNgoCount = organizationRepository.findByVerificationStatus(VerificationStatus.VERIFIED).size();
        long openEmergencies = emergencyRepository.findAll().stream()
                .filter(e -> e.getStatus() == EmergencyRequestStatus.OPEN)
                .count();

        String reply;
        String suggestedRoute = "/impact-map";

        if (lower.contains("donate") || lower.contains("list") || lower.contains("surplus") || lower.contains("post")) {
            reply = "To list surplus food, open Post Surplus (/donor/create) and use the AI Quick-Post bar (for example: '50 plates veg biryani in Bandra, expires in 4 hours'). "
                    + "FoodBridge currently has " + verifiedNgoCount + " verified NGOs ready to claim nearby batches, and our AI Matcher ranks the closest shelters automatically.";
            suggestedRoute = "/donor/create";
        } else if (lower.contains("ngo") || lower.contains("find") || lower.contains("claim") || lower.contains("available") || lower.contains("split")) {
            reply = "There are currently " + availableCount + " available food surplus batches live on the platform! "
                    + "Verified NGOs can filter by radius (5–50 km) on Find Surplus (/ngo/nearby), run the AI Shelter Meal Planner, or split-claim large batches.";
            suggestedRoute = "/ngo/nearby";
        } else if (lower.contains("storage") || lower.contains("safe") || lower.contains("fresh") || lower.contains("expiry") || lower.contains("temperature")) {
            reply = "Food safety protocol: Keep HOT_HELD cooked meals above 60°C (consume within 4h), REFRIGERATED produce/salads below 5°C, and PACKAGED_FOOD sealed in dry storage. "
                    + "Automated freshness countdowns are advisory only—human seal and temperature verification is required at handoff.";
            suggestedRoute = "/safety";
        } else if (lower.contains("emergency") || lower.contains("urgent") || lower.contains("demand")) {
            reply = "There are " + openEmergencies + " open urgent NGO food requests right now on the NGO Demand & Emergency Board. "
                    + "Donors can respond directly and volunteers can accept priority emergency deliveries.";
            suggestedRoute = "/emergency";
        } else if (lower.contains("volunteer") || lower.contains("deliver") || lower.contains("qr") || lower.contains("cold")) {
            reply = "Volunteers track missions in My Tasks (/volunteer/tasks) with a 5-stage progress stepper, multi-stop route map, and cold-chain equipment readiness matching (+12 score boost).";
            suggestedRoute = "/volunteer/tasks";
        } else {
            reply = "I'm your FoodBridge Assistant. Right now there are " + availableCount + " live surplus batches, "
                    + verifiedNgoCount + " verified NGOs, and " + openEmergencies + " open emergency requests. "
                    + "Ask me how to post surplus food, split-claim donations, verify food safety, or find urgent shelter requests!";
        }

        Map<String, Object> result = new LinkedHashMap<>();
        result.put("reply", reply);
        result.put("suggestedRoute", suggestedRoute);
        result.put("liveAvailableDonations", availableCount);
        result.put("liveVerifiedNgos", verifiedNgoCount);
        result.put("liveOpenEmergencies", openEmergencies);

        return ResponseEntity.ok(ApiResponse.ok(result));
    }
}
