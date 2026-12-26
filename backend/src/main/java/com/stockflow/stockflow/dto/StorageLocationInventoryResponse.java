
package com.stockflow.stockflow.dto;

public class StorageLocationInventoryResponse {

    private Integer productId;
    private String productName;
    private Integer locationId;
    private String locationName;
    private Integer quantity;

    public StorageLocationInventoryResponse(
            Integer productId,
            String productName,
            Integer locationId,
            String locationName,
            Integer quantity) {

        this.productId = productId;
        this.productName = productName;
        this.locationId = locationId;
        this.locationName = locationName;
        this.quantity = quantity;
    }

    public Integer getProductId() {
        return productId;
    }

    public String getProductName() {
        return productName;
    }

    public Integer getLocationId() {
        return locationId;
    }

    public String getLocationName() {
        return locationName;
    }

    public Integer getQuantity() {
        return quantity;
    }
}
