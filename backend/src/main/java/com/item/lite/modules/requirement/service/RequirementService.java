package com.item.lite.modules.requirement.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.item.lite.common.response.PageResult;
import com.item.lite.modules.requirement.entity.Requirement;
import com.item.lite.modules.requirement.entity.RequirementHistory;
import com.item.lite.modules.requirement.mapper.RequirementHistoryMapper;
import com.item.lite.modules.requirement.mapper.RequirementMapper;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Objects;

@Service
public class RequirementService {

    private final RequirementMapper requirementMapper;
    private final RequirementHistoryMapper requirementHistoryMapper;
    private final com.item.lite.common.log.ActionLogService actionLogService;

    public RequirementService(RequirementMapper requirementMapper,
                              RequirementHistoryMapper requirementHistoryMapper,
                              com.item.lite.common.log.ActionLogService actionLogService) {
        this.requirementMapper = requirementMapper;
        this.requirementHistoryMapper = requirementHistoryMapper;
        this.actionLogService = actionLogService;
    }

    public PageResult<Requirement> list(Long pageNum, Long pageSize, String keyword, String status) {
        Page<Requirement> page = new Page<>(PageResult.normalizePageNum(pageNum), PageResult.normalizePageSize(pageSize));
        LambdaQueryWrapper<Requirement> wrapper = new LambdaQueryWrapper<Requirement>()
                .orderByDesc(Requirement::getId);
        if (keyword != null && !keyword.isBlank()) {
            wrapper.like(Requirement::getTitle, keyword.trim());
        }
        if (status != null && !status.isBlank()) {
            wrapper.eq(Requirement::getStatus, status.trim());
        }
        requirementMapper.selectPage(page, wrapper);
        return PageResult.of(page);
    }

    public Requirement getById(Long id) {
        return requirementMapper.selectById(id);
    }

    public PageResult<RequirementHistory> histories(Long requirementId, Long pageNum, Long pageSize) {
        Page<RequirementHistory> page = new Page<>(PageResult.normalizePageNum(pageNum), PageResult.normalizePageSize(pageSize));
        requirementHistoryMapper.selectPage(page, new LambdaQueryWrapper<RequirementHistory>()
                .eq(RequirementHistory::getRequirementId, requirementId)
                .orderByDesc(RequirementHistory::getId));
        return PageResult.of(page);
    }

    public Requirement save(Requirement requirement, Long userId, String roleCode) {
        requireManagerRole(roleCode, "只有产品经理或管理员可以创建需求");
        requirement.setId(null);
        if (requirement.getPriority() == null || requirement.getPriority().isBlank()) {
            requirement.setPriority("P3");
        }
        if (requirement.getStatus() == null || requirement.getStatus().isBlank()) {
            requirement.setStatus("DRAFT");
        }
        if (requirement.getEstimateHours() == null) {
            requirement.setEstimateHours(BigDecimal.ZERO);
        }
        requirement.setCreateBy(userId == null ? 1L : userId);
        requirementMapper.insert(requirement);
        actionLogService.log("requirement", requirement.getId(), "创建需求", "title", "", requirement.getTitle(), userId);
        return requirement;
    }

    public void updateStatus(Long id, String status, Long userId, String roleCode) {
        requireManagerRole(roleCode, "只有产品经理或管理员可以变更需求状态");
        Requirement db = getRequirementOrThrow(id);
        if (isRequirementLocked(db.getStatus())) {
            throw new RuntimeException("已发布需求不能再修改");
        }
        if ("RELEASED".equals(status)) {
            throw new RuntimeException("请通过版本发版操作发布需求");
        }
        String oldStatus = db.getStatus();
        db.setStatus(status);
        requirementMapper.updateById(db);
        actionLogService.log("requirement", id, "更新状态", "status", oldStatus, status, userId);
    }

    public void update(Requirement requirement, Long userId, String roleCode) {
        requireManagerRole(roleCode, "只有产品经理或管理员可以编辑需求");
        Requirement db = getRequirementOrThrow(requirement.getId());
        if (isRequirementLocked(db.getStatus())) {
            throw new RuntimeException("已发布需求不能再修改");
        }
        if ("RELEASED".equals(requirement.getStatus())) {
            throw new RuntimeException("请通过版本发版操作发布需求");
        }
        recordHistory(db.getId(), "title", db.getTitle(), requirement.getTitle(), userId);
        recordHistory(db.getId(), "description", db.getDescription(), requirement.getDescription(), userId);
        recordHistory(db.getId(), "priority", db.getPriority(), requirement.getPriority(), userId);
        recordHistory(db.getId(), "status", db.getStatus(), requirement.getStatus(), userId);
        Requirement before = copyRequirement(db);
        db.setProductId(requirement.getProductId());
        db.setProjectId(requirement.getProjectId());
        db.setVersionId(requirement.getVersionId());
        db.setTitle(requirement.getTitle());
        db.setDescription(requirement.getDescription());
        db.setPriority(requirement.getPriority());
        if (requirement.getEstimateHours() != null) {
            db.setEstimateHours(requirement.getEstimateHours());
        }
        requirementMapper.updateById(db);
        recordUpdateLogs(before, db, userId);
    }

    public void workflow(Long id, String action, Long userId, String roleCode) {
        requireManagerRole(roleCode, "只有产品经理或管理员可以执行需求流程动作");
        Requirement db = getRequirementOrThrow(id);
        if (isRequirementLocked(db.getStatus())) {
            throw new RuntimeException("已发布需求不能再修改");
        }
        switch (action == null ? "" : action.trim().toUpperCase()) {
            case "SUBMIT_REVIEW" -> changeWorkflowStatus(db, "PENDING_REVIEW", "提交评审", userId, "DRAFT", "REJECTED");
            case "APPROVE" -> changeWorkflowStatus(db, "APPROVED", "评审通过", userId, "PENDING_REVIEW");
            case "REJECT" -> changeWorkflowStatus(db, "REJECTED", "评审驳回", userId, "PENDING_REVIEW");
            default -> throw new RuntimeException("不支持的需求动作: " + action);
        }
    }

    private void changeWorkflowStatus(Requirement requirement,
                                      String targetStatus,
                                      String actionType,
                                      Long userId,
                                      String... allowedCurrentStatus) {
        boolean matched = false;
        for (String allowed : allowedCurrentStatus) {
            if (Objects.equals(allowed, requirement.getStatus())) {
                matched = true;
                break;
            }
        }
        if (!matched) {
            throw new RuntimeException("当前需求状态不允许执行该操作");
        }
        String oldStatus = requirement.getStatus();
        requirement.setStatus(targetStatus);
        requirementMapper.updateById(requirement);
        actionLogService.log("requirement", requirement.getId(), actionType, "status", oldStatus, targetStatus, userId);
        recordHistory(requirement.getId(), "status", oldStatus, targetStatus, userId);
    }

    private void recordHistory(Long requirementId, String fieldName, String oldValue, String newValue, Long userId) {
        String oldText = oldValue == null ? "" : oldValue;
        String newText = newValue == null ? "" : newValue;
        if (oldText.equals(newText)) {
            return;
        }
        RequirementHistory history = new RequirementHistory();
        history.setRequirementId(requirementId);
        history.setFieldName(fieldName);
        history.setOldValue(oldValue);
        history.setNewValue(newValue);
        history.setChangeBy(userId == null ? 1L : userId);
        history.setChangeTime(LocalDateTime.now());
        requirementHistoryMapper.insert(history);
    }

    private Requirement getRequirementOrThrow(Long id) {
        Requirement db = requirementMapper.selectById(id);
        if (db == null) {
            throw new RuntimeException("需求不存在");
        }
        return db;
    }

    private void requireManagerRole(String roleCode, String message) {
        if (!"ADMIN".equals(roleCode) && !"PM".equals(roleCode)) {
            throw new RuntimeException(message);
        }
    }

    private boolean isRequirementLocked(String status) {
        return "RELEASED".equals(status);
    }

    private Requirement copyRequirement(Requirement source) {
        Requirement target = new Requirement();
        target.setId(source.getId());
        target.setProductId(source.getProductId());
        target.setProjectId(source.getProjectId());
        target.setVersionId(source.getVersionId());
        target.setTitle(source.getTitle());
        target.setDescription(source.getDescription());
        target.setPriority(source.getPriority());
        target.setStatus(source.getStatus());
        target.setEstimateHours(source.getEstimateHours());
        target.setCreateBy(source.getCreateBy());
        return target;
    }

    private void recordUpdateLogs(Requirement before, Requirement after, Long userId) {
        logFieldChange(after.getId(), "productId", before.getProductId(), after.getProductId(), userId);
        logFieldChange(after.getId(), "projectId", before.getProjectId(), after.getProjectId(), userId);
        logFieldChange(after.getId(), "versionId", before.getVersionId(), after.getVersionId(), userId);
        logFieldChange(after.getId(), "title", before.getTitle(), after.getTitle(), userId);
        logFieldChange(after.getId(), "description", before.getDescription(), after.getDescription(), userId);
        logFieldChange(after.getId(), "priority", before.getPriority(), after.getPriority(), userId);
        logFieldChange(after.getId(), "estimateHours", before.getEstimateHours(), after.getEstimateHours(), userId);
    }

    private void logFieldChange(Long requirementId, String fieldName, Object oldValue, Object newValue, Long userId) {
        String oldText = oldValue == null ? "" : String.valueOf(oldValue);
        String newText = newValue == null ? "" : String.valueOf(newValue);
        if (Objects.equals(oldText, newText)) {
            return;
        }
        actionLogService.log("requirement", requirementId, "编辑需求", fieldName, oldText, newText, userId);
    }
}
