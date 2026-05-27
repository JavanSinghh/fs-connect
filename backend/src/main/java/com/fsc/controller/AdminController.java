package com.fsc.controller;

import com.fsc.model.ChatMessage;
import com.fsc.model.User;
import com.fsc.repository.ChatMessageRepository;
import com.fsc.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ChatMessageRepository chatMessageRepository;

    @GetMapping("/pending-verifications")
    public ResponseEntity<List<User>> getPendingVerifications() {
        List<User> pendingUsers = userRepository.findPendingVerifications();
        return ResponseEntity.ok(pendingUsers);
    }

    @PutMapping("/verify/{userId}")
    public ResponseEntity<?> verifyUser(@PathVariable Long userId) {
        Optional<User> userOpt = userRepository.findById(userId);
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            user.setIsVerified(true);
            userRepository.save(user);
            return ResponseEntity.ok(user);
        }
        return ResponseEntity.notFound().build();
    }

    @PutMapping("/reject-id/{userId}")
    public ResponseEntity<?> rejectUserId(@PathVariable Long userId) {
        Optional<User> userOpt = userRepository.findById(userId);
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            user.setCollegeIdImage(null);
            userRepository.save(user);
            return ResponseEntity.ok(user);
        }
        return ResponseEntity.notFound().build();
    }

    @GetMapping("/flagged-chats")
    public ResponseEntity<List<ChatMessage>> getFlaggedChats() {
        List<ChatMessage> flaggedChats = chatMessageRepository.findByIsFlaggedTrue();
        return ResponseEntity.ok(flaggedChats);
    }

    @PutMapping("/ban/{userId}")
    public ResponseEntity<?> banUser(@PathVariable Long userId) {
        Optional<User> userOpt = userRepository.findById(userId);
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            user.setIsBanned(true);
            userRepository.save(user);
            return ResponseEntity.ok(Map.of("success", true, "message", "User banned successfully."));
        }
        return ResponseEntity.notFound().build();
    }
}
