package com.fsc.repository;

import com.fsc.model.Connection;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ConnectionRepository extends JpaRepository<Connection, Long> {
    List<Connection> findByRequesterIdOrReceiverId(Long requesterId, Long receiverId);
    List<Connection> findByRequesterIdAndStatusOrReceiverIdAndStatus(Long reqId, String s1, Long recId, String s2);
    Optional<Connection> findByRequesterIdAndReceiverId(Long requesterId, Long receiverId);
    List<Connection> findByReceiverIdAndStatus(Long receiverId, String status);
}
