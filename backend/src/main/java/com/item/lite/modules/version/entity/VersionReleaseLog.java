package com.item.lite.modules.version.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("pm_version_release_log")
public class VersionReleaseLog {

    @TableId(type = IdType.AUTO)
    private Long id;
    private Long versionId;
    private String logContent;
    private Long releaseUserId;
    private LocalDateTime releaseTime;
}
