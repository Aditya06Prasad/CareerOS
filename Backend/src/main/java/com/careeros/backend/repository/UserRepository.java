package com.careeros.backend.repository;

import com.careeros.backend.model.AccountStatus;
import com.careeros.backend.model.Role;
import com.careeros.backend.model.User;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends MongoRepository<User, String> {

    Optional<User> findByEmailIgnoreCase(String email);

    boolean existsByEmailIgnoreCase(String email);

    List<User> findByRoleOrderByCreatedAtDesc(Role role);

    List<User> findAllByOrderByCreatedAtDesc();

    long countByRole(Role role);

    long countByRoleAndStatus(Role role, AccountStatus status);
}
