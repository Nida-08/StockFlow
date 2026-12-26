
package com.stockflow.stockflow.dto;

public class CategoryResponse {

    private Integer id;
    private String name;
    private Integer parentCategoryId;

    public CategoryResponse(Integer id, String name, Integer parentCategoryId) {
        this.id = id;
        this.name = name;
        this.parentCategoryId = parentCategoryId;
    }

    public Integer getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public Integer getParentCategoryId() {
        return parentCategoryId;
    }
}
