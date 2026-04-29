package com.item.lite.common.attachment;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("pm_attachment")
public class Attachment {

    @TableId(type = IdType.AUTO)
    private Long id;
    private String moduleName;
    private Long targetId;
    private String fileName;
    private String storageName;
    private String storagePath;
    private String contentType;
    private Long fileSize;
    private Long createBy;
    private LocalDateTime createTime;
}
