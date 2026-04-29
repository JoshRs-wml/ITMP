package com.item.lite.modules.task.controller;

import com.item.lite.common.attachment.Attachment;
import com.item.lite.common.attachment.AttachmentService;
import com.item.lite.common.response.Result;
import com.item.lite.common.response.PageResult;
import com.item.lite.modules.task.entity.Task;
import com.item.lite.modules.task.entity.TaskComment;
import com.item.lite.modules.task.service.TaskService;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/tasks")
public class TaskController {

    private final TaskService taskService;
    private final AttachmentService attachmentService;

    public TaskController(TaskService taskService, AttachmentService attachmentService) {
        this.taskService = taskService;
        this.attachmentService = attachmentService;
    }

    @GetMapping
    public Result<PageResult<Task>> list(@RequestParam(required = false) Long pageNum,
                                         @RequestParam(required = false) Long pageSize,
                                         @RequestParam(required = false) String keyword,
                                         @RequestParam(required = false) String status,
                                         @RequestParam(required = false) Long requirementId,
                                         @RequestParam(required = false) Long assigneeId) {
        return Result.success(taskService.list(pageNum, pageSize, keyword, status, requirementId, assigneeId));
    }

    @GetMapping("/{id}")
    public Result<Task> detail(@PathVariable Long id) {
        return Result.success(taskService.getById(id));
    }

    @GetMapping("/{id}/comments")
    public Result<PageResult<TaskComment>> comments(@PathVariable Long id,
                                                    @RequestParam(required = false) Long pageNum,
                                                    @RequestParam(required = false) Long pageSize) {
        return Result.success(taskService.comments(id, pageNum, pageSize));
    }

    @PostMapping
    public Result<Task> save(@RequestBody Task task) {
        return Result.success(taskService.save(task, getCurrentUserId(), getCurrentRoleCode()));
    }

    @PutMapping("/{id}/status")
    public Result<Void> updateStatus(@PathVariable Long id, @RequestBody java.util.Map<String, String> body) {
        Long userId = getCurrentUserId();
        taskService.updateStatus(id, body.get("status"), userId, getCurrentRoleCode());
        return Result.success(null);
    }

    @PutMapping("/{id}")
    public Result<Void> update(@PathVariable Long id, @RequestBody Task task) {
        Long userId = getCurrentUserId();
        task.setId(id);
        taskService.update(task, userId, getCurrentRoleCode());
        return Result.success(null);
    }

    @PostMapping("/{id}/workflow")
    public Result<Void> workflow(@PathVariable Long id, @RequestBody java.util.Map<String, Object> body) {
        Long assigneeId = body.get("assigneeId") == null ? null : Long.valueOf(String.valueOf(body.get("assigneeId")));
        taskService.workflow(id, String.valueOf(body.get("action")), assigneeId, getCurrentUserId(), getCurrentRoleCode());
        return Result.success(null);
    }

    @PostMapping("/{id}/comments")
    public Result<Void> addComment(@PathVariable Long id, @RequestBody TaskComment taskComment) {
        taskService.addComment(id, taskComment, getCurrentUserId());
        return Result.success(null);
    }

    @GetMapping("/{id}/attachments")
    public Result<List<Attachment>> attachments(@PathVariable Long id) {
        ensureTaskExists(id);
        return Result.success(attachmentService.list("task", id));
    }

    @PostMapping("/{id}/attachments")
    public Result<Attachment> uploadAttachment(@PathVariable Long id, @RequestParam("file") MultipartFile file) {
        ensureTaskExists(id);
        return Result.success(attachmentService.upload("task", id, file, getCurrentUserId()));
    }

    @DeleteMapping("/{id}/attachments/{attachmentId}")
    public Result<Void> deleteAttachment(@PathVariable Long id, @PathVariable Long attachmentId) {
        ensureTaskExists(id);
        attachmentService.delete("task", id, attachmentId, getCurrentUserId());
        return Result.success(null);
    }

    private void ensureTaskExists(Long id) {
        if (taskService.getById(id) == null) {
            throw new RuntimeException("任务不存在");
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

    private String getCurrentRoleCode() {
        try {
            return ((com.item.lite.common.security.LoginUser) org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication().getPrincipal()).getRoleCode();
        } catch (Exception ignored) {
            return "ADMIN";
        }
    }
}
