package com.item.lite.modules.requirement.controller;

import com.item.lite.common.attachment.Attachment;
import com.item.lite.common.attachment.AttachmentService;
import com.item.lite.common.response.Result;
import com.item.lite.common.response.PageResult;
import com.item.lite.modules.requirement.entity.Requirement;
import com.item.lite.modules.requirement.entity.RequirementHistory;
import com.item.lite.modules.requirement.service.RequirementService;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/requirements")
public class RequirementController {

    private final RequirementService requirementService;
    private final AttachmentService attachmentService;

    public RequirementController(RequirementService requirementService, AttachmentService attachmentService) {
        this.requirementService = requirementService;
        this.attachmentService = attachmentService;
    }

    @GetMapping
    public Result<PageResult<Requirement>> list(@RequestParam(required = false) Long pageNum,
                                                @RequestParam(required = false) Long pageSize,
                                                @RequestParam(required = false) String keyword,
                                                @RequestParam(required = false) String status) {
        return Result.success(requirementService.list(pageNum, pageSize, keyword, status));
    }

    @GetMapping("/{id}")
    public Result<Requirement> detail(@PathVariable Long id) {
        return Result.success(requirementService.getById(id));
    }

    @GetMapping("/{id}/histories")
    public Result<PageResult<RequirementHistory>> histories(@PathVariable Long id,
                                                            @RequestParam(required = false) Long pageNum,
                                                            @RequestParam(required = false) Long pageSize) {
        return Result.success(requirementService.histories(id, pageNum, pageSize));
    }

    @PostMapping
    public Result<Requirement> save(@RequestBody Requirement requirement) {
        return Result.success(requirementService.save(requirement, getCurrentUserId(), getCurrentRoleCode()));
    }

    @PutMapping("/{id}/status")
    public Result<Void> updateStatus(@PathVariable Long id, @RequestBody java.util.Map<String, String> body) {
        Long userId = getCurrentUserId();
        requirementService.updateStatus(id, body.get("status"), userId, getCurrentRoleCode());
        return Result.success(null);
    }

    @PutMapping("/{id}")
    public Result<Void> update(@PathVariable Long id, @RequestBody Requirement requirement) {
        Long userId = getCurrentUserId();
        requirement.setId(id);
        requirementService.update(requirement, userId, getCurrentRoleCode());
        return Result.success(null);
    }

    @PostMapping("/{id}/workflow")
    public Result<Void> workflow(@PathVariable Long id, @RequestBody java.util.Map<String, String> body) {
        requirementService.workflow(id, body.get("action"), getCurrentUserId(), getCurrentRoleCode());
        return Result.success(null);
    }

    @GetMapping("/{id}/attachments")
    public Result<List<Attachment>> attachments(@PathVariable Long id) {
        ensureRequirementExists(id);
        return Result.success(attachmentService.list("requirement", id));
    }

    @PostMapping("/{id}/attachments")
    public Result<Attachment> uploadAttachment(@PathVariable Long id, @RequestParam("file") MultipartFile file) {
        ensureRequirementExists(id);
        return Result.success(attachmentService.upload("requirement", id, file, getCurrentUserId()));
    }

    @DeleteMapping("/{id}/attachments/{attachmentId}")
    public Result<Void> deleteAttachment(@PathVariable Long id, @PathVariable Long attachmentId) {
        ensureRequirementExists(id);
        attachmentService.delete("requirement", id, attachmentId, getCurrentUserId());
        return Result.success(null);
    }

    private void ensureRequirementExists(Long id) {
        if (requirementService.getById(id) == null) {
            throw new RuntimeException("需求不存在");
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
