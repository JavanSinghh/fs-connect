package com.fsc.controller;

import com.fsc.model.User;
import com.fsc.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/users")
public class UserController {

    @Autowired
    private UserRepository userRepository;

    @PutMapping("/update")
    public ResponseEntity<?> updateProfile(@RequestBody Map<String, Object> updates) {
        Long userId = Long.valueOf(updates.get("id").toString());
        Optional<User> userOpt = userRepository.findById(userId);
        if (userOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        User user = userOpt.get();

        if (updates.containsKey("name")) user.setName((String) updates.get("name"));
        if (updates.containsKey("college")) user.setCollege((String) updates.get("college"));
        if (updates.containsKey("degree")) user.setDegree((String) updates.get("degree"));
        if (updates.containsKey("homeCountry")) user.setHomeCountry((String) updates.get("homeCountry"));
        if (updates.containsKey("currentCountry")) user.setCurrentCountry((String) updates.get("currentCountry"));
        if (updates.containsKey("dob")) user.setDob((String) updates.get("dob"));
        if (updates.containsKey("gender")) user.setGender((String) updates.get("gender"));
        if (updates.containsKey("bio")) user.setBio((String) updates.get("bio"));
        if (updates.containsKey("profileImage")) user.setProfileImage((String) updates.get("profileImage"));

        User saved = userRepository.save(user);
        return ResponseEntity.ok(saved);
    }

    @GetMapping("/peers/{id}")
    public ResponseEntity<?> getPeers(
            @PathVariable Long id,
            @RequestParam(required = false) Integer minAge,
            @RequestParam(required = false) Integer maxAge,
            @RequestParam(required = false) String degree,
            @RequestParam(required = false) String university) {
        Optional<User> userOpt = userRepository.findById(id);
        if (userOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        User currentUser = userOpt.get();
        
        // Normalize empty strings to null for query
        if (university != null && university.trim().isEmpty()) university = null;
        if (degree != null && degree.trim().isEmpty()) degree = null;

        List<User> peers = userRepository.findPeers(
            currentUser.getCurrentCountry(), currentUser.getId(), university, degree, minAge, maxAge
        );

        // Strip passwords from response
        peers.forEach(p -> p.setPassword(null));
        return ResponseEntity.ok(peers);
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getUserById(@PathVariable Long id) {
        Optional<User> userOpt = userRepository.findById(id);
        if (userOpt.isPresent()) {
            User u = userOpt.get();
            u.setPassword(null);
            return ResponseEntity.ok(u);
        }
        return ResponseEntity.notFound().build();
    }

    @PutMapping("/{id}/upload-id")
    public ResponseEntity<?> uploadId(@PathVariable Long id, @RequestBody Map<String, String> payload) {
        Optional<User> userOpt = userRepository.findById(id);
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            String collegeIdImage = payload.get("collegeIdImage");
            if (collegeIdImage != null && !collegeIdImage.isEmpty()) {
                user.setCollegeIdImage(collegeIdImage);
                User saved = userRepository.save(user);
                saved.setPassword(null);
                return ResponseEntity.ok(saved);
            }
            return ResponseEntity.badRequest().body(Map.of("error", "Image payload is required"));
        }
        return ResponseEntity.notFound().build();
    }
}
