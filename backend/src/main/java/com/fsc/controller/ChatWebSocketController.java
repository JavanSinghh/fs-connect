package com.fsc.controller;

import com.fsc.model.ChatMessage;
import com.fsc.repository.ChatMessageRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

@Controller
public class ChatWebSocketController {

    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    @Autowired
    private ChatMessageRepository chatMessageRepository;

    @Autowired
    private com.fsc.service.ChatModerationService chatModerationService;

    @Autowired
    private com.fsc.repository.UserRepository userRepository;

    @MessageMapping("/chat.send")
    public void sendMessage(@Payload ChatMessage message) {
        // Quick check if sender is banned
        java.util.Optional<com.fsc.model.User> senderOpt = userRepository.findById(message.getSenderId());
        if (senderOpt.isPresent() && Boolean.TRUE.equals(senderOpt.get().getIsBanned())) {
            // Discard message silently if sender is banned
            return;
        }

        // Moderate message
        chatModerationService.moderateMessage(message);

        // Persist to database
        ChatMessage saved = chatMessageRepository.save(message);

        // Route to the receiver's personal queue
        messagingTemplate.convertAndSend(
            "/queue/messages-" + message.getReceiverId(),
            saved
        );

        // Also echo back to sender's queue so their UI updates
        messagingTemplate.convertAndSend(
            "/queue/messages-" + message.getSenderId(),
            saved
        );
    }
}
