
package com.stockflow.stockflow.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class StorageLocationRequest {

    @NotBlank(message = "Location name is required")
    @Size(max = 100, message = "Location name cannot exceed 100 characters")
    private String name;

    @Size(max = 50, message = "Location type cannot exceed 50 characters")
    private String type;

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }
}
