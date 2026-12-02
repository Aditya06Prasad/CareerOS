package com.careeros.backend.config;

import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class DatabaseTestController {

    private final MongoTemplate mongoTemplate;

    public DatabaseTestController(MongoTemplate mongoTemplate) {
        this.mongoTemplate = mongoTemplate;
    }

    @GetMapping("/api/test/db")
    public String testDatabase() {
        mongoTemplate.getDb().runCommand(
            new org.bson.Document("ping", 1)
        );

        return "CareerOS MongoDB Connected Successfully!";
    }
}
