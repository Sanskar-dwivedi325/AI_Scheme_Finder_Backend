package com.example.SchemePortal.Services;


import com.example.SchemePortal.model.UserQuery;
import okhttp3.MediaType;
import okhttp3.OkHttpClient;
import okhttp3.Request;
import okhttp3.RequestBody;
import okhttp3.Response;
import org.json.JSONArray;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.io.IOException;

@Service
public class SchemeService {

    @Value("${groq.api.key}")
    private String GROQ_API_KEY;

    private final OkHttpClient client = new OkHttpClient();

    public String searchSchemes(String query) throws Exception {
        return callGroqChat(query);
    }
    private String callGroqChat(String prompt) throws IOException {
        if (GROQ_API_KEY == null || GROQ_API_KEY.isEmpty()) {
            throw new IllegalStateException("GROQ_API_KEY environment variable is not set");
        }


        String jsonPrompt = """
        You are an AI that recommends the latest Indian government schemes.

        Based on the following user filters, return a list of schemes as a JSON array.
        Each scheme must have these fields:
        - title
        - description
        - link
        - source
        - applicable_states
        - eligibility_summary

        Respond with JSON only. No markdown or extra text. and try to generate maximum schemes

        Filters:
        """ + prompt;

        JSONObject payload = new JSONObject()
                .put("model", "llama-3.3-70b-versatile")
                .put("messages", new JSONArray()
                        .put(new JSONObject().put("role", "system")
                                .put("content", "You are an expert AI that provides JSON-based government scheme recommendations."))
                        .put(new JSONObject().put("role", "user")
                                .put("content", jsonPrompt)))
                .put("temperature", 0.3)
                .put("max_tokens", 4000);

        RequestBody body = RequestBody.create(payload.toString(), MediaType.get("application/json; charset=utf-8"));

        Request request = new Request.Builder()
                .url("https://api.groq.com/openai/v1/chat/completions")
                .header("Authorization", "Bearer " + GROQ_API_KEY)
                .header("Content-Type", "application/json")
                .post(body)
                .build();
       
        try (Response response = client.newCall(request).execute()) {
            String respBody = response.body().string();

            if (!response.isSuccessful()) {
                throw new IOException("Groq API call failed: " + response.code() + " - " + response.message() + "\n" + respBody);
            }

            JSONObject json = new JSONObject(respBody);
            String message = json
                    .getJSONArray("choices")
                    .getJSONObject(0)
                    .getJSONObject("message")
                    .getString("content");


            message = message.replaceAll("(?s)```json|```", "").trim();


            if (message.startsWith("[")) {
                return message;
            } else {

                return "[" + message + "]";
            }
        }
    }


}