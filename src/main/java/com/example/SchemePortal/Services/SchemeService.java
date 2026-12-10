package com.example.SchemePortal.Services;

import org.springframework.ai.chat.client.ChatClient;
import org.springframework.stereotype.Service;

@Service
public class SchemeService {

    private final ChatClient chatClient;

    public SchemeService(ChatClient.Builder chatClientBuilder) {
        this.chatClient = chatClientBuilder.build();
    }

    /**
     * Lets the model call executeSchemeSearch instead of mixing extraction and
     * recommendation logic in the controller.
     */
    public String searchSchemes(String profileQuery) {
        String response = chatClient.prompt()
                .system("You coordinate Indian government scheme searches. Call executeSchemeSearch exactly once with a normalized profile, then return only the tool result as a JSON array.")
                .user("Search using this profile: " + profileQuery)
                .tools(new SchemeSearchTool(this))
                .call()
                .content();

        return extractJson(response, '[', ']');
    }

    /**
     * Converts the full voice conversation into a small, validated profile.
     */
    public String refineProfile(String transcript) {
        String safeTranscript = transcript == null ? "" : transcript.trim();
        if (safeTranscript.length() > 6000) {
            safeTranscript = safeTranscript.substring(safeTranscript.length() - 6000);
        }

        String response = chatClient.prompt()
                .system("Extract an Indian scheme-search profile. Return JSON only; never guess missing facts.")
                .user("""
                        Conversation:
                        %s

                        Return exactly these keys: state, age, city, income, student, gender, occupation, caste, disability, missing_required, ready.
                        Use null for unknown values. age must be a number or null. student must be boolean or null.
                        State and age are mandatory. Put missing mandatory keys in missing_required and set ready=true only when both exist.
                        """.formatted(safeTranscript))
                .call()
                .content();

        return extractJson(response, '{', '}');
    }

    /**
     * This is the function called by the model. Keep it free of controller code
     * so it can later call a government-schemes database or external API.
     */
    public String recommendSchemes(SchemeProfile profile) {
        String normalizedProfile = "state=" + profile.state()
                + ";age=" + profile.age()
                + ";city=" + profile.city()
                + ";income=" + profile.income()
                + ";student=" + profile.student()
                + ";gender=" + profile.gender()
                + ";occupation=" + profile.occupation()
                + ";caste=" + profile.caste()
                + ";disability=" + profile.disability();

        return extractJson(chatClient.prompt()
                .system("Return up to 6 relevant Indian government schemes as a JSON array only. Each item must contain title, description, link, source, applicable_states, eligibility_summary. Use official links when known; do not invent URLs. If student=true and age>40, return [].")
                .user("Normalized profile: " + normalizedProfile)
                .call()
                .content(), '[', ']');
    }

    private String extractJson(String value, char opening, char closing) {
        if (value == null) return opening == '[' ? "[]" : "{}";
        String cleaned = value.replace("```json", "").replace("```", "").trim();
        int start = cleaned.indexOf(opening);
        int end = cleaned.lastIndexOf(closing);
        return start >= 0 && end > start ? cleaned.substring(start, end + 1) : cleaned;
    }
}
