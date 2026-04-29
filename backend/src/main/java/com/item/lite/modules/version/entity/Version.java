package com.item.lite.modules.version.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@TableName("pm_version")
public class Version {

    @TableId(type = IdType.AUTO)
    private Long id;
    private Long productId;
    private Long projectId;
    private String versionCode;
    private String versionName;
    private String goal;
    private String description;
    private Long ownerId;
    private LocalDateTime planStartTime;
    private LocalDateTime planEndTime;
    private LocalDateTime releaseTime;
    private String status;
    private Long createBy;
}
