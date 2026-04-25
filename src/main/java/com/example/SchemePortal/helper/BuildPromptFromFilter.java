package com.example.SchemePortal.helper;

import java.util.Map;

public class BuildPromptFromFilter {
    public String make(Map<String, Object> filters) {
        StringBuilder prompt = new StringBuilder();

        // Required fields
        String state = (String) filters.getOrDefault("state", "All India");
        int ag1=(int)filters.getOrDefault("age",18);
        String age=String.valueOf(ag1);


        prompt.append("Find the latest Indian government schemes for a person with the following details:\n");
        prompt.append("State: ").append(state).append("\n");
        if (age != null) prompt.append("Age: ").append(age).append("\n");

        // Optional fields
        if (filters.containsKey("city")) prompt.append("City: ").append(filters.get("city")).append("\n");
        if (filters.containsKey("caste")) prompt.append("Caste: ").append(filters.get("caste")).append("\n");
        if (filters.containsKey("income")) prompt.append("Annual Income: ").append(filters.get("income")).append("\n");
        if (filters.containsKey("student")) prompt.append("Is Student: ").append(filters.get("student")).append("\n");
        if (filters.containsKey("gender")) prompt.append("Gender: ").append(filters.get("gender")).append("\n");
        if (filters.containsKey("occupation")) prompt.append("Occupation: ").append(filters.get("occupation")).append("\n");
        if (filters.containsKey("disability")) prompt.append("Disability: ").append(filters.get("disability")).append("\n");

        prompt.append("\nReturn only the most relevant government schemes in JSON format as specified.");

        return prompt.toString();
    }
}





