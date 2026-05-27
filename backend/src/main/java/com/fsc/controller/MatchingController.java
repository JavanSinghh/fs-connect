package com.fsc.controller;

import com.fsc.model.Connection;
import com.fsc.model.ChatMessage;
import com.fsc.repository.ConnectionRepository;
import com.fsc.repository.UserRepository;
import com.fsc.repository.ChatMessageRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/peers")
public class MatchingController {

    @Autowired
    private ConnectionRepository connectionRepository;

    @Autowired
    private UserRepository userRepository;
    
    @Autowired
    private ChatMessageRepository chatMessageRepository;

    @PostMapping("/connect")
    public ResponseEntity<?> requestConnection(@RequestBody Map<String, Object> body) {
        Long requesterId = Long.valueOf(body.get("requesterId").toString());
        Long receiverId = Long.valueOf(body.get("receiverId").toString());
        String introMessage = body.containsKey("introMessage") ? body.get("introMessage").toString() : null;

        // Check if connection already exists in either direction
        Optional<Connection> existing = connectionRepository.findByRequesterIdAndReceiverId(requesterId, receiverId);
        if (existing.isEmpty()) {
            existing = connectionRepository.findByRequesterIdAndReceiverId(receiverId, requesterId);
        }
        if (existing.isPresent()) {
            Connection conn = existing.get();
            if ("REJECTED".equals(conn.getStatus())) {
                // Wipe the old chat history entirely so they start fresh
                chatMessageRepository.deleteAll(chatMessageRepository.findConversation(requesterId, receiverId));
                
                // Reboot connection cleanly
                conn.setRequesterId(requesterId);
                conn.setReceiverId(receiverId);
                conn.setIntroMessage(introMessage);
                conn.setStatus("PENDING");
                return ResponseEntity.ok(connectionRepository.save(conn));
            }
            return ResponseEntity.ok(conn);
        }

        Connection conn = new Connection();
        conn.setRequesterId(requesterId);
        conn.setReceiverId(receiverId);
        conn.setIntroMessage(introMessage);
        conn.setStatus("PENDING");
        Connection saved = connectionRepository.save(conn);
        return ResponseEntity.ok(saved);
    }

    @GetMapping("/connections")
    public ResponseEntity<?> getConnections(@RequestParam Long userId) {
        List<Connection> connections = connectionRepository.findByRequesterIdAndStatusOrReceiverIdAndStatus(
            userId, "ACCEPTED", userId, "ACCEPTED"
        );
        return ResponseEntity.ok(connections);
    }

    @GetMapping("/requests")
    public ResponseEntity<?> getPendingRequests(@RequestParam Long userId) {
        return ResponseEntity.ok(connectionRepository.findByReceiverIdAndStatus(userId, "PENDING"));
    }

    @Autowired
    private com.fsc.service.ChatModerationService chatModerationService;

    @PutMapping("/respond")
    public ResponseEntity<?> respondToRequest(@RequestBody Map<String, Object> body) {
        Long connectionId = Long.valueOf(body.get("connectionId").toString());
        String action = body.get("action").toString();

        Optional<Connection> connOpt = connectionRepository.findById(connectionId);
        if (connOpt.isPresent()) {
            Connection conn = connOpt.get();
            boolean isFirstTimeAccept = action.equals("ACCEPT") && !conn.getStatus().equals("ACCEPTED");
            
            conn.setStatus(action.equals("ACCEPT") ? "ACCEPTED" : "REJECTED");
            Connection savedConn = connectionRepository.save(conn);
            
            // Automatically convert the intro message into the first chat message natively in DB
            if (isFirstTimeAccept && conn.getIntroMessage() != null && !conn.getIntroMessage().isBlank()) {
                ChatMessage firstMsg = new ChatMessage();
                firstMsg.setSenderId(conn.getRequesterId());
                firstMsg.setReceiverId(conn.getReceiverId());
                firstMsg.setContent(conn.getIntroMessage());
                firstMsg.setType("text");
                
                chatModerationService.moderateMessage(firstMsg);
                
                chatMessageRepository.save(firstMsg);
            }
            
            return ResponseEntity.ok(savedConn);
        }
        return ResponseEntity.notFound().build();
    }
}
