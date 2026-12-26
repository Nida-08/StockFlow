
package com.stockflow.stockflow.exception;

public class EmployeeNotFoundException extends RuntimeException {

    public EmployeeNotFoundException(Integer employeeId) {
        super("Employee not found with ID: " + employeeId);
    }
}