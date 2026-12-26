
package com.stockflow.stockflow.dto;

import jakarta.validation.constraints.NotNull;

public class EmployeeStatusUpdateRequest {

    @NotNull(message = "Account status is required")
    private Boolean enabled;

    public Boolean getEnabled() {
        return enabled;
    }

    public void setEnabled(Boolean enabled) {
        this.enabled = enabled;
    }
}
