package com.project.finwise_ai.controller;

import com.project.finwise_ai.service.AIService;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class AIController {

    private final AIService aiService;

    public AIController(AIService aiService) {
        this.aiService = aiService;
    }

    @PostMapping("/api/insights")
    public InsightsResponse generateInsights() {
        return new InsightsResponse(aiService.generateInsights());
    }

    public record InsightsResponse(String insights) {
    }
}
