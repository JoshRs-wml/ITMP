package com.item.lite.modules.task.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.item.lite.common.response.PageResult;
import com.item.lite.modules.requirement.entity.Requirement;
import com.item.lite.modules.requirement.mapper.RequirementMapper;
import com.item.lite.modules.task.entity.Task;
import com.item.lite.modules.task.entity.TaskComment;
import com.item.lite.modules.task.mapper.TaskCommentMapper;
import com.item.lite.modules.task.mapper.TaskMapper;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;
import java.util.Objects;

@Service
public class TaskService {

    private static final String STATUS_TODO = "TODO";
    private static final String STATUS_DOING = "DOING";
    private static final String STATUS_DONE = "DONE";
    private static final String STATUS_CLOSED = "CLOSED";

    private final TaskMapper taskMapper;
    private final TaskCommentMapper taskCommentMapper;
    private final RequirementMapper requirementMapper;
    private final com.item.lite.common.log.ActionLogService actionLogService;

    public TaskService(TaskMapper taskMapper,
                       TaskCommentMapper taskCommentMapper,
                       RequirementMapper requirementMapper,
                       com.item.lite.common.log.ActionLogService actionLogService) {
        this.taskMapper = taskMapper;
        this.taskCommentMapper = taskCommentMapper;
        this.requirementMapper = requirementMapper;
        this.actionLogService = actionLogService;
    }

    public PageResult<Task> list(Long pageNum,
                                 Long pageSize,
                                 String keyword,
                                 String status,
                                 Long requirementId,
                                 Long assigneeId) {
        Page<Task> page = new Page<>(PageResult.normalizePageNum(pageNum), PageResult.normalizePageSize(pageSize));
        LambdaQueryWrapper<Task> wrapper = new LambdaQueryWrapper<Task>()
                .orderByDesc(Task::getId);
        if (keyword != null && !keyword.isBlank()) {
            wrapper.like(Task::getTitle, keyword.trim());
        }
        if (status != null && !status.isBlank()) {
            wrapper.eq(Task::getStatus, status.trim());
        }
        if (requirementId != null) {
            wrapper.eq(Task::getRequirementId, requirementId);
        }
        if (assigneeId != null) {
            wrapper.eq(Task::getAssigneeId, assigneeId);
        }
        taskMapper.selectPage(page, wrapper);
        return PageResult.of(page);
    }

    public Task getById(Long id) {
        return taskMapper.selectById(id);
    }

    public PageResult<TaskComment> comments(Long taskId, Long pageNum, Long pageSize) {
        Page<TaskComment> page = new Page<>(PageResult.normalizePageNum(pageNum), PageResult.normalizePageSize(pageSize));
        taskCommentMapper.selectPage(page, new LambdaQueryWrapper<TaskComment>()
                .eq(TaskComment::getTaskId, taskId)
                .orderByDesc(TaskComment::getId));
        return PageResult.of(page);
    }

    public Task save(Task task, Long userId, String roleCode) {
        requireManagerRole(roleCode, "只有产品经理或管理员可以创建任务");
        task.setId(null);
        Requirement requirement = validateRequirementForTask(task.getRequirementId());
        validateAssignee(task.getAssigneeId());
        task.setProjectId(resolveProjectId(task.getProjectId(), requirement, null));
        task.setVersionId(resolveVersionId(task.getVersionId(), requirement, null));
        if (task.getPriority() == null || task.getPriority().isBlank()) {
            task.setPriority("P3");
        }
        task.setStatus(STATUS_TODO);
        if (task.getWorkHours() == null) {
            task.setWorkHours(BigDecimal.ZERO);
        }
        task.setStartTime(null);
        task.setEndTime(null);
        task.setCreateBy(userId == null ? 1L : userId);
        taskMapper.insert(task);
        actionLogService.log("task", task.getId(), "创建任务", "title", "", task.getTitle(), userId);
        actionLogService.log("task", task.getId(), "设定负责人", "assigneeId", "", String.valueOf(task.getAssigneeId()), userId);
        syncRequirementStatusByTasks(task.getRequirementId(), userId);
        return task;
    }

    public void updateStatus(Long id, String status, Long userId, String roleCode) {
        Task db = getTaskOrThrow(id);
        String normalizedStatus = normalizeStatus(status);
        if (STATUS_DOING.equals(normalizedStatus)) {
            if (!canOperateOwnTask(db, userId, roleCode)) {
                throw new RuntimeException("只有任务执行人可以开始任务");
            }
            performStatusChange(db, STATUS_DOING, "开始任务", userId);
            return;
        }
        if (STATUS_DONE.equals(normalizedStatus)) {
            if (!canOperateOwnTask(db, userId, roleCode)) {
                throw new RuntimeException("只有任务执行人可以完成任务");
            }
            performStatusChange(db, STATUS_DONE, "完成任务", userId);
            return;
        }
        requireManagerRole(roleCode, "只有产品经理或管理员可以变更任务状态");
        performStatusChange(db, normalizedStatus, "更新状态", userId);
    }

    public void update(Task task, Long userId, String roleCode) {
        requireManagerRole(roleCode, "只有产品经理或管理员可以编辑任务");
        Task db = getTaskOrThrow(task.getId());
        if (isTerminalStatus(db.getStatus())) {
            throw new RuntimeException("已完成或已关闭任务不能直接编辑，请先重新打开");
        }
        Requirement requirement = validateRequirementForTask(task.getRequirementId());
        validateAssignee(task.getAssigneeId());
        Task before = copyTask(db);
        db.setProjectId(resolveProjectId(task.getProjectId(), requirement, db.getProjectId()));
        db.setRequirementId(task.getRequirementId());
        db.setVersionId(resolveVersionId(task.getVersionId(), requirement, db.getVersionId()));
        db.setTitle(task.getTitle());
        db.setDescription(task.getDescription());
        db.setAssigneeId(task.getAssigneeId());
        db.setPriority(task.getPriority());
        db.setDueTime(task.getDueTime());
        if (task.getWorkHours() != null) {
            BigDecimal currentHours = db.getWorkHours() == null ? BigDecimal.ZERO : db.getWorkHours();
            db.setWorkHours(currentHours.add(task.getWorkHours()));
        }
        if ("PENDING_ASSIGN".equalsIgnoreCase(db.getStatus())) {
            db.setStatus(STATUS_TODO);
        }
        taskMapper.updateById(db);
        recordUpdateLogs(before, db, userId);
        syncRequirementStatusByTasks(before.getRequirementId(), userId);
        if (!Objects.equals(before.getRequirementId(), db.getRequirementId())) {
            syncRequirementStatusByTasks(db.getRequirementId(), userId);
        }
    }

    public void workflow(Long id, String action, Long assigneeId, Long userId, String roleCode) {
        Task db = getTaskOrThrow(id);
        String normalizedAction = action == null ? "" : action.trim().toUpperCase(Locale.ROOT);
        switch (normalizedAction) {
            case "ASSIGN" -> updateTaskOwner(db, assigneeId, userId, roleCode);
            case "START" -> {
                if (!canOperateOwnTask(db, userId, roleCode)) {
                    throw new RuntimeException("只有任务执行人可以开始任务");
                }
                performStatusChange(db, STATUS_DOING, "开始任务", userId);
            }
            case "COMPLETE" -> {
                if (!canOperateOwnTask(db, userId, roleCode)) {
                    throw new RuntimeException("只有任务执行人可以完成任务");
                }
                performStatusChange(db, STATUS_DONE, "完成任务", userId);
            }
            case "REOPEN" -> reopenTask(db, userId, roleCode);
            case "CLOSE" -> closeTask(db, userId, roleCode);
            default -> throw new RuntimeException("不支持的任务动作: " + action);
        }
    }

    public void addComment(Long taskId, TaskComment taskComment, Long userId) {
        getTaskOrThrow(taskId);
        taskComment.setId(null);
        taskComment.setTaskId(taskId);
        taskComment.setCreateBy(userId == null ? 1L : userId);
        taskCommentMapper.insert(taskComment);
        actionLogService.log("task", taskId, "添加评论", "comment", "", taskComment.getContent(), userId);
    }

    private void updateTaskOwner(Task db, Long assigneeId, Long userId, String roleCode) {
        requireManagerRole(roleCode, "只有产品经理或管理员可以调整任务负责人");
        validateAssignee(assigneeId);
        if (isTerminalStatus(db.getStatus())) {
            throw new RuntimeException("已完成或已关闭任务不能直接调整负责人，请先重新打开");
        }
        String oldAssignee = db.getAssigneeId() == null ? "" : String.valueOf(db.getAssigneeId());
        db.setAssigneeId(assigneeId);
        taskMapper.updateById(db);
        actionLogService.log("task", db.getId(), "调整负责人", "assigneeId", oldAssignee, String.valueOf(assigneeId), userId);
    }

    private void reopenTask(Task db, Long userId, String roleCode) {
        requireManagerRole(roleCode, "只有产品经理或管理员可以重新打开任务");
        if (!STATUS_DONE.equals(db.getStatus()) && !STATUS_CLOSED.equals(db.getStatus())) {
            throw new RuntimeException("只有已完成或已关闭任务可重新打开");
        }
        performStatusChange(db, STATUS_TODO, "重新打开任务", userId);
        db.setEndTime(null);
        taskMapper.updateById(db);
    }

    private void closeTask(Task db, Long userId, String roleCode) {
        requireManagerRole(roleCode, "只有产品经理或管理员可以关闭任务");
        if (STATUS_CLOSED.equals(db.getStatus())) {
            throw new RuntimeException("任务已关闭");
        }
        performStatusChange(db, STATUS_CLOSED, "关闭任务", userId);
    }

    private void performStatusChange(Task db, String newStatus, String actionType, Long userId) {
        String normalizedStatus = normalizeStatus(newStatus);
        validateTransition(db, normalizedStatus);
        String oldStatus = db.getStatus();
        db.setStatus(normalizedStatus);
        if (STATUS_DOING.equals(normalizedStatus) && db.getStartTime() == null) {
            db.setStartTime(LocalDateTime.now());
        }
        if (STATUS_DONE.equals(normalizedStatus)) {
            db.setEndTime(LocalDateTime.now());
        }
        if (!STATUS_DONE.equals(normalizedStatus) && !STATUS_CLOSED.equals(normalizedStatus)) {
            db.setEndTime(null);
        }
        taskMapper.updateById(db);
        actionLogService.log("task", db.getId(), actionType, "status", oldStatus, normalizedStatus, userId);
        syncRequirementStatusByTasks(db.getRequirementId(), userId);
    }

    private void validateTransition(Task db, String targetStatus) {
        String currentStatus = normalizeStatus(db.getStatus());
        if (Objects.equals(currentStatus, targetStatus)) {
            throw new RuntimeException("任务已处于当前状态");
        }
        if (STATUS_TODO.equals(targetStatus)) {
            return;
        }
        if (STATUS_DOING.equals(targetStatus) && !STATUS_TODO.equals(currentStatus)) {
            throw new RuntimeException("只有待开始任务可以进入进行中");
        }
        if (STATUS_DONE.equals(targetStatus) && !STATUS_DOING.equals(currentStatus)) {
            throw new RuntimeException("只有进行中任务可以完成");
        }
        if (STATUS_CLOSED.equals(targetStatus) && STATUS_DONE.equals(currentStatus)) {
            return;
        }
    }

    private Requirement validateRequirementForTask(Long requirementId) {
        if (requirementId == null) {
            throw new RuntimeException("请选择关联需求");
        }
        Requirement requirement = requirementMapper.selectById(requirementId);
        if (requirement == null) {
            throw new RuntimeException("关联需求不存在");
        }
        if ("DRAFT".equals(requirement.getStatus()) || "PENDING_REVIEW".equals(requirement.getStatus()) || "REJECTED".equals(requirement.getStatus())) {
            throw new RuntimeException("需求未评审通过，不能创建或调整任务");
        }
        if ("RELEASED".equals(requirement.getStatus())) {
            throw new RuntimeException("已发布需求不能新增任务");
        }
        return requirement;
    }

    private Long resolveProjectId(Long projectId, Requirement requirement, Long fallbackProjectId) {
        if (projectId != null) {
            return projectId;
        }
        if (requirement.getProjectId() != null) {
            return requirement.getProjectId();
        }
        if (fallbackProjectId != null) {
            return fallbackProjectId;
        }
        throw new RuntimeException("关联需求未绑定项目，无法创建任务");
    }

    private Long resolveVersionId(Long versionId, Requirement requirement, Long fallbackVersionId) {
        if (versionId != null) {
            return versionId;
        }
        if (requirement.getVersionId() != null) {
            return requirement.getVersionId();
        }
        return fallbackVersionId;
    }

    private Task getTaskOrThrow(Long id) {
        Task db = taskMapper.selectById(id);
        if (db == null) {
            throw new RuntimeException("任务不存在");
        }
        return db;
    }

    private boolean canOperateOwnTask(Task task, Long userId, String roleCode) {
        return isManagerRole(roleCode) || Objects.equals(task.getAssigneeId(), userId);
    }

    private void requireManagerRole(String roleCode, String message) {
        if (!isManagerRole(roleCode)) {
            throw new RuntimeException(message);
        }
    }

    private boolean isManagerRole(String roleCode) {
        return "ADMIN".equals(roleCode) || "PM".equals(roleCode);
    }

    private boolean isTerminalStatus(String status) {
        return STATUS_DONE.equals(normalizeStatus(status)) || STATUS_CLOSED.equals(normalizeStatus(status));
    }

    private String normalizeStatus(String status) {
        if (status == null || status.isBlank()) {
            return STATUS_TODO;
        }
        return switch (status.trim().toUpperCase(Locale.ROOT)) {
            case "BACKLOG", "PENDING_ASSIGN", "TODO" -> STATUS_TODO;
            case "IN_PROGRESS", "DOING" -> STATUS_DOING;
            case "DONE" -> STATUS_DONE;
            case "CLOSED" -> STATUS_CLOSED;
            default -> throw new RuntimeException("不支持的任务状态: " + status);
        };
    }

    private void syncRequirementStatusByTasks(Long requirementId, Long userId) {
        if (requirementId == null) {
            return;
        }
        Requirement requirement = requirementMapper.selectById(requirementId);
        if (requirement == null) {
            return;
        }
        if ("RELEASED".equals(requirement.getStatus()) || "REJECTED".equals(requirement.getStatus())
                || "DRAFT".equals(requirement.getStatus()) || "PENDING_REVIEW".equals(requirement.getStatus())) {
            return;
        }
        List<Task> tasks = taskMapper.selectList(new LambdaQueryWrapper<Task>()
                .eq(Task::getRequirementId, requirementId));
        if (tasks.isEmpty()) {
            return;
        }
        boolean allTerminal = tasks.stream().allMatch(task -> STATUS_DONE.equals(normalizeStatus(task.getStatus())) || STATUS_CLOSED.equals(normalizeStatus(task.getStatus())));
        boolean anyDoing = tasks.stream().anyMatch(task -> STATUS_DOING.equals(normalizeStatus(task.getStatus())));
        String targetStatus = allTerminal ? "DONE" : (anyDoing ? "IN_DEV" : "APPROVED");
        if (Objects.equals(requirement.getStatus(), targetStatus)) {
            return;
        }
        String oldStatus = requirement.getStatus();
        requirement.setStatus(targetStatus);
        requirementMapper.updateById(requirement);
        actionLogService.log("requirement", requirementId, "任务联动", "status", oldStatus, targetStatus, userId);
    }

    private Task copyTask(Task source) {
        Task target = new Task();
        target.setId(source.getId());
        target.setProjectId(source.getProjectId());
        target.setRequirementId(source.getRequirementId());
        target.setVersionId(source.getVersionId());
        target.setTitle(source.getTitle());
        target.setDescription(source.getDescription());
        target.setAssigneeId(source.getAssigneeId());
        target.setPriority(source.getPriority());
        target.setStatus(source.getStatus());
        target.setStartTime(source.getStartTime());
        target.setEndTime(source.getEndTime());
        target.setDueTime(source.getDueTime());
        target.setWorkHours(source.getWorkHours());
        target.setCreateBy(source.getCreateBy());
        return target;
    }

    private void recordUpdateLogs(Task before, Task after, Long userId) {
        logFieldChange(after.getId(), "projectId", before.getProjectId(), after.getProjectId(), "编辑任务", userId);
        logFieldChange(after.getId(), "requirementId", before.getRequirementId(), after.getRequirementId(), "编辑任务", userId);
        logFieldChange(after.getId(), "versionId", before.getVersionId(), after.getVersionId(), "编辑任务", userId);
        logFieldChange(after.getId(), "title", before.getTitle(), after.getTitle(), "编辑任务", userId);
        logFieldChange(after.getId(), "description", before.getDescription(), after.getDescription(), "编辑任务", userId);
        logFieldChange(after.getId(), "assigneeId", before.getAssigneeId(), after.getAssigneeId(), "调整负责人", userId);
        logFieldChange(after.getId(), "priority", before.getPriority(), after.getPriority(), "编辑任务", userId);
        logFieldChange(after.getId(), "status", before.getStatus(), after.getStatus(), "编辑任务", userId);
        logFieldChange(after.getId(), "dueTime", before.getDueTime(), after.getDueTime(), "编辑任务", userId);
        logFieldChange(after.getId(), "workHours", before.getWorkHours(), after.getWorkHours(), "更新工时", userId);
    }

    private void validateAssignee(Long assigneeId) {
        if (assigneeId == null) {
            throw new RuntimeException("请选择任务负责人");
        }
    }

    private void logFieldChange(Long taskId, String fieldName, Object oldValue, Object newValue, String actionType, Long userId) {
        String oldText = toLogText(oldValue);
        String newText = toLogText(newValue);
        if (Objects.equals(oldText, newText)) {
            return;
        }
        actionLogService.log("task", taskId, actionType, fieldName, oldText, newText, userId);
    }

    private String toLogText(Object value) {
        if (value == null) {
            return "";
        }
        if (value instanceof BigDecimal decimal) {
            return decimal.stripTrailingZeros().toPlainString();
        }
        return String.valueOf(value);
    }
}
