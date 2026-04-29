package com.item.lite.modules.project.controller;

import com.item.lite.common.attachment.Attachment;
import com.item.lite.common.attachment.AttachmentService;
import com.item.lite.common.response.Result;
import com.item.lite.common.response.PageResult;
import com.item.lite.modules.project.entity.Project;
import com.item.lite.modules.project.entity.ProjectMember;
import com.item.lite.modules.project.entity.ProjectExcelDTO;
import com.item.lite.modules.project.service.ProjectService;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.bind.annotation.*;
import com.alibaba.excel.EasyExcel;
import jakarta.servlet.http.HttpServletResponse;

import java.io.IOException;
import java.net.URLEncoder;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/projects")
public class ProjectController {

    private final ProjectService projectService;
    private final AttachmentService attachmentService;

    public ProjectController(ProjectService projectService, AttachmentService attachmentService) {
        this.projectService = projectService;
        this.attachmentService = attachmentService;
    }

    @GetMapping
    public Result<PageResult<Project>> list(@RequestParam(required = false) Long pageNum,
                                            @RequestParam(required = false) Long pageSize) {
        return Result.success(projectService.list(pageNum, pageSize));
    }

    @GetMapping("/export")
    public void exportData(HttpServletResponse response) throws IOException {
        response.setContentType("application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
        response.setCharacterEncoding("utf-8");
        String fileName = URLEncoder.encode("项目列表", "UTF-8").replaceAll("\\+", "%20");
        response.setHeader("Content-disposition", "attachment;filename*=utf-8''" + fileName + ".xlsx");

        // Fetch all projects for export
        List<Project> projects = projectService.list(1L, 10000L).getRecords();
        List<ProjectExcelDTO> exportList = projects.stream().map(project -> {
            ProjectExcelDTO dto = new ProjectExcelDTO();
            dto.setId(project.getId());
            dto.setName(project.getName());
            dto.setDescription(project.getDescription());
            dto.setOwnerId(project.getOwnerId());
            dto.setStatus(project.getStatus());
            dto.setStartTime(project.getStartTime());
            dto.setEndTime(project.getEndTime());
            return dto;
        }).collect(Collectors.toList());

        EasyExcel.write(response.getOutputStream(), ProjectExcelDTO.class).sheet("项目数据").doWrite(exportList);
    }

    @PostMapping("/import")
    public Result<Void> importData(@RequestParam("file") MultipartFile file) throws IOException {
        List<ProjectExcelDTO> list = EasyExcel.read(file.getInputStream()).head(ProjectExcelDTO.class).sheet().doReadSync();
        for (ProjectExcelDTO dto : list) {
            Project project = new Project();
            project.setName(dto.getName());
            project.setDescription(dto.getDescription());
            project.setOwnerId(dto.getOwnerId());
            project.setStatus(dto.getStatus() == null ? "INIT" : dto.getStatus());
            project.setStartTime(dto.getStartTime());
            project.setEndTime(dto.getEndTime());
            projectService.save(project);
        }
        return Result.success(null);
    }

    @GetMapping("/{id}")
    public Result<Project> detail(@PathVariable Long id) {
        return Result.success(projectService.getById(id));
    }

    @PostMapping
    public Result<Project> save(@RequestBody Project project) {
        return Result.success(projectService.save(project));
    }

    @PutMapping("/{id}")
    public Result<Void> update(@PathVariable Long id, @RequestBody Project project) {
        Long userId = getCurrentUserId();
        project.setId(id);
        projectService.update(project, userId);
        return Result.success(null);
    }

    @GetMapping("/{id}/members")
    public Result<PageResult<ProjectMember>> members(@PathVariable Long id,
                                                     @RequestParam(required = false) Long pageNum,
                                                     @RequestParam(required = false) Long pageSize) {
        return Result.success(projectService.members(id, pageNum, pageSize));
    }

    @PostMapping("/{id}/members")
    public Result<Void> addMember(@PathVariable Long id, @RequestBody ProjectMember member) {
        member.setProjectId(id);
        projectService.addMember(member);
        return Result.success(null);
    }

    @PutMapping("/{id}/status")
    public Result<Void> updateStatus(@PathVariable Long id, @RequestBody java.util.Map<String, String> body) {
        Long userId = getCurrentUserId();
        projectService.updateStatus(id, body.get("status"), userId);
        return Result.success(null);
    }

    @GetMapping("/{id}/attachments")
    public Result<List<Attachment>> attachments(@PathVariable Long id) {
        ensureProjectExists(id);
        return Result.success(attachmentService.list("project", id));
    }

    @PostMapping("/{id}/attachments")
    public Result<Attachment> uploadAttachment(@PathVariable Long id, @RequestParam("file") MultipartFile file) {
        ensureProjectExists(id);
        return Result.success(attachmentService.upload("project", id, file, getCurrentUserId()));
    }

    @DeleteMapping("/{id}/attachments/{attachmentId}")
    public Result<Void> deleteAttachment(@PathVariable Long id, @PathVariable Long attachmentId) {
        ensureProjectExists(id);
        attachmentService.delete("project", id, attachmentId, getCurrentUserId());
        return Result.success(null);
    }

    private void ensureProjectExists(Long id) {
        if (projectService.getById(id) == null) {
            throw new RuntimeException("项目不存在");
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
