package com.example.SchemePortal.Controllers;

import com.example.SchemePortal.Services.SchemeService;
import com.example.SchemePortal.helper.BuildPromptFromFilter;
import com.example.SchemePortal.model.UserQuery;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
public class SchemeController {

    @Autowired
    private SchemeService schemeService;



    @PostMapping("/search")
    public ResponseEntity<String> searchSchemes(@RequestBody Map<String, Object> filters) {
        System.out.println(filters);
        try {
            BuildPromptFromFilter buildPromptFromFilter = new BuildPromptFromFilter();
            String query= buildPromptFromFilter.make(filters);
            String resultJson = schemeService.searchSchemes(query);
            System.out.println("yes");
            return ResponseEntity.ok(resultJson);
        } catch (Exception e) {
            System.out.println(e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body("{\"error\": \"" + e.getMessage().replace("\"", "'") + "\"}");
        }
    }

}
