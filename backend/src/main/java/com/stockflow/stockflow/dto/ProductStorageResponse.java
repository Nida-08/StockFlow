
package com.stockflow.stockflow.dto;

public class ProductStorageResponse {

    private Integer id;
    private Integer productId;
    private String productName;
    private Integer storageLocationId;
    private String locationName;
    private String locationType;
    private Integer quantity;

    public ProductStorageResponse(
            Integer id,
            Integer productId,
            String productName,
            Integer storageLocationId,
            String locationName,
            String locationType,
            Integer quantity) {

        this.id = id;
        this.productId = productId;
        this.productName = productName;
        this.storageLocationId = storageLocationId;
        this.locationName = locationName;
        this.locationType = locationType;
        this.quantity = quantity;
    }

    public Integer getId() {
        return id;
    }

    public Integer getProductId() {
        return productId;
    }

    public String getProductName() {
        return productName;
    }

    public Integer getStorageLocationId() {
        return storageLocationId;
    }

    public String getLocationName() {
        return locationName;
    }

    public String getLocationType() {
        return locationType;
    }

    public Integer getQuantity() {
        return quantity;
    }
}
