package com.blog.platform.repository;

import com.blog.platform.model.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import com.blog.platform.model.enums.Role;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByUsername(String username);
    Optional<User> findByEmail(String email);
    Boolean existsByUsername(String username);
    Boolean existsByEmail(String email);
    long countByRole(Role role);
}
