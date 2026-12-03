package com.careeros.backend.repository;

import com.careeros.backend.model.Notification;
import com.careeros.backend.model.Role;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface NotificationRepository extends MongoRepository<Notification, String> {

    List<Notification> findByUserIdOrderByCreatedAtDesc(String userId);

    List<Notification> findByUserIdOrRoleOrderByCreatedAtDesc(String userId, Role role);
}
