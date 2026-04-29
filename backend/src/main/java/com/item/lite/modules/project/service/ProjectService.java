package com.item.lite.modules.project.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.item.lite.modules.project.entity.Project;
import com.item.lite.modules.project.entity.ProjectMember;
import com.item.lite.modules.project.mapper.ProjectMapper;
import com.item.lite.modules.project.mapper.ProjectMemberMapper;
import com.item.lite.common.log.ActionLogService;
import com.item.lite.common.response.PageResult;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Objects;

@Service
public class ProjectService {

    private final ProjectMapper projectMapper;
    private final ProjectMemberMapper projectMemberMapper;
    private final ActionLogService actionLogService;

    public ProjectService(ProjectMapper projectMapper, ProjectMemberMapper projectMemberMapper, ActionLogService actionLogService) {
        this.projectMapper = projectMapper;
        this.projectMemberMapper = projectMemberMapper;
        this.actionLogService = actionLogService;
    }

    public PageResult<Project> list(Long pageNum, Long pageSize) {
        Page<Project> page = new Page<>(PageResult.normalizePageNum(pageNum), PageResult.normalizePageSize(pageSize));
        projectMapper.selectPage(page, new LambdaQueryWrapper<Project>().orderByDesc(Project::getId));
        return PageResult.of(page);
    }

    public Project getById(Long id) {
        return projectMapper.selectById(id);
    }

    public Project save(Project project) {
        project.setId(null);
        if (project.getStatus() == null || project.getStatus().isBlank()) {
            project.setStatus("INIT");
        }
        projectMapper.insert(project);
        return project;
    }

    public void update(Project project, Long userId) {
        Project db = projectMapper.selectById(project.getId());
        if (db == null) {
            throw new RuntimeException("项目不存在");
        }
        if ("DONE".equals(db.getStatus())) {
            throw new RuntimeException("已完成项目不能再修改");
        }
        Project before = copyProject(db);
        db.setName(project.getName());
        db.setDescription(project.getDescription());
        db.setOwnerId(project.getOwnerId());
        db.setStartTime(project.getStartTime());
        db.setEndTime(project.getEndTime());
        db.setStatus(project.getStatus());
        projectMapper.updateById(db);
        recordUpdateLogs(before, db, userId);
    }

    public PageResult<ProjectMember> members(Long projectId, Long pageNum, Long pageSize) {
        Page<ProjectMember> page = new Page<>(PageResult.normalizePageNum(pageNum), PageResult.normalizePageSize(pageSize));
        projectMemberMapper.selectPage(page, new LambdaQueryWrapper<ProjectMember>()
                .eq(ProjectMember::getProjectId, projectId)
                .orderByDesc(ProjectMember::getId));
        return PageResult.of(page);
    }

    public void addMember(ProjectMember projectMember) {
        projectMember.setId(null);
        if (projectMember.getProjectRole() == null || projectMember.getProjectRole().isBlank()) {
            projectMember.setProjectRole("MEMBER");
        }
        projectMemberMapper.insert(projectMember);
    }

    public void updateStatus(Long id, String status, Long userId) {
        Project db = projectMapper.selectById(id);
        if (db == null) {
            throw new RuntimeException("项目不存在");
        }
        if ("DONE".equals(db.getStatus())) {
            throw new RuntimeException("已完成项目不能再修改");
        }
        String oldStatus = db.getStatus();
        db.setStatus(status);
        projectMapper.updateById(db);
        actionLogService.log("project", id, "更新状态", "status", oldStatus, status, userId);
    }

    private Project copyProject(Project source) {
        Project target = new Project();
        target.setId(source.getId());
        target.setName(source.getName());
        target.setDescription(source.getDescription());
        target.setOwnerId(source.getOwnerId());
        target.setStartTime(source.getStartTime());
        target.setEndTime(source.getEndTime());
        target.setStatus(source.getStatus());
        return target;
    }

    private void recordUpdateLogs(Project before, Project after, Long userId) {
        logFieldChange(after.getId(), "name", before.getName(), after.getName(), userId);
        logFieldChange(after.getId(), "description", before.getDescription(), after.getDescription(), userId);
        logFieldChange(after.getId(), "ownerId", before.getOwnerId(), after.getOwnerId(), userId);
        logFieldChange(after.getId(), "startTime", before.getStartTime(), after.getStartTime(), userId);
        logFieldChange(after.getId(), "endTime", before.getEndTime(), after.getEndTime(), userId);
    }

    private void logFieldChange(Long projectId, String fieldName, Object oldValue, Object newValue, Long userId) {
        String oldText = oldValue == null ? "" : String.valueOf(oldValue);
        String newText = newValue == null ? "" : String.valueOf(newValue);
        if (Objects.equals(oldText, newText)) {
            return;
        }
        actionLogService.log("project", projectId, "编辑项目", fieldName, oldText, newText, userId);
    }
}
