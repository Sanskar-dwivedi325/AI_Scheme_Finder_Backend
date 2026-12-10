package com.example.SchemePortal.Services;

import org.springframework.ai.tool.annotation.Tool;
public class SchemeSearchTool {

    private final SchemeService schemeService;

    public SchemeSearchTool(SchemeService schemeService) {
        this.schemeService = schemeService;
    }

    @Tool(description = "Execute a government-scheme search for a normalized person profile. State and age are required.")
    public String executeSchemeSearch(SchemeProfile profile) throws Exception {
        return schemeService.recommendSchemes(profile);
    }
}
