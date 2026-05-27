package com.fsc.controller;

import com.fsc.model.Connection;
import com.fsc.repository.ConnectionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/requests")
public class ConnectionController {

    @Autowired
    private ConnectionRepository connectionRepository;

    @GetMapping("/pending/{userId}")
    public ResponseEntity<List<Connection>> getPendingRequests(@PathVariable Long userId) {
        List<Connection> requests = connectionRepository.findByReceiverIdAndStatus(userId, "PENDING");
        return ResponseEntity.ok(requests);
    }

    @GetMapping("/matches/{userId}")
    public ResponseEntity<List<Connection>> getAcceptedMatches(@PathVariable Long userId) {
        List<Connection> matches = connectionRepository.findByRequesterIdAndStatusOrReceiverIdAndStatus(
            userId, "ACCEPTED", userId, "ACCEPTED"
        );
        return ResponseEntity.ok(matches);
    }
}
