package com.fsc.repository;

import com.fsc.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);

    @Query("SELECT u FROM User u WHERE u.currentCountry = :currentCountry AND u.id != :userId " +
           "AND (:university IS NULL OR u.college = :university) " +
           "AND (:degree IS NULL OR u.degree = :degree) " +
           "AND (:minAge IS NULL OR u.age IS NULL OR u.age >= :minAge) " +
           "AND (:maxAge IS NULL OR u.age IS NULL OR u.age <= :maxAge)")
    List<User> findPeers(@Param("currentCountry") String currentCountry, 
                         @Param("userId") Long userId, 
                         @Param("university") String university, 
                         @Param("degree") String degree, 
                         @Param("minAge") Integer minAge, 
                         @Param("maxAge") Integer maxAge);

    @Query("SELECT u FROM User u WHERE u.collegeIdImage IS NOT NULL AND (u.isVerified = false OR u.isVerified IS NULL)")
    List<User> findPendingVerifications();
}
