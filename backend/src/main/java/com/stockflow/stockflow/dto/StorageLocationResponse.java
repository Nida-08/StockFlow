package com.stockflow.stockflow.dto;

import java.time.LocalDateTime;

public class StorageLocationResponse {

    private Integer id;
    private String name;
    private String type;
    private LocalDateTime createdAt;

    public StorageLocationResponse(
            Integer id,
            String name,
            String type,
            LocalDateTime createdAt) {

        this.id = id;
        this.name = name;
        this.type = type;
        this.createdAt = createdAt;
    }

    public Integer getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getType() {
        return type;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}
