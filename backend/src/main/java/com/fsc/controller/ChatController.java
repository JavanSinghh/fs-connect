package com.fsc.controller;

import com.fsc.model.ChatMessage;
import com.fsc.repository.ChatMessageRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/chat")
public class ChatController {

    @Autowired
    private ChatMessageRepository chatMessageRepository;

    @Autowired
    private com.fsc.service.ChatModerationService chatModerationService;

    @GetMapping("/history/{user1}/{user2}")
    public ResponseEntity<List<ChatMessage>> getChatHistory(
            @PathVariable Long user1,
            @PathVariable Long user2) {
        List<ChatMessage> messages = chatMessageRepository.findConversation(user1, user2);
        return ResponseEntity.ok(messages);
    }

    @PostMapping("/send")
    public ResponseEntity<ChatMessage> sendMessage(@RequestBody ChatMessage message) {
        chatModerationService.moderateMessage(message);
        ChatMessage saved = chatMessageRepository.save(message);
        return ResponseEntity.ok(saved);
    }

    @DeleteMapping("/messages/{messageId}")
    public ResponseEntity<?> deleteMessage(@PathVariable Long messageId, @RequestParam Long userId) {
        java.util.Optional<ChatMessage> msg = chatMessageRepository.findById(messageId);
        if (msg.isPresent() && msg.get().getSenderId().equals(userId)) {
            chatMessageRepository.deleteById(messageId);
            return ResponseEntity.ok().build();
        }
        return ResponseEntity.status(403).build();
    }
}
