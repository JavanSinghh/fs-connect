package com.fsc.service;

import com.fsc.model.ChatMessage;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ChatModerationService {

    private static final List<String> ABUSIVE_KEYWORDS = List.of(
            "abuse", "swearword1", "swearword2", "hate", "racist", "bad word", "fuck", "shit", "bitch"
    );

    public void moderateMessage(ChatMessage message) {
        if (message == null || message.getContent() == null) {
            return;
        }

        // Ensure it has a non-null default
        if (message.getIsFlagged() == null) {
            message.setIsFlagged(false);
        }

        String contentLower = message.getContent().toLowerCase();
        for (String keyword : ABUSIVE_KEYWORDS) {
            if (contentLower.contains(keyword)) {
                message.setIsFlagged(true);
                break;
            }
        }
    }
}
