package com.item.lite.modules.version.controller;

import com.item.lite.common.response.Result;
import com.item.lite.common.response.PageResult;
import com.item.lite.modules.version.entity.Version;
import com.item.lite.modules.version.entity.VersionReleaseLog;
import com.item.lite.modules.version.service.VersionService;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/versions")
public class VersionController {

    private final VersionService versionService;

    public VersionController(VersionService versionService) {
        this.versionService = versionService;
    }

    @GetMapping
    public Result<PageResult<Version>> list(@RequestParam(required = false) Long pageNum,
                                            @RequestParam(required = false) Long pageSize) {
        return Result.success(versionService.list(pageNum, pageSize));
    }

    @GetMapping("/{id}")
    public Result<Version> detail(@PathVariable Long id) {
        return Result.success(versionService.getById(id));
    }

    @GetMapping("/{id}/release-log")
    public Result<PageResult<VersionReleaseLog>> releaseLogs(@PathVariable Long id,
                                                             @RequestParam(required = false) Long pageNum,
                                                             @RequestParam(required = false) Long pageSize) {
        return Result.success(versionService.releaseLogs(id, pageNum, pageSize));
    }

    @PostMapping
    public Result<Version> save(@RequestBody Version version) {
        return Result.success(versionService.save(version, getCurrentUserId(), getCurrentRoleCode()));
    }

    @PutMapping("/{id}")
    public Result<Void> update(@PathVariable Long id, @RequestBody Version version) {
        Long userId = 1L;
        try {
            userId = ((com.item.lite.common.security.LoginUser) org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication().getPrincipal()).getUserId();
        } catch(Exception e){}
        version.setId(id);
        versionService.update(version, userId, getCurrentRoleCode());
        return Result.success(null);
    }

    @PostMapping("/{id}/bind-requirements")
    public Result<Void> bindRequirements(@PathVariable Long id, @RequestBody Map<String, List<Long>> body) {
        Long userId = 1L;
        try {
            userId = ((com.item.lite.common.security.LoginUser) org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication().getPrincipal()).getUserId();
        } catch(Exception e){}
        versionService.bindRequirements(id, body.get("ids"), userId, getCurrentRoleCode());
        return Result.success(null);
    }

    @PostMapping("/{id}/bind-tasks")
    public Result<Void> bindTasks(@PathVariable Long id, @RequestBody Map<String, List<Long>> body) {
        Long userId = 1L;
        try {
            userId = ((com.item.lite.common.security.LoginUser) org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication().getPrincipal()).getUserId();
        } catch(Exception e){}
        versionService.bindTasks(id, body.get("ids"), userId, getCurrentRoleCode());
        return Result.success(null);
    }

    @PostMapping("/{id}/release")
    public Result<Void> release(@PathVariable Long id) {
        Long userId = 1L;
        try {
            userId = ((com.item.lite.common.security.LoginUser) org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication().getPrincipal()).getUserId();
        } catch(Exception e){}
        versionService.release(id, userId, getCurrentRoleCode());
        return Result.success(null);
    }

    private String getCurrentRoleCode() {
        try {
            return ((com.item.lite.common.security.LoginUser) org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication().getPrincipal()).getRoleCode();
        } catch(Exception e) {
            return "ADMIN";
        }
    }

    private Long getCurrentUserId() {
        Long userId = 1L;
        try {
            userId = ((com.item.lite.common.security.LoginUser) org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication().getPrincipal()).getUserId();
        } catch (Exception ignored) {
        }
        return userId;
    }
}
