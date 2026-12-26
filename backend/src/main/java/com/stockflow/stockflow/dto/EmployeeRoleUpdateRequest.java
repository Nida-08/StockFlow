
package com.stockflow.stockflow.dto;

import com.stockflow.stockflow.entity.Role;
import jakarta.validation.constraints.NotNull;

public class EmployeeRoleUpdateRequest {

    @NotNull(message = "Role is required")
    private Role role;

    public Role getRole() {
        return role;
    }

    public void setRole(Role role) {
        this.role = role;
    }
}
