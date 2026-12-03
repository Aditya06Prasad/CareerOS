package com.careeros.backend.service;

import com.careeros.backend.dto.NotificationDto;
import com.careeros.backend.exception.ResourceNotFoundException;
import com.careeros.backend.model.Notification;
import com.careeros.backend.model.User;
import com.careeros.backend.repository.NotificationRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;

    public NotificationService(NotificationRepository notificationRepository) {
        this.notificationRepository = notificationRepository;
    }

    public List<NotificationDto> getForUser(User user) {
        return notificationRepository.findByUserIdOrRoleOrderByCreatedAtDesc(user.getId(), user.getRole())
                .stream()
                .filter(n -> n.getUserId() == null || n.getUserId().equals(user.getId()))
                .map(NotificationDto::from)
                .toList();
    }

    public NotificationDto toggleRead(User user, String notificationId) {
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new ResourceNotFoundException("Notification not found."));
        if (notification.getUserId() != null && !notification.getUserId().equals(user.getId())) {
            throw new ResourceNotFoundException("Notification not found.");
        }
        notification.setRead(!notification.isRead());
        return NotificationDto.from(notificationRepository.save(notification));
    }

    public List<NotificationDto> markAllRead(User user) {
        List<Notification> list = notificationRepository.findByUserIdOrRoleOrderByCreatedAtDesc(user.getId(), user.getRole())
                .stream()
                .filter(n -> n.getUserId() == null || n.getUserId().equals(user.getId()))
                .toList();
        list.forEach(n -> n.setRead(true));
        notificationRepository.saveAll(list);
        return list.stream().map(NotificationDto::from).toList();
    }
}
