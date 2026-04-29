package com.item.lite.modules.product.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.item.lite.common.response.PageResult;
import com.item.lite.modules.product.entity.Product;
import com.item.lite.modules.product.mapper.ProductMapper;
import com.item.lite.common.log.ActionLogService;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Objects;

@Service
public class ProductService {

    private final ProductMapper productMapper;
    private final ActionLogService actionLogService;

    public ProductService(ProductMapper productMapper, ActionLogService actionLogService) {
        this.productMapper = productMapper;
        this.actionLogService = actionLogService;
    }

    public PageResult<Product> list(Long pageNum, Long pageSize) {
        Page<Product> page = new Page<>(PageResult.normalizePageNum(pageNum), PageResult.normalizePageSize(pageSize));
        productMapper.selectPage(page, new LambdaQueryWrapper<Product>().orderByDesc(Product::getId));
        return PageResult.of(page);
    }

    public Product getById(Long id) {
        return productMapper.selectById(id);
    }

    public void save(Product product) {
        product.setId(null);
        if (product.getStatus() == null) {
            product.setStatus(1);
        }
        productMapper.insert(product);
    }

    public void update(Product product, Long userId) {
        Product db = productMapper.selectById(product.getId());
        if (db == null) {
            throw new RuntimeException("产品不存在");
        }
        Product before = copyProduct(db);
        db.setName(product.getName());
        db.setDescription(product.getDescription());
        db.setOwnerId(product.getOwnerId());
        if (product.getStatus() != null) {
            db.setStatus(product.getStatus());
        }
        productMapper.updateById(db);
        recordUpdateLogs(before, db, userId);
    }

    public void updateStatus(Long id, Integer status, Long userId) {
        Product db = productMapper.selectById(id);
        if (db == null) {
            throw new RuntimeException("产品不存在");
        }
        Integer oldStatus = db.getStatus();
        db.setStatus(status);
        productMapper.updateById(db);
        actionLogService.log("product", id, "更新状态", "status", String.valueOf(oldStatus), String.valueOf(status), userId);
    }

    private Product copyProduct(Product source) {
        Product target = new Product();
        target.setId(source.getId());
        target.setName(source.getName());
        target.setDescription(source.getDescription());
        target.setOwnerId(source.getOwnerId());
        target.setStatus(source.getStatus());
        return target;
    }

    private void recordUpdateLogs(Product before, Product after, Long userId) {
        logFieldChange(after.getId(), "name", before.getName(), after.getName(), userId);
        logFieldChange(after.getId(), "description", before.getDescription(), after.getDescription(), userId);
        logFieldChange(after.getId(), "ownerId", before.getOwnerId(), after.getOwnerId(), userId);
    }

    private void logFieldChange(Long productId, String fieldName, Object oldValue, Object newValue, Long userId) {
        String oldText = oldValue == null ? "" : String.valueOf(oldValue);
        String newText = newValue == null ? "" : String.valueOf(newValue);
        if (Objects.equals(oldText, newText)) {
            return;
        }
        actionLogService.log("product", productId, "编辑产品", fieldName, oldText, newText, userId);
    }
}
