package com.item.lite.common.attachment;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.item.lite.common.log.ActionLogService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.net.MalformedURLException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@Service
public class AttachmentService {

    private static final Set<String> SUPPORTED_MODULES = Set.of("project", "requirement", "task");

    private final AttachmentMapper attachmentMapper;
    private final ActionLogService actionLogService;
    private final Path rootPath;

    public AttachmentService(AttachmentMapper attachmentMapper,
                             ActionLogService actionLogService,
                             @Value("${attachment.storage-path:storage/attachments}") String storagePath) {
        this.attachmentMapper = attachmentMapper;
        this.actionLogService = actionLogService;
        this.rootPath = Paths.get(storagePath).toAbsolutePath().normalize();
    }

    public List<Attachment> list(String moduleName, Long targetId) {
        validateModule(moduleName);
        return attachmentMapper.selectList(new LambdaQueryWrapper<Attachment>()
                .eq(Attachment::getModuleName, moduleName)
                .eq(Attachment::getTargetId, targetId)
                .orderByDesc(Attachment::getId));
    }

    public Attachment upload(String moduleName, Long targetId, MultipartFile file, Long userId) {
        validateModule(moduleName);
        if (file == null || file.isEmpty()) {
            throw new RuntimeException("请选择要上传的文件");
        }

        String fileName = normalizeFileName(file.getOriginalFilename());
        String extension = getExtension(fileName);
        String storageName = UUID.randomUUID().toString().replace("-", "") + extension;
        Path targetDirectory = rootPath.resolve(moduleName).resolve(String.valueOf(targetId));
        Path targetFile = targetDirectory.resolve(storageName);

        try {
            Files.createDirectories(targetDirectory);
            Files.copy(file.getInputStream(), targetFile, StandardCopyOption.REPLACE_EXISTING);
        } catch (IOException e) {
            throw new RuntimeException("附件上传失败");
        }

        Attachment attachment = new Attachment();
        attachment.setModuleName(moduleName);
        attachment.setTargetId(targetId);
        attachment.setFileName(fileName);
        attachment.setStorageName(storageName);
        attachment.setStoragePath(targetFile.toString());
        attachment.setContentType(file.getContentType());
        attachment.setFileSize(file.getSize());
        attachment.setCreateBy(userId);
        attachment.setCreateTime(LocalDateTime.now());
        attachmentMapper.insert(attachment);

        actionLogService.log(moduleName, targetId, "上传附件", "attachment", "", fileName, userId);
        return attachment;
    }

    public void delete(String moduleName, Long targetId, Long attachmentId, Long userId) {
        validateModule(moduleName);
        Attachment attachment = getByIdRequired(attachmentId);
        if (!moduleName.equals(attachment.getModuleName()) || !targetId.equals(attachment.getTargetId())) {
            throw new RuntimeException("附件不存在");
        }

        attachmentMapper.deleteById(attachmentId);
        try {
            Files.deleteIfExists(Paths.get(attachment.getStoragePath()));
        } catch (IOException e) {
            throw new RuntimeException("附件删除失败");
        }

        actionLogService.log(moduleName, targetId, "删除附件", "attachment", attachment.getFileName(), "", userId);
    }

    public Attachment getByIdRequired(Long attachmentId) {
        Attachment attachment = attachmentMapper.selectById(attachmentId);
        if (attachment == null) {
            throw new RuntimeException("附件不存在");
        }
        return attachment;
    }

    public Resource loadAsResource(Attachment attachment) {
        try {
            Path filePath = Paths.get(attachment.getStoragePath()).toAbsolutePath().normalize();
            if (!Files.exists(filePath)) {
                throw new RuntimeException("附件文件不存在");
            }
            return new UrlResource(filePath.toUri());
        } catch (MalformedURLException e) {
            throw new RuntimeException("附件下载失败");
        }
    }

    private void validateModule(String moduleName) {
        if (!SUPPORTED_MODULES.contains(moduleName)) {
            throw new RuntimeException("不支持的附件模块");
        }
    }

    private String normalizeFileName(String originalFilename) {
        String fileName = StringUtils.hasText(originalFilename) ? originalFilename : "unnamed";
        fileName = StringUtils.cleanPath(fileName);
        int index = Math.max(fileName.lastIndexOf('/'), fileName.lastIndexOf('\\'));
        if (index >= 0) {
            fileName = fileName.substring(index + 1);
        }
        if (!StringUtils.hasText(fileName)) {
            return "unnamed";
        }
        return fileName;
    }

    private String getExtension(String fileName) {
        int index = fileName.lastIndexOf('.');
        return index >= 0 ? fileName.substring(index) : "";
    }
}
