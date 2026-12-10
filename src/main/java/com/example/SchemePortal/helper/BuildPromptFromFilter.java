package com.example.SchemePortal.helper;

import java.util.Map;

public class BuildPromptFromFilter {
    public String make(Map<String, Object> filters) {
        StringBuilder prompt = new StringBuilder("state=")
                .append(filters.getOrDefault("state", "All India"));

        append(prompt, filters, "age");
        append(prompt, filters, "city");
        append(prompt, filters, "caste");
        append(prompt, filters, "income");
        append(prompt, filters, "student");
        append(prompt, filters, "gender");
        append(prompt, filters, "occupation");
        append(prompt, filters, "disability");
        return prompt.toString();
    }

    private void append(StringBuilder prompt, Map<String, Object> filters, String key) {
        if (filters.containsKey(key) && filters.get(key) != null) {
            prompt.append(';').append(key).append('=').append(filters.get(key));
        }
    }
}





