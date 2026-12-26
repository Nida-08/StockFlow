
package com.stockflow.stockflow.entity;

public class StockMovementRequest {

    private Integer productId;
    private String movementType;
    private Integer quantity;
    private Integer actualQuantity;

    private Integer storageLocationId;
    private Integer sourceStorageLocationId;
    private Integer destinationStorageLocationId;

    public Integer getProductId() {
        return productId;
    }

    public void setProductId(Integer productId) {
        this.productId = productId;
    }

    public String getMovementType() {
        return movementType;
    }

    public void setMovementType(String movementType) {
        this.movementType = movementType;
    }

    public Integer getQuantity() {
        return quantity;
    }

    public void setQuantity(Integer quantity) {
        this.quantity = quantity;
    }

    public Integer getActualQuantity() {
        return actualQuantity;
    }

    public void setActualQuantity(Integer actualQuantity) {
        this.actualQuantity = actualQuantity;
    }

    public Integer getStorageLocationId() {
        return storageLocationId;
    }

    public void setStorageLocationId(Integer storageLocationId) {
        this.storageLocationId = storageLocationId;
    }

    public Integer getSourceStorageLocationId() {
        return sourceStorageLocationId;
    }

    public void setSourceStorageLocationId(Integer sourceStorageLocationId) {
        this.sourceStorageLocationId = sourceStorageLocationId;
    }

    public Integer getDestinationStorageLocationId() {
        return destinationStorageLocationId;
    }

    public void setDestinationStorageLocationId(Integer destinationStorageLocationId) {
        this.destinationStorageLocationId = destinationStorageLocationId;
    }
}
