package com.fsc.config;

import com.fsc.model.User;
import com.fsc.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.Optional;

@Component
public class AdminSeeder implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;

    @Override
    public void run(String... args) throws Exception {
        Optional<User> adminOpt = userRepository.findByEmail("admin@gmail.com");
        
        if (adminOpt.isEmpty()) {
            User admin = new User();
            admin.setEmail("admin@gmail.com");
            admin.setPassword("password"); // In a real app, hash this password
            admin.setName("Admin User");
            admin.setRole("ADMIN");
            admin.setIsVerified(true);
            
            userRepository.save(admin);
            System.out.println("Admin account seeded successfully.");
        } else {
            System.out.println("Admin account already exists.");
        }
    }
}
