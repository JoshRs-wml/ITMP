package com.item.lite.modules.dashboard.controller;

import com.item.lite.common.response.Result;
import com.item.lite.modules.product.mapper.ProductMapper;
import com.item.lite.modules.project.mapper.ProjectMapper;
import com.item.lite.modules.task.mapper.TaskMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {
    private final ProductMapper productMapper;
    private final ProjectMapper projectMapper;
    private final TaskMapper taskMapper;

    @GetMapping("/stats")
    public Result<Map<String, Long>> getStats() {
        Map<String, Long> stats = new HashMap<>();
        try {
            stats.put("product", productMapper.selectCount(null));
            stats.put("project", projectMapper.selectCount(null));
            stats.put("task", taskMapper.selectCount(null));
        } catch (Exception e) {
            stats.put("product", 0L);
            stats.put("project", 0L);
            stats.put("task", 0L);
        }
        return Result.success(stats);
    }
}
