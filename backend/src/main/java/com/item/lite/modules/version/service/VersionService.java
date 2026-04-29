package com.item.lite.modules.version.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.item.lite.common.response.PageResult;
import com.item.lite.modules.requirement.entity.Requirement;
import com.item.lite.modules.requirement.mapper.RequirementMapper;
import com.item.lite.modules.task.entity.Task;
import com.item.lite.modules.task.mapper.TaskMapper;
import com.item.lite.modules.version.entity.Version;
import com.item.lite.modules.version.entity.VersionReleaseLog;
import com.item.lite.modules.version.mapper.VersionMapper;
import com.item.lite.modules.version.mapper.VersionReleaseLogMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Objects;
import java.util.stream.Collectors;
import java.util.StringJoiner;

@Service
public class VersionService {

    private final VersionMapper versionMapper;
    private final VersionReleaseLogMapper versionReleaseLogMapper;
    private final RequirementMapper requirementMapper;
    private final TaskMapper taskMapper;
    private final com.item.lite.common.log.ActionLogService actionLogService;

    public VersionService(VersionMapper versionMapper,
                          VersionReleaseLogMapper versionReleaseLogMapper,
                          RequirementMapper requirementMapper,
                          TaskMapper taskMapper, com.item.lite.common.log.ActionLogService actionLogService) {
        this.versionMapper = versionMapper;
        this.versionReleaseLogMapper = versionReleaseLogMapper;
        this.requirementMapper = requirementMapper;
        this.taskMapper = taskMapper;
        this.actionLogService = actionLogService;
    }

    public PageResult<Version> list(Long pageNum, Long pageSize) {
        Page<Version> page = new Page<>(PageResult.normalizePageNum(pageNum), PageResult.normalizePageSize(pageSize));
        versionMapper.selectPage(page, new LambdaQueryWrapper<Version>().orderByDesc(Version::getId));
        return PageResult.of(page);
    }

    public Version getById(Long id) {
        return versionMapper.selectById(id);
    }

    public Version save(Version version, Long userId, String roleCode) {
        requireManagerRole(roleCode, "只有产品经理或管理员可以创建版本");
        validateVersionForSave(version);
        version.setId(null);
        version.setVersionName(version.getVersionName().trim());
        version.setVersionCode(version.getVersionCode().trim());
        if (version.getStatus() == null || version.getStatus().isBlank()) {
            version.setStatus("PLANNING");
        }
        if (version.getGoal() != null) {
            version.setGoal(version.getGoal().trim());
        }
        if (version.getDescription() != null) {
            version.setDescription(version.getDescription().trim());
        }
        version.setReleaseTime(null);
        version.setCreateBy(userId == null ? 1L : userId);
        versionMapper.insertVersion(version);
        return version;
    }

    public void update(Version version, Long userId, String roleCode) {
        requireManagerRole(roleCode, "只有产品经理或管理员可以编辑版本");
        Version db = versionMapper.selectById(version.getId());
        if (db == null) {
            throw new RuntimeException("版本不存在");
        }
        if ("RELEASED".equals(db.getStatus())) {
            throw new RuntimeException("已发布版本不能再修改");
        }
        if ("RELEASED".equals(version.getStatus())) {
            throw new RuntimeException("请通过发版操作发布版本");
        }
        Version before = copyVersion(db);
        db.setProductId(version.getProductId());
        db.setProjectId(version.getProjectId());
        db.setVersionCode(version.getVersionCode());
        db.setVersionName(version.getVersionName());
        db.setGoal(version.getGoal());
        db.setDescription(version.getDescription());
        db.setOwnerId(version.getOwnerId());
        db.setPlanStartTime(version.getPlanStartTime());
        db.setPlanEndTime(version.getPlanEndTime());
        db.setReleaseTime(before.getReleaseTime());
        db.setStatus(version.getStatus());
        versionMapper.updateById(db);
        recordUpdateLogs(before, db, userId);
    }

    public void bindRequirements(Long versionId, List<Long> requirementIds, Long userId, String roleCode) {
        requireManagerRole(roleCode, "只有产品经理或管理员可以关联需求");
        Version version = getEditableVersion(versionId);
        List<Long> ids = requirementIds == null ? new ArrayList<>() : requirementIds;
        List<Requirement> oldRequirements = requirementMapper.selectList(new LambdaQueryWrapper<Requirement>()
                .eq(Requirement::getVersionId, versionId));
        String oldValue = oldRequirements.stream()
                .map(Requirement::getId)
                .sorted()
                .map(String::valueOf)
                .collect(Collectors.joining(", "));

        // Clear removed requirements
        for (Requirement oldReq : oldRequirements) {
            if (!ids.contains(oldReq.getId())) {
                oldReq.setVersionId(null);
                requirementMapper.updateById(oldReq);
            }
        }

        // Add new requirements
        for (Long id : ids) {
            Requirement requirement = requirementMapper.selectById(id);
            if (requirement != null && !versionId.equals(requirement.getVersionId())) {
                requirement.setVersionId(versionId);
                requirementMapper.updateById(requirement);
            }
        }

        String newValue = requirementMapper.selectList(new LambdaQueryWrapper<Requirement>()
                        .eq(Requirement::getVersionId, versionId))
                .stream()
                .map(Requirement::getId)
                .sorted()
                .map(String::valueOf)
                .collect(Collectors.joining(", "));
        if (!Objects.equals(oldValue, newValue)) {
            actionLogService.log("version", version.getId(), "关联需求", "requirementBindings", oldValue, newValue, userId);
        }
    }

    public void bindTasks(Long versionId, List<Long> taskIds, Long userId, String roleCode) {
        requireManagerRole(roleCode, "只有产品经理或管理员可以关联任务");
        Version version = getEditableVersion(versionId);
        List<Long> ids = taskIds == null ? new ArrayList<>() : taskIds;
        List<Task> oldTasks = taskMapper.selectList(new LambdaQueryWrapper<Task>()
                .eq(Task::getVersionId, versionId));
        String oldValue = oldTasks.stream()
                .map(Task::getId)
                .sorted()
                .map(String::valueOf)
                .collect(Collectors.joining(", "));

        // Clear removed tasks
        for (Task oldTask : oldTasks) {
            if (!ids.contains(oldTask.getId())) {
                oldTask.setVersionId(null);
                taskMapper.updateById(oldTask);
            }
        }

        // Add new tasks
        for (Long id : ids) {
            Task task = taskMapper.selectById(id);
            if (task != null && !versionId.equals(task.getVersionId())) {
                task.setVersionId(versionId);
                taskMapper.updateById(task);
            }
        }

        String newValue = taskMapper.selectList(new LambdaQueryWrapper<Task>()
                        .eq(Task::getVersionId, versionId))
                .stream()
                .map(Task::getId)
                .sorted()
                .map(String::valueOf)
                .collect(Collectors.joining(", "));
        if (!Objects.equals(oldValue, newValue)) {
            actionLogService.log("version", version.getId(), "关联任务", "taskBindings", oldValue, newValue, userId);
        }
    }

    public PageResult<VersionReleaseLog> releaseLogs(Long versionId, Long pageNum, Long pageSize) {
        Page<VersionReleaseLog> page = new Page<>(PageResult.normalizePageNum(pageNum), PageResult.normalizePageSize(pageSize));
        versionReleaseLogMapper.selectPage(page, new LambdaQueryWrapper<VersionReleaseLog>()
                .eq(VersionReleaseLog::getVersionId, versionId)
                .orderByDesc(VersionReleaseLog::getId));
        return PageResult.of(page);
    }

    @Transactional
    public void release(Long versionId, Long userId, String roleCode) {
        requireManagerRole(roleCode, "只有产品经理或管理员可以执行发版");
        Version version = versionMapper.selectById(versionId);
        if (version == null) {
            throw new RuntimeException("版本不存在");
        }
        if ("RELEASED".equals(version.getStatus())) {
            throw new RuntimeException("已发布版本不能再修改");
        }
        List<Requirement> requirements = requirementMapper.selectList(new LambdaQueryWrapper<Requirement>()
                .eq(Requirement::getVersionId, versionId));
        List<Task> tasks = taskMapper.selectList(new LambdaQueryWrapper<Task>()
                .eq(Task::getVersionId, versionId));
        if (requirements.isEmpty() && tasks.isEmpty()) {
            throw new RuntimeException("版本未关联需求或任务，不能发版");
        }
        String oldStatus = version.getStatus();
        version.setStatus("RELEASED");
        version.setReleaseTime(LocalDateTime.now());
        versionMapper.updateById(version);
        actionLogService.log("version", versionId, "发版", "status", oldStatus, "RELEASED", userId);

        StringJoiner joiner = new StringJoiner("\n");
        joiner.add("Version: " + version.getVersionCode() + " " + version.getVersionName());
        joiner.add("Requirement count: " + requirements.size());
        for (Requirement requirement : requirements) {
            String requirementOldStatus = requirement.getStatus();
            requirement.setStatus("RELEASED");
            requirementMapper.updateById(requirement);
            actionLogService.log("requirement", requirement.getId(), "发版联动", "status", requirementOldStatus, "RELEASED", userId);
            joiner.add("- Requirement: " + requirement.getTitle());
        }
        joiner.add("Task count: " + tasks.size());
        for (Task task : tasks) {
            joiner.add("- Task: " + task.getTitle() + " [" + task.getStatus() + "]");
        }
        VersionReleaseLog log = new VersionReleaseLog();
        log.setVersionId(versionId);
        log.setLogContent(joiner.toString());
        log.setReleaseUserId(1L);
        log.setReleaseTime(LocalDateTime.now());
        versionReleaseLogMapper.insert(log);
    }

    private Version getEditableVersion(Long versionId) {
        Version version = versionMapper.selectById(versionId);
        if (version == null) {
            throw new RuntimeException("版本不存在");
        }
        if ("RELEASED".equals(version.getStatus())) {
            throw new RuntimeException("已发布版本不能再修改");
        }
        return version;
    }

    private void requireManagerRole(String roleCode, String message) {
        if (!"ADMIN".equals(roleCode) && !"PM".equals(roleCode)) {
            throw new RuntimeException(message);
        }
    }

    private void validateVersionForSave(Version version) {
        if (version == null) {
            throw new RuntimeException("版本数据不能为空");
        }
        if (version.getVersionName() == null || version.getVersionName().isBlank()) {
            throw new RuntimeException("请输入版本名称");
        }
        if (version.getVersionCode() == null || version.getVersionCode().isBlank()) {
            throw new RuntimeException("请输入版本号");
        }
        if (version.getPlanStartTime() != null && version.getPlanEndTime() != null
                && version.getPlanStartTime().isAfter(version.getPlanEndTime())) {
            throw new RuntimeException("计划开始时间不能晚于计划结束时间");
        }
    }

    private Version copyVersion(Version source) {
        Version target = new Version();
        target.setId(source.getId());
        target.setProductId(source.getProductId());
        target.setProjectId(source.getProjectId());
        target.setVersionCode(source.getVersionCode());
        target.setVersionName(source.getVersionName());
        target.setGoal(source.getGoal());
        target.setDescription(source.getDescription());
        target.setOwnerId(source.getOwnerId());
        target.setPlanStartTime(source.getPlanStartTime());
        target.setPlanEndTime(source.getPlanEndTime());
        target.setReleaseTime(source.getReleaseTime());
        target.setStatus(source.getStatus());
        return target;
    }

    private void recordUpdateLogs(Version before, Version after, Long userId) {
        logFieldChange(after.getId(), "productId", before.getProductId(), after.getProductId(), userId);
        logFieldChange(after.getId(), "projectId", before.getProjectId(), after.getProjectId(), userId);
        logFieldChange(after.getId(), "versionCode", before.getVersionCode(), after.getVersionCode(), userId);
        logFieldChange(after.getId(), "versionName", before.getVersionName(), after.getVersionName(), userId);
        logFieldChange(after.getId(), "goal", before.getGoal(), after.getGoal(), userId);
        logFieldChange(after.getId(), "description", before.getDescription(), after.getDescription(), userId);
        logFieldChange(after.getId(), "ownerId", before.getOwnerId(), after.getOwnerId(), userId);
        logFieldChange(after.getId(), "planStartTime", before.getPlanStartTime(), after.getPlanStartTime(), userId);
        logFieldChange(after.getId(), "planEndTime", before.getPlanEndTime(), after.getPlanEndTime(), userId);
        logFieldChange(after.getId(), "status", before.getStatus(), after.getStatus(), userId);
    }

    private void logFieldChange(Long versionId, String fieldName, Object oldValue, Object newValue, Long userId) {
        String oldText = oldValue == null ? "" : String.valueOf(oldValue);
        String newText = newValue == null ? "" : String.valueOf(newValue);
        if (Objects.equals(oldText, newText)) {
            return;
        }
        actionLogService.log("version", versionId, "编辑版本", fieldName, oldText, newText, userId);
    }
}
